import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  private getPeriodDate(period: string): Date {
    const now = new Date();
    switch (period) {
      case '7d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case '30d':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      case '90d':
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      case '1y':
        return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      default:
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
  }

  // ── Admin Analytics ──

  async getAdminOverview(period = '30d') {
    const since = this.getPeriodDate(period);
    const prevSince = new Date(since.getTime() - (Date.now() - since.getTime()));

    const [
      currentRevenue,
      prevRevenue,
      currentOrders,
      prevOrders,
      currentUsers,
      prevUsers,
      totalUsers,
      totalBrands,
      totalProducts,
    ] = await Promise.all([
      this.prisma.order.aggregate({
        _sum: { total: true },
        where: { createdAt: { gte: since }, status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
      }),
      this.prisma.order.aggregate({
        _sum: { total: true },
        where: { createdAt: { gte: prevSince, lt: since }, status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
      }),
      this.prisma.order.count({ where: { createdAt: { gte: since } } }),
      this.prisma.order.count({ where: { createdAt: { gte: prevSince, lt: since } } }),
      this.prisma.user.count({ where: { createdAt: { gte: since } } }),
      this.prisma.user.count({ where: { createdAt: { gte: prevSince, lt: since } } }),
      this.prisma.user.count(),
      this.prisma.brand.count({ where: { isActive: true } }),
      this.prisma.product.count({ where: { isActive: true } }),
    ]);

    const rev = Number(currentRevenue._sum.total ?? 0);
    const prevRev = Number(prevRevenue._sum.total ?? 0);

    // Revenue time series
    const revenueSeries = await this.getTimeSeries(since, undefined);
    const signupSeries = await this.getSignupSeries(since);
    const ordersByBrand = await this.getOrdersByBrand(since);
    const ordersByStatus = await this.getOrdersByStatus(since);

    return {
      kpi: {
        revenue: rev,
        revenueChange: prevRev > 0 ? ((rev - prevRev) / prevRev) * 100 : 0,
        orders: currentOrders,
        ordersChange: prevOrders > 0 ? ((currentOrders - prevOrders) / prevOrders) * 100 : 0,
        users: totalUsers,
        usersChange: prevUsers > 0 ? ((currentUsers - prevUsers) / prevUsers) * 100 : 0,
      },
      revenueSeries,
      signupSeries,
      ordersByBrand,
      ordersByStatus,
    };
  }

  // ── Brand Analytics ──

  async getBrandOverview(brandId: string, period = '30d') {
    const since = this.getPeriodDate(period);
    const prevSince = new Date(since.getTime() - (Date.now() - since.getTime()));

    // Get brand's product IDs
    const brandProducts = await this.prisma.product.findMany({
      where: { brandId },
      select: { id: true },
    });
    const productIds = brandProducts.map((p) => p.id);

    if (productIds.length === 0) {
      return {
        kpi: { revenue: 0, revenueChange: 0, orders: 0, ordersChange: 0, avgOrderValue: 0, avgOrderValueChange: 0 },
        revenueSeries: [],
        ordersByStatus: {},
      };
    }

    const [currentItems, prevItems] = await Promise.all([
      this.prisma.orderItem.findMany({
        where: { productId: { in: productIds }, order: { createdAt: { gte: since }, status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } } },
        select: { price: true, quantity: true, order: { select: { id: true, createdAt: true } } },
      }),
      this.prisma.orderItem.findMany({
        where: { productId: { in: productIds }, order: { createdAt: { gte: prevSince, lt: since }, status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } } },
        select: { price: true, quantity: true },
      }),
    ]);

    const curRevenue = currentItems.reduce((s, i) => s + Number(i.price) * i.quantity, 0);
    const prevRevenue = prevItems.reduce((s, i) => s + Number(i.price) * i.quantity, 0);
    const curOrderIds = new Set(currentItems.map((i) => i.order.id));
    const _prevOrderCount = prevItems.length; // approximate count

    const revenueSeries = await this.getBrandTimeSeries(productIds, since);
    const ordersByStatus = await this.getBrandOrdersByStatus(productIds, since);

    const avgCur = curOrderIds.size > 0 ? curRevenue / curOrderIds.size : 0;

    return {
      kpi: {
        revenue: curRevenue,
        revenueChange: prevRevenue > 0 ? ((curRevenue - prevRevenue) / prevRevenue) * 100 : 0,
        orders: curOrderIds.size,
        ordersChange: 0, // simplified
        avgOrderValue: avgCur,
        avgOrderValueChange: 0,
      },
      revenueSeries,
      ordersByStatus,
    };
  }

  async getBrandSales(brandId: string, period = '30d') {
    const since = this.getPeriodDate(period);
    const productIds = (await this.prisma.product.findMany({ where: { brandId }, select: { id: true } })).map((p) => p.id);

    if (productIds.length === 0) return [];

    const items = await this.prisma.orderItem.findMany({
      where: { productId: { in: productIds }, order: { createdAt: { gte: since }, status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } } },
      select: { price: true, quantity: true, order: { select: { createdAt: true } } },
    });

    const byDay = new Map<string, { revenue: number; orders: Set<string> }>();
    for (const item of items) {
      const day = item.order.createdAt.toISOString().slice(0, 10);
      if (!byDay.has(day)) byDay.set(day, { revenue: 0, orders: new Set() });
      const d = byDay.get(day)!;
      d.revenue += Number(item.price) * item.quantity;
    }

    return Array.from(byDay.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, data]) => ({ date, revenue: data.revenue, orders: data.orders.size || 1 }));
  }

  async getBrandProductPerformance(brandId: string, period = '30d') {
    const since = this.getPeriodDate(period);

    const products = await this.prisma.product.findMany({
      where: { brandId },
      select: { id: true, name: true, stock: true },
    });

    const items = await this.prisma.orderItem.findMany({
      where: {
        productId: { in: products.map((p) => p.id) },
        order: { createdAt: { gte: since }, status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
      },
      select: { productId: true, price: true, quantity: true },
    });

    const perfMap = new Map<string, { totalSold: number; totalRevenue: number }>();
    for (const item of items) {
      if (!perfMap.has(item.productId)) perfMap.set(item.productId, { totalSold: 0, totalRevenue: 0 });
      const d = perfMap.get(item.productId)!;
      d.totalSold += item.quantity;
      d.totalRevenue += Number(item.price) * item.quantity;
    }

    return products.map((p) => ({
      productId: p.id,
      name: p.name,
      totalSold: perfMap.get(p.id)?.totalSold ?? 0,
      totalRevenue: perfMap.get(p.id)?.totalRevenue ?? 0,
      stock: p.stock,
    })).sort((a, b) => b.totalRevenue - a.totalRevenue);
  }

  async getBrandCustomerInsights(brandId: string, period = '30d') {
    const since = this.getPeriodDate(period);
    const productIds = (await this.prisma.product.findMany({ where: { brandId }, select: { id: true } })).map((p) => p.id);

    if (productIds.length === 0) {
      return { repeatRate: 0, cartAbandonment: 0, topCities: [] };
    }

    // Repeat rate: users with >1 order containing brand products
    const orderUsers = await this.prisma.order.findMany({
      where: {
        createdAt: { gte: since },
        status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] },
        items: { some: { productId: { in: productIds } } },
      },
      select: { userId: true },
    });

    const userOrderCounts = new Map<string, number>();
    for (const o of orderUsers) {
      userOrderCounts.set(o.userId, (userOrderCounts.get(o.userId) ?? 0) + 1);
    }
    const totalCustomers = userOrderCounts.size;
    const repeatCustomers = Array.from(userOrderCounts.values()).filter((c) => c > 1).length;
    const repeatRate = totalCustomers > 0 ? repeatCustomers / totalCustomers : 0;

    // Cart abandonment: items in cart vs orders placed
    const cartCount = await this.prisma.cartItem.count({ where: { productId: { in: productIds } } });
    const orderCount = orderUsers.length;
    const cartAbandonment = cartCount + orderCount > 0 ? cartCount / (cartCount + orderCount) : 0;

    // Top cities
    const orders = await this.prisma.order.findMany({
      where: {
        createdAt: { gte: since },
        items: { some: { productId: { in: productIds } } },
      },
      select: { shippingAddress: true },
    });

    const cityCounts = new Map<string, number>();
    for (const o of orders) {
      const addr = o.shippingAddress as { city?: string };
      const city = addr?.city ?? 'Неизвестно';
      cityCounts.set(city, (cityCounts.get(city) ?? 0) + 1);
    }

    const topCities = Array.from(cityCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([city, orderCount]) => ({ city, orderCount }));

    return { repeatRate, cartAbandonment, topCities };
  }

  // ── Helpers ──

  private async getTimeSeries(since: Date, brandProductIds?: string[]) {
    const where: Record<string, unknown> = {
      createdAt: { gte: since },
      status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] },
    };

    const orders = await this.prisma.order.findMany({
      where,
      select: { total: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const byDay = new Map<string, number>();
    for (const o of orders) {
      const day = o.createdAt.toISOString().slice(0, 10);
      byDay.set(day, (byDay.get(day) ?? 0) + Number(o.total));
    }

    return Array.from(byDay.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, value]) => ({ date, value }));
  }

  private async getBrandTimeSeries(productIds: string[], since: Date) {
    const items = await this.prisma.orderItem.findMany({
      where: {
        productId: { in: productIds },
        order: { createdAt: { gte: since }, status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
      },
      select: { price: true, quantity: true, order: { select: { createdAt: true } } },
    });

    const byDay = new Map<string, number>();
    for (const item of items) {
      const day = item.order.createdAt.toISOString().slice(0, 10);
      byDay.set(day, (byDay.get(day) ?? 0) + Number(item.price) * item.quantity);
    }

    return Array.from(byDay.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, value]) => ({ date, value }));
  }

  private async getSignupSeries(since: Date) {
    const users = await this.prisma.user.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const byDay = new Map<string, number>();
    for (const u of users) {
      const day = u.createdAt.toISOString().slice(0, 10);
      byDay.set(day, (byDay.get(day) ?? 0) + 1);
    }

    return Array.from(byDay.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, value]) => ({ date, value }));
  }

  private async getOrdersByBrand(since: Date) {
    const items = await this.prisma.orderItem.findMany({
      where: { order: { createdAt: { gte: since } } },
      select: { product: { select: { brand: { select: { name: true } } } } },
    });

    const counts = new Map<string, number>();
    for (const item of items) {
      const name = item.product.brand.name;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }

    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([brandName, count]) => ({ brandName, count }));
  }

  private async getOrdersByStatus(since: Date) {
    const orders = await this.prisma.order.groupBy({
      by: ['status'],
      where: { createdAt: { gte: since } },
      _count: true,
    });

    const result: Record<string, number> = {};
    for (const o of orders) {
      result[o.status] = o._count;
    }
    return result;
  }

  private async getBrandOrdersByStatus(productIds: string[], since: Date) {
    const orders = await this.prisma.order.findMany({
      where: {
        createdAt: { gte: since },
        items: { some: { productId: { in: productIds } } },
      },
      select: { status: true },
    });

    const result: Record<string, number> = {};
    for (const o of orders) {
      result[o.status] = (result[o.status] ?? 0) + 1;
    }
    return result;
  }
}
