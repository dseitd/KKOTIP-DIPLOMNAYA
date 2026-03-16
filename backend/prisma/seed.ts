import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const adminPass = await bcrypt.hash('Admin@2026!Secure', 12);
  const brandPass = await bcrypt.hash('Brand@2026!Secure', 12);
  const userPass = await bcrypt.hash('User@2026!Secure', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@merchwork.ru' },
    update: {},
    create: {
      email: 'admin@merchwork.ru',
      passwordHash: adminPass,
      name: 'Admin',
      role: UserRole.ADMIN,
      isVerified: true,
    },
  });

  const brandOwner = await prisma.user.upsert({
    where: { email: 'brand@merchwork.ru' },
    update: {},
    create: {
      email: 'brand@merchwork.ru',
      passwordHash: brandPass,
      name: 'KUOK Official',
      role: UserRole.BRAND_OWNER,
      isVerified: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@merchwork.ru' },
    update: {},
    create: {
      email: 'user@merchwork.ru',
      passwordHash: userPass,
      name: 'Test User',
      role: UserRole.CUSTOMER,
    },
  });

  const brand = await prisma.brand.upsert({
    where: { ownerId: brandOwner.id }, // owner_id уникален, сидер идемпотентен
    update: {
      slug: 'kuok-merch',
      name: 'KUOK Merch',
      description:
        'Официальный мерч KUOK. Лимитированные коллекции, уникальный дизайн.',
      isVerified: true,
      socialLinks: { instagram: '@kuok', telegram: '@kuok_official' },
    },
    create: {
      slug: 'kuok-merch',
      name: 'KUOK Merch',
      description:
        'Официальный мерч KUOK. Лимитированные коллекции, уникальный дизайн.',
      ownerId: brandOwner.id,
      isVerified: true,
      socialLinks: { instagram: '@kuok', telegram: '@kuok_official' },
    },
  });

  type SeedProduct = {
    name: string;
    price: number;
    stock: number;
    totalEdition?: number;
    isLimited?: boolean;
    category?: string;
    isFeatured?: boolean;
    description?: string;
    brandDescription?: string;
    images?: string[];
    sizes?: string[];
    color?: string;
    colorName?: string;
    tags?: string[];
  };

  const products: SeedProduct[] = [
    {
      name: 'Oversized Hoodie "NEON"',
      price: 5990,
      stock: 100,
      totalEdition: 200,
      isLimited: true,
      category: 'hoodies',
      isFeatured: true,
      description:
        'Оверсайз худи из плотного хлопка с капюшоном и карманом-кенгуру. Яркая неоновая графика на спине и груди. Унисекс, свободный крой.',
      brandDescription:
        'NEON — это про то, чтобы не теряться в серости. Мы вложили в эту вещь идею: ты не фон, ты тот, кто подсвечивает пространство вокруг. Носи с уверенностью.',
      images: [
        'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      color: '#111827',
      colorName: 'Графитовый',
      tags: ['hoodie', 'oversized', 'unisex', 'streetwear'],
    },
    {
      name: 'Graphic Tee "SIGNAL"',
      price: 2990,
      stock: 150,
      totalEdition: 150,
      isLimited: true,
      category: 'tshirts',
      isFeatured: true,
      description:
        'Футболка из мягкого кулирного полотна с уникальным принтом. Классический крой, удобная посадка. Состав: 100% хлопок.',
      brandDescription:
        'SIGNAL — наш способ сказать: мы на одной волне. Каждый принт здесь про связь между людьми и идеями. Носи как опознавательный знак своих ценностей.',
      images: [
        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      color: '#F9FAFB',
      colorName: 'Белый',
      tags: ['tshirt', 'graphic', 'unisex', 'casual'],
    },
    {
      name: 'Cap "STATIC"',
      price: 1990,
      stock: 80,
      category: 'accessories',
      isFeatured: true,
      description:
        'Бейсболка с вышитой эмблемой. Регулируемая застёжка, плотная посадка. Подходит под любой образ.',
      brandDescription:
        'STATIC — не шум, а устойчивый сигнал. В этой кепке заложена идея: твой стиль не мимолётен, он часть твоей идентичности. Носи как символ принадлежности к тем, кто выбирает осознанно.',
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1528701800489-20be3c30c1d5?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: [],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['cap', 'accessory', 'unisex'],
    },
    {
      name: 'Cargo Pants "GRID"',
      price: 7490,
      stock: 50,
      totalEdition: 50,
      isLimited: true,
      category: 'pants',
      isFeatured: true,
      description:
        'Карго с объёмными карманами и удобной посадкой. Прочная ткань, металлическая фурнитура. Унисекс.',
      brandDescription:
        'GRID — про порядок в хаосе. Мы сделали эти штаны для тех, кто ценит функциональность и визуальную чёткость. Каждый карман — место для чего-то важного. Философия: собери своё и двигайся дальше.',
      images: [
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1528701800489-20be3c30c1d5?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      color: '#111827',
      colorName: 'Угольный',
      tags: ['pants', 'cargo', 'unisex', 'utility'],
    },
    {
      name: 'Socks Pack x3',
      price: 990,
      stock: 200,
      category: 'accessories',
      description:
        'Набор из трёх пар носков с минималистичным принтом. Хлопок с добавлением эластана, держат форму после стирки.',
      brandDescription:
        'Мелочи решают. Три пары носков — это не просто аксессуар, а то, с чего начинается ощущение «своего» образа. Мы вложили в дизайн идею: даже то, что не видно, может быть твоим знаком.',
      images: [
        'https://images.unsplash.com/photo-1604177091074-44a3dba97d53?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['36–38', '39–41', '42–44'],
      color: '#111827',
      colorName: 'Чёрный с акцентом',
      tags: ['socks', 'pack', 'accessory'],
    },
    {
      name: 'Hoodie "VOID"',
      price: 6490,
      stock: 75,
      totalEdition: 100,
      isLimited: true,
      category: 'hoodies',
      isFeatured: true,
      description:
        'Чёрный худи оверсайз с минималистичной графикой. Плотный хлопок, капюшон с верёвкой, карман-кенгуру. Лимитированная серия.',
      brandDescription:
        'VOID — это не пустота, а пространство возможностей. Мы верим: в тишине и лаконичности рождается сила. Эта вещь для тех, кто не кричит, а действует. Каждый экземпляр — часть ограниченного тиража, как и твоя уникальность.',
      images: [
        'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      color: '#000000',
      colorName: 'Глубокий чёрный',
      tags: ['hoodie', 'limited', 'black'],
    },
  ] as const;

  for (const p of products) {
    const slug = p.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const description = p.description;
    const brandDescription = p.brandDescription;
    await prisma.product.upsert({
      where: { brandId_slug: { brandId: brand.id, slug } },
      update: {
        description: description ?? undefined,
        brandDescription: brandDescription ?? undefined,
      },
      create: {
        name: p.name,
        slug,
        description,
        brandDescription,
        price: p.price,
        stock: p.stock,
        totalEdition: p.totalEdition,
        isLimited: p.isLimited ?? false,
        category: p.category,
        isFeatured: p.isFeatured ?? false,
        brandId: brand.id,
        images: (p.images ?? ['/placeholder-product.webp']) as any,
        videos: [],
        sizes: (p.sizes ?? ['XS', 'S', 'M', 'L', 'XL']) as any,
        color: p.color ?? '#000000',
        colorName: p.colorName ?? 'Черный',
        tags: (p.tags ?? ['merch', 'streetwear', p.category]).filter(
          (t): t is string => typeof t === 'string',
        ) as any,
      },
    });
  }

  await prisma.sitePage.upsert({
    where: { slug: 'home' },
    update: {},
    create: {
      slug: 'home',
      title: 'MERCHWORK — Маркетплейс мерча',
      sections: [
        {
          id: 'hero-1',
          type: 'hero',
          props: {
            title: 'MERCHWORK',
            subtitle: 'Весь мерч в одном месте',
            description: 'Находи уникальный мерч от независимых брендов и музыкальных исполнителей',
            ctaText: 'Каталог',
            ctaLink: '/catalog',
            backgroundStyle: 'gradient',
          },
        },
        {
          id: 'featured-1',
          type: 'featuredProducts',
          props: { title: 'Горячие новинки', limit: 6 },
        },
        {
          id: 'brands-1',
          type: 'brandsShowcase',
          props: { title: 'Бренды на MERCHWORK' },
        },
      ],
    },
  });

  console.log('Seed completed successfully');
  console.log(`Admin: admin@merchwork.ru / Admin@2026!Secure`);
  console.log(`Brand: brand@merchwork.ru / Brand@2026!Secure`);
  console.log(`User: user@merchwork.ru / User@2026!Secure`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
