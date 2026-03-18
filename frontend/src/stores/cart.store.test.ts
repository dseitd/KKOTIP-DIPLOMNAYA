import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useCartStore } from './cart.store';
import type { CartItem } from '@/types';

const mockCartItems: CartItem[] = [
  {
    id: 'ci-1',
    productId: 'p1',
    quantity: 2,
    size: 'M',
    product: {
      id: 'p1',
      name: 'Футболка',
      slug: 'tee',
      description: '',
      brandDescription: '',
      price: 1000,
      comparePrice: undefined,
      images: [],
      videos: [],
      sizes: ['M'],
      color: '#000000',
      colorName: 'Черный',
      variantGroupId: undefined,
      category: 'Футболки',
      tags: [],
      stock: 10,
      totalEdition: undefined,
      isLimited: false,
      isFeatured: false,
      brandId: 'b1',
      brand: {
        id: 'b1',
        slug: 'brand',
        name: 'Brand',
        description: '',
        logo: undefined,
        coverImage: undefined,
        isVerified: true,
      },
      variants: [],
      createdAt: '',
    },
  },
  {
    id: 'ci-2',
    productId: 'p2',
    quantity: 1,
    product: {
      id: 'p2',
      name: 'Худи',
      slug: 'hoodie',
      description: '',
      brandDescription: '',
      price: 2000,
      comparePrice: undefined,
      images: [],
      videos: [],
      sizes: [],
      color: '#ffffff',
      colorName: 'Белый',
      variantGroupId: undefined,
      category: 'Худи',
      tags: [],
      stock: 5,
      totalEdition: undefined,
      isLimited: false,
      isFeatured: false,
      brandId: 'b1',
      brand: {
        id: 'b1',
        slug: 'brand',
        name: 'Brand',
        description: '',
        logo: undefined,
        coverImage: undefined,
        isVerified: true,
      },
      variants: [],
      createdAt: '',
    },
  },
];

vi.mock('@/lib/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

async function importApi() {
  return import('@/lib/api');
}

describe('cart.store', () => {
  beforeEach(async () => {
    useCartStore.getState().resetCart();
    const { api } = await importApi();
    vi.mocked(api.get).mockReset();
    vi.mocked(api.post).mockReset();
    vi.mocked(api.delete).mockReset();
  });

  describe('resetCart', () => {
    it('обнуляет items, total, count, totalQuantity', () => {
      useCartStore.setState({
        items: mockCartItems,
        total: 4000,
        count: 2,
        totalQuantity: 3,
      });
      useCartStore.getState().resetCart();
      expect(useCartStore.getState().items).toEqual([]);
      expect(useCartStore.getState().total).toBe(0);
      expect(useCartStore.getState().count).toBe(0);
      expect(useCartStore.getState().totalQuantity).toBe(0);
    });
  });

  describe('fetchCart', () => {
    it('заполняет items, total, count, totalQuantity из ответа API', async () => {
      const { api } = await importApi();
      vi.mocked(api.get).mockResolvedValue(mockCartItems);

      await useCartStore.getState().fetchCart();

      expect(useCartStore.getState().items).toHaveLength(2);
      expect(useCartStore.getState().count).toBe(2);
      expect(useCartStore.getState().totalQuantity).toBe(3); // 2 + 1
      expect(useCartStore.getState().total).toBe(2 * 1000 + 1 * 2000);
      expect(useCartStore.getState().isLoading).toBe(false);
    });

    it('при ошибке API сбрасывает только isLoading', async () => {
      const { api } = await importApi();
      vi.mocked(api.get).mockRejectedValue(new Error('Network error'));

      await useCartStore.getState().fetchCart();

      expect(useCartStore.getState().isLoading).toBe(false);
      expect(useCartStore.getState().items).toEqual([]);
    });
  });

  describe('addItem', () => {
    it('вызывает POST /cart и затем fetchCart', async () => {
      const { api } = await importApi();
      vi.mocked(api.post).mockResolvedValue(undefined);
      vi.mocked(api.get).mockResolvedValue(mockCartItems);

      await useCartStore.getState().addItem('p1', 2, 'M', undefined);

      expect(api.post).toHaveBeenCalledWith('/cart', {
        productId: 'p1',
        quantity: 2,
        size: 'M',
        color: undefined,
      });
      expect(api.get).toHaveBeenCalledWith('/cart');
      expect(useCartStore.getState().items).toHaveLength(2);
      expect(useCartStore.getState().totalQuantity).toBe(3);
    });

    it('при нескольких addItem корректно обновляет total и totalQuantity через fetchCart', async () => {
      const { api } = await importApi();
      vi.mocked(api.post).mockResolvedValue(undefined);
      // После первого addItem сервер вернёт корзину с одной позицией,
      // после второго — с двумя позициями и обновлёнными quantity
      vi.mocked(api.get)
        .mockResolvedValueOnce([
          { ...mockCartItems[0], quantity: 1 },
        ])
        .mockResolvedValueOnce([
          { ...mockCartItems[0], quantity: 1 },
          { ...mockCartItems[1], quantity: 2 },
        ]);

      await useCartStore.getState().addItem('p1', 1, 'M', undefined);
      await useCartStore.getState().addItem('p2', 2, undefined, undefined);

      const { items, total, totalQuantity, count } = useCartStore.getState();
      expect(items).toHaveLength(2);
      expect(count).toBe(2);
      expect(totalQuantity).toBe(3); // 1 + 2
      expect(total).toBe(1 * 1000 + 2 * 2000);
      expect(api.get).toHaveBeenCalledWith('/cart');
    });
  });

  describe('updateItem', () => {
    it('ничего не делает если item не найден или quantity < 1', async () => {
      const { api } = await importApi();
      useCartStore.setState({ items: mockCartItems });

      await useCartStore.getState().updateItem('no-such-id', 1);
      expect(api.post).not.toHaveBeenCalled();

      await useCartStore.getState().updateItem('ci-1', 0);
      expect(api.post).not.toHaveBeenCalled();
    });

    it('вызывает POST и fetchCart при валидном item и quantity >= 1', async () => {
      const { api } = await importApi();
      vi.mocked(api.post).mockResolvedValue(undefined);
      vi.mocked(api.get).mockResolvedValue([{ ...mockCartItems[0], quantity: 3 }]);
      useCartStore.setState({ items: mockCartItems });

      await useCartStore.getState().updateItem('ci-1', 3);

      expect(api.post).toHaveBeenCalledWith('/cart', {
        productId: 'p1',
        quantity: 3,
        size: 'M',
        color: undefined,
      });
      expect(api.get).toHaveBeenCalledWith('/cart');
    });

    it('не допускает последовательных обновлений до отрицательного количества', async () => {
      const { api } = await importApi();
      vi.mocked(api.post).mockResolvedValue(undefined);
      vi.mocked(api.get).mockResolvedValue([{ ...mockCartItems[0]!, id: 'ci-1', quantity: 1 }]);
      useCartStore.setState({ items: [{ ...mockCartItems[0]!, id: 'ci-1', quantity: 1 }] });

      // Попытка уменьшить до 0 и -1 — стор сам отфильтрует такие вызовы
      await useCartStore.getState().updateItem('ci-1', 0);
      await useCartStore.getState().updateItem('ci-1', -1);

      expect(api.post).not.toHaveBeenCalled();
    });
  });

  describe('removeItem', () => {
    it('вызывает DELETE /cart/:id и fetchCart', async () => {
      const { api } = await importApi();
      vi.mocked(api.delete).mockResolvedValue(undefined);
      vi.mocked(api.get).mockResolvedValue(mockCartItems.slice(1));

      await useCartStore.getState().removeItem('ci-1');

      expect(api.delete).toHaveBeenCalledWith('/cart/ci-1');
      expect(api.get).toHaveBeenCalledWith('/cart');
      expect(useCartStore.getState().items).toHaveLength(1);
    });
  });

  describe('clearCart', () => {
    it('вызывает DELETE /cart и обнуляет стейт', async () => {
      const { api } = await importApi();
      vi.mocked(api.delete).mockResolvedValue(undefined);
      useCartStore.setState({ items: mockCartItems, total: 4000, count: 2, totalQuantity: 3 });

      await useCartStore.getState().clearCart();

      expect(api.delete).toHaveBeenCalledWith('/cart');
      expect(useCartStore.getState().items).toEqual([]);
      expect(useCartStore.getState().total).toBe(0);
      expect(useCartStore.getState().count).toBe(0);
      expect(useCartStore.getState().totalQuantity).toBe(0);
    });
  });

  describe('согласованность count и totalQuantity', () => {
    it('count = число позиций, totalQuantity = сумма quantity', async () => {
      const { api } = await importApi();
      vi.mocked(api.get).mockResolvedValue(mockCartItems);

      await useCartStore.getState().fetchCart();

      const { count, totalQuantity } = useCartStore.getState();
      expect(count).toBe(2);
      expect(totalQuantity).toBe(3);
    });
  });
});
