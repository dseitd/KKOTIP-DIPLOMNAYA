import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const adminPass = await bcrypt.hash('Admin@2026!Secure', 12);
  const brandPass = await bcrypt.hash('Brand@2026!Secure', 12);
  const userPass = await bcrypt.hash('User@2026!Secure', 12);

  // ── Admin ──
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

  // ── Test Customer ──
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

  // ── Brand Owner: KUOK ──
  const kuokOwner = await prisma.user.upsert({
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

  // ── Brand Owner: ZRD ──
  const zrdOwner = await prisma.user.upsert({
    where: { email: 'zrd@merchwork.ru' },
    update: {},
    create: {
      email: 'zrd@merchwork.ru',
      passwordHash: brandPass,
      name: 'ZRD Official',
      role: UserRole.BRAND_OWNER,
      isVerified: true,
    },
  });

  // ── Brand Owner: Casher ──
  const casherOwner = await prisma.user.upsert({
    where: { email: 'casher@merchwork.ru' },
    update: {},
    create: {
      email: 'casher@merchwork.ru',
      passwordHash: brandPass,
      name: 'Casher Collection',
      role: UserRole.BRAND_OWNER,
      isVerified: true,
    },
  });

  // ── Brand Owner: Torch ──
  const torchOwner = await prisma.user.upsert({
    where: { email: 'torch@merchwork.ru' },
    update: {},
    create: {
      email: 'torch@merchwork.ru',
      passwordHash: brandPass,
      name: 'Torch Family',
      role: UserRole.BRAND_OWNER,
      isVerified: true,
    },
  });

  // ═══════════════════════════════════════════
  // BRAND: KUOK Merch
  // ═══════════════════════════════════════════
  const kuok = await prisma.brand.upsert({
    where: { ownerId: kuokOwner.id },
    update: {
      slug: 'kuok-merch',
      name: 'KUOK Merch',
      description: 'Официальный мерч KUOK. Лимитированные коллекции, уникальный дизайн.',
      isVerified: true,
      socialLinks: { instagram: '@kuok', telegram: '@kuok_official' },
    },
    create: {
      slug: 'kuok-merch',
      name: 'KUOK Merch',
      description: 'Официальный мерч KUOK. Лимитированные коллекции, уникальный дизайн.',
      ownerId: kuokOwner.id,
      isVerified: true,
      socialLinks: { instagram: '@kuok', telegram: '@kuok_official' },
    },
  });

  // ═══════════════════════════════════════════
  // BRAND: ZRD
  // ═══════════════════════════════════════════
  const zrd = await prisma.brand.upsert({
    where: { ownerId: zrdOwner.id },
    update: {
      slug: 'zrd',
      name: 'ZRD',
      description: 'Streetwear Brand From Russia. Российский стритвир-бренд, воплощающий дух уличной культуры.',
      logo: 'https://zrdshop.ru/wp-content/uploads/2026/02/izobrazhenie_2026-02-21_164453119.png',
      isVerified: true,
      socialLinks: { vk: 'https://vk.com/zrdshop', telegram: 'https://t.me/zrdsw' },
    },
    create: {
      slug: 'zrd',
      name: 'ZRD',
      description: 'Streetwear Brand From Russia. Российский стритвир-бренд, воплощающий дух уличной культуры.',
      logo: 'https://zrdshop.ru/wp-content/uploads/2026/02/izobrazhenie_2026-02-21_164453119.png',
      ownerId: zrdOwner.id,
      isVerified: true,
      socialLinks: { vk: 'https://vk.com/zrdshop', telegram: 'https://t.me/zrdsw' },
    },
  });

  // ═══════════════════════════════════════════
  // BRAND: Casher Collection
  // ═══════════════════════════════════════════
  const casher = await prisma.brand.upsert({
    where: { ownerId: casherOwner.id },
    update: {
      slug: 'casher-collection',
      name: 'Casher Collection',
      description: '"You have become richer" — поймёшь, когда прикоснёшься. Качественная одежда с гарантией подлинности. Unisex / Oversize.',
      isVerified: true,
      socialLinks: {
        vk: 'https://vk.com/cashercollection',
        telegram: 'https://t.me/cashercollection',
        instagram: 'https://www.instagram.com/casher.collection',
      },
    },
    create: {
      slug: 'casher-collection',
      name: 'Casher Collection',
      description: '"You have become richer" — поймёшь, когда прикоснёшься. Качественная одежда с гарантией подлинности. Unisex / Oversize.',
      ownerId: casherOwner.id,
      isVerified: true,
      socialLinks: {
        vk: 'https://vk.com/cashercollection',
        telegram: 'https://t.me/cashercollection',
        instagram: 'https://www.instagram.com/casher.collection',
      },
    },
  });

  // ═══════════════════════════════════════════
  // BRAND: Torch
  // ═══════════════════════════════════════════
  const torch = await prisma.brand.upsert({
    where: { ownerId: torchOwner.id },
    update: {
      slug: 'torch',
      name: 'Torch',
      description: 'Свобода самовыражения и беспросветный мрак этого мира объединились, чтобы подарить вам уникальный инфернальный стиль. Москва.',
      isVerified: true,
      socialLinks: {
        instagram: 'https://www.instagram.com/_torch_family_',
        telegram: 'https://t.me/TorchFFFamily',
      },
    },
    create: {
      slug: 'torch',
      name: 'Torch',
      description: 'Свобода самовыражения и беспросветный мрак этого мира объединились, чтобы подарить вам уникальный инфернальный стиль. Москва.',
      ownerId: torchOwner.id,
      isVerified: true,
      socialLinks: {
        instagram: 'https://www.instagram.com/_torch_family_',
        telegram: 'https://t.me/TorchFFFamily',
      },
    },
  });

  // ═══════════════════════════════════════════
  // Helper для создания товаров
  // ═══════════════════════════════════════════
  type SeedProduct = {
    name: string;
    price: number;
    comparePrice?: number;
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

  async function seedProducts(brandId: string, products: SeedProduct[]) {
    for (const p of products) {
      const slug = p.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      await prisma.product.upsert({
        where: { brandId_slug: { brandId, slug } },
        update: {
          description: p.description ?? undefined,
          brandDescription: p.brandDescription ?? undefined,
          price: p.price,
          comparePrice: p.comparePrice,
          images: (p.images ?? ['/placeholder-product.webp']) as any,
        },
        create: {
          name: p.name,
          slug,
          description: p.description,
          brandDescription: p.brandDescription,
          price: p.price,
          comparePrice: p.comparePrice,
          stock: p.stock,
          totalEdition: p.totalEdition,
          isLimited: p.isLimited ?? false,
          category: p.category,
          isFeatured: p.isFeatured ?? false,
          brandId,
          images: (p.images ?? ['/placeholder-product.webp']) as any,
          videos: [],
          sizes: (p.sizes ?? ['S', 'M', 'L', 'XL']) as any,
          color: p.color ?? '#000000',
          colorName: p.colorName ?? 'Чёрный',
          tags: (p.tags ?? []).filter((t): t is string => typeof t === 'string') as any,
        },
      });
    }
  }

  // ═══════════════════════════════════════════
  // PRODUCTS: KUOK Merch
  // ═══════════════════════════════════════════
  await seedProducts(kuok.id, [
    {
      name: 'Oversized Hoodie "NEON"',
      price: 5990,
      stock: 100,
      totalEdition: 200,
      isLimited: true,
      category: 'hoodies',
      isFeatured: true,
      description: 'Оверсайз худи из плотного хлопка с капюшоном и карманом-кенгуру. Яркая неоновая графика на спине и груди. Унисекс, свободный крой.',
      brandDescription: 'NEON — это про то, чтобы не теряться в серости. Мы вложили в эту вещь идею: ты не фон, ты тот, кто подсвечивает пространство вокруг.',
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
      description: 'Футболка из мягкого кулирного полотна с уникальным принтом. Классический крой, удобная посадка. 100% хлопок.',
      brandDescription: 'SIGNAL — наш способ сказать: мы на одной волне.',
      images: [
        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80',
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
      description: 'Бейсболка с вышитой эмблемой. Регулируемая застёжка, плотная посадка.',
      brandDescription: 'STATIC — не шум, а устойчивый сигнал. Твой стиль не мимолётен.',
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
      description: 'Карго с объёмными карманами и удобной посадкой. Прочная ткань, металлическая фурнитура. Унисекс.',
      brandDescription: 'GRID — про порядок в хаосе. Каждый карман — место для чего-то важного.',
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
      description: 'Набор из трёх пар носков с минималистичным принтом. Хлопок с эластаном.',
      brandDescription: 'Мелочи решают. Три пары носков — начало ощущения «своего» образа.',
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
      description: 'Чёрный худи оверсайз с минималистичной графикой. Плотный хлопок, капюшон с верёвкой, карман-кенгуру. Лимитированная серия.',
      brandDescription: 'VOID — это не пустота, а пространство возможностей. Каждый экземпляр — часть ограниченного тиража.',
      images: [
        'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      color: '#000000',
      colorName: 'Глубокий чёрный',
      tags: ['hoodie', 'limited', 'black'],
    },
  ]);

  // ═══════════════════════════════════════════
  // PRODUCTS: ZRD
  // ═══════════════════════════════════════════
  await seedProducts(zrd.id, [
    {
      name: 'Jacket Full Stamina Black',
      price: 7599,
      stock: 60,
      category: 'outerwear',
      isFeatured: true,
      description: 'Мембранная куртка с подкладом, водостойкой двухбегунковой молнией, утяжками по низу и внутренними манжетами. Дополнительная фиксация капюшона, защита молнии, внутренний карман. Вышивка. 100% полиэстер.',
      brandDescription: 'Full Stamina — куртка для тех, кто не останавливается. Защита от непогоды и уверенный стиль.',
      images: [
        'https://zrdshop.ru/wp-content/uploads/2025/05/jacket-full-stamina-black.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/05/zl0a7686.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/05/zl0a7689.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/05/zl0a7694.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/05/zl0a7699.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/05/zl0a7738-1.jpg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['jacket', 'outerwear', 'membrane', 'waterproof'],
    },
    {
      name: 'Jacket Full Stamina Milk',
      price: 7599,
      stock: 45,
      category: 'outerwear',
      isFeatured: true,
      description: 'Мембранная куртка с подкладом, водостойкой двухбегунковой молнией, утяжками по низу и внутренними манжетами. 100% полиэстер. Молочный цвет.',
      brandDescription: 'Full Stamina Milk — та же защита и функциональность в светлом исполнении.',
      images: [
        'https://zrdshop.ru/wp-content/uploads/2025/05/jacket-full-stamina-milk.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a6582-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a6589-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a6590-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a6591-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a6625-scaled.jpg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      color: '#F5F0E8',
      colorName: 'Молочный',
      tags: ['jacket', 'outerwear', 'membrane', 'milk'],
    },
    {
      name: 'Hoodie-Zip With Love Black',
      price: 8499,
      stock: 70,
      category: 'hoodies',
      isFeatured: true,
      description: 'Переработанная zip-худи оверсайз с широкими рукавами и карманом-кенгуру. Принт на спине: сосед с цветами и надпись "ZARYAD WITH LOVE". Силиконовая бирка с молнией на боковом шве. 100% хлопок, 400 г/м².',
      brandDescription: 'With Love — вещь, которая передаёт наше отношение к деталям и к тебе.',
      images: [
        'https://zrdshop.ru/wp-content/uploads/2025/12/zl0a8547-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/12/zl0a8546-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/12/zl0a8362-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/12/zl0a8366-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/12/zl0a8368-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/12/zl0a8369-scaled.jpg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['hoodie', 'zip', 'oversized', 'cotton'],
    },
    {
      name: 'Hoodie Bastard Black',
      price: 7399,
      stock: 55,
      category: 'hoodies',
      isFeatured: true,
      description: 'Новая переработанная оверсайз-худи из плотного хлопка с широкими рукавами, отстрочкой до локтя, карманом-кенгуру и принтами на рукавах и спине. Принт: «Ублюдок вернулся в город». Силиконовая бирка с молнией. 100% хлопок, 400 г/м².',
      brandDescription: 'Bastard — дерзкий характер в каждой детали. Для тех, кто не извиняется за свой стиль.',
      images: [
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9797-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9480-1-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9483-1-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9510-1-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9482-1-scaled.jpg',
      ],
      sizes: ['XXS', 'XS', 'S', 'M', 'L', 'XL'],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['hoodie', 'oversized', 'streetwear', 'graphic'],
    },
    {
      name: 'Double Long Stellar Black',
      price: 5990,
      stock: 65,
      category: 'tshirts',
      isFeatured: true,
      description: 'Лонгслив свободного кроя с двойным рукавом — «второй» рукав из трикотажной ткани «лапша». Металлизированный принт «ZARYAD» спереди, рефлективный кант на спине. Силиконовая бирка. 92% хлопок, 8% эластан, 240 г/м².',
      brandDescription: 'Stellar — двойные рукава, двойная уверенность. Детали, которые замечают.',
      images: [
        'https://zrdshop.ru/wp-content/uploads/2026/02/3-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2026/02/4-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2026/02/20260204-dsc04778-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2026/02/20260204-dsc04787-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2026/02/20260204-dsc04785-scaled.jpg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['longsleeve', 'double-sleeve', 'reflective', 'streetwear'],
    },
    {
      name: 'T-shirt Phantom Black',
      price: 3490,
      stock: 120,
      category: 'tshirts',
      isFeatured: true,
      description: 'Классическая футболка из футера с базовым окрашиванием и слегка укороченным кроем. Шелкография с эффектом металлик на груди и спине — дизайн глаза. Силиконовая бирка с молнией. 92% хлопок, 8% эластан, 240 г/м².',
      brandDescription: 'Phantom — невидимый взгляд на мир вокруг тебя. Металлик, который ловит свет.',
      images: [
        'https://zrdshop.ru/wp-content/uploads/2026/02/1-1-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2026/02/2-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2026/02/1-1.png',
        'https://zrdshop.ru/wp-content/uploads/2026/02/2-1.png',
        'https://zrdshop.ru/wp-content/uploads/2026/02/3-2.png',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['tshirt', 'graphic', 'metallic', 'streetwear'],
    },
    {
      name: 'Pants Reflector Black',
      price: 6990,
      stock: 50,
      category: 'pants',
      isFeatured: false,
      description: 'Штаны свободного кроя из нейлона с рефлективным кантом. Рефлективный контур повторяет фирменную звезду бренда. Вышивка рефлективной нитью спереди. Силиконовая бирка. 100% полиэстер.',
      brandDescription: 'Reflector — видим в темноте, невидим днём. Рефлективные детали для ночного города.',
      images: [
        'https://zrdshop.ru/wp-content/uploads/2026/02/5-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2026/02/dsc00478.jpg.jpg',
        'https://zrdshop.ru/wp-content/uploads/2026/02/20260204-dsc04789-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2026/02/20260204-dsc04792-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2026/02/20260204-dsc04801-scaled.jpg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['pants', 'reflective', 'nylon', 'streetwear'],
    },
    {
      name: 'Tricot Bastard Black',
      price: 6999,
      stock: 40,
      category: 'pants',
      isFeatured: false,
      description: 'Новые, переработанные штаны свободного кроя из плотного хлопка, 4 кармана, отстрочка и печать спереди и сзади на кармане. Принт: «Ублюдок вернулся в город». Силиконовая бирка. 100% хлопок, 400 г/м².',
      brandDescription: 'Bastard Pants — пара к худи Bastard. Полный комплект дерзости.',
      images: [
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9810-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9463-1-—-kopiya-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9464-1-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9467-1-scaled.jpg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['pants', 'cotton', 'graphic', 'streetwear'],
    },
    {
      name: 'T-shirt Workflow Black',
      price: 3299,
      stock: 100,
      category: 'tshirts',
      isFeatured: false,
      description: 'Классическая футболка из футера с базовым окрашиванием и шелкографией спереди и сзади. Дизайн — гора денег, заработанных через рабочие процессы. Силиконовая бирка. 92% хлопок, 8% эластан, 240 г/м².',
      images: [
        'https://zrdshop.ru/wp-content/uploads/2025/09/t-shirt-workflow-spinka--scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/t-shirt-workflow-polochka--scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9518-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9525-1-scaled.jpg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['tshirt', 'graphic', 'streetwear'],
    },
    {
      name: 'T-shirt I\'m Lost Milky',
      price: 3299,
      stock: 90,
      category: 'tshirts',
      isFeatured: false,
      description: 'Классическая футболка из футера с небазовым окрашиванием и шелкографией спереди и сзади. Принт: «If I got lost, write to my mom». Силиконовая бирка. 92% хлопок, 8% эластан, 240 г/м².',
      images: [
        'https://zrdshop.ru/wp-content/uploads/2025/09/t-shirt-im-lost-1-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/t-shirt-im-lost-spinka--scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9588-1-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9592-1-scaled.jpg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      color: '#F5F0E8',
      colorName: 'Молочный',
      tags: ['tshirt', 'graphic', 'milky', 'casual'],
    },
    {
      name: 'T-shirt Your Neighbors Black',
      price: 3299,
      stock: 95,
      category: 'tshirts',
      isFeatured: false,
      description: 'Классическая футболка из футера с базовым окрашиванием и шелкографией спереди и сзади. Принт: «Your Friendly Neighbors». Силиконовая бирка. 92% хлопок, 8% эластан, 240 г/м².',
      images: [
        'https://zrdshop.ru/wp-content/uploads/2025/09/t-shirt-your-neighbors-spinka--scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/t-shirt-your-neighbors-polochka--scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9647-1-scaled.jpg',
        'https://zrdshop.ru/wp-content/uploads/2025/09/zl0a9649-1-scaled.jpg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['tshirt', 'graphic', 'streetwear'],
    },
    {
      name: 'Socks Dark Reflection Black',
      price: 590,
      stock: 200,
      category: 'accessories',
      isFeatured: false,
      description: 'Носки с логотипом коллекции Dark Reflection. 100% хлопок.',
      images: [
        'https://zrdshop.ru/wp-content/uploads/2026/02/noski-2-2.jpg',
        'https://zrdshop.ru/wp-content/uploads/2026/02/noski-1-2.jpg',
      ],
      sizes: ['39–41', '42–44'],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['socks', 'accessory', 'dark-reflection'],
    },
  ]);

  // ═══════════════════════════════════════════
  // PRODUCTS: Casher Collection
  // ═══════════════════════════════════════════
  await seedProducts(casher.id, [
    {
      name: 'Hoodie Glitter Gold',
      price: 8900,
      stock: 40,
      totalEdition: 80,
      isLimited: true,
      category: 'hoodies',
      isFeatured: true,
      description: 'Худи из коллекции Glitter с 1 миллионом сияющих частиц. Премиальные ткани и конструкция. Оверсайз, унисекс. Золотой шиммер.',
      brandDescription: '"You have become richer" — ощутишь, когда наденешь. Glitter Collection — сияние без компромиссов.',
      images: [
        'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      color: '#D4A853',
      colorName: 'Золотой',
      tags: ['hoodie', 'glitter', 'premium', 'gold'],
    },
    {
      name: 'Pants Glitter Gold',
      price: 7900,
      stock: 40,
      totalEdition: 80,
      isLimited: true,
      category: 'pants',
      isFeatured: true,
      description: 'Штаны из коллекции Glitter с золотым шиммером. Сет с худи — скидка 20%. Премиальные ткани, оверсайз. Унисекс.',
      brandDescription: 'Полный сет Glitter Gold — когда ты сияешь с головы до ног.',
      images: [
        'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      color: '#D4A853',
      colorName: 'Золотой',
      tags: ['pants', 'glitter', 'premium', 'gold'],
    },
    {
      name: 'Hoodie Glitter Silver',
      price: 8900,
      stock: 35,
      totalEdition: 80,
      isLimited: true,
      category: 'hoodies',
      isFeatured: true,
      description: 'Худи из коллекции Glitter с серебряным шиммером. 1 миллион сияющих частиц в ткани. Оверсайз, унисекс.',
      brandDescription: 'Silver Glitter — холодный блеск для тех, кто ценит утончённость.',
      images: [
        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      color: '#C0C0C0',
      colorName: 'Серебряный',
      tags: ['hoodie', 'glitter', 'premium', 'silver'],
    },
    {
      name: 'Pants Glitter Silver',
      price: 7900,
      stock: 35,
      totalEdition: 80,
      isLimited: true,
      category: 'pants',
      isFeatured: true,
      description: 'Штаны из коллекции Glitter с серебряным шиммером. Сет с худи — скидка 20%. Оверсайз, унисекс.',
      images: [
        'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      color: '#C0C0C0',
      colorName: 'Серебряный',
      tags: ['pants', 'glitter', 'premium', 'silver'],
    },
    {
      name: 'Jersey Casher Classic',
      price: 5000,
      stock: 80,
      category: 'tshirts',
      isFeatured: true,
      description: 'Джерси Casher из плотного трикотажа. Фирменный крой, посадка и качество, которое чувствуешь сразу. Унисекс, оверсайз.',
      brandDescription: 'Классический джерси — основа гардероба Casher. Надень и пойми.',
      images: [
        'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['jersey', 'classic', 'unisex', 'oversize'],
    },
    {
      name: 'Glitter Longsleeve',
      price: 5500,
      stock: 60,
      category: 'tshirts',
      isFeatured: false,
      description: 'Лонгслив из 100% хлопка с глиттером. Уникальная текстура с сияющими частицами прямо в ткани.',
      images: [
        'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1622470953794-aa9c70b0fb9d?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      color: '#1C1917',
      colorName: 'Тёмно-серый',
      tags: ['longsleeve', 'glitter', 'cotton'],
    },
  ]);

  // ═══════════════════════════════════════════
  // PRODUCTS: Torch
  // ═══════════════════════════════════════════
  await seedProducts(torch.id, [
    {
      name: 'Sweater Lain',
      price: 6400,
      stock: 80,
      category: 'hoodies',
      isFeatured: true,
      description: 'Свитер из новой коллекции Torch. Дизайн от Kaisy. Инфернальная эстетика, плотная вязка, свободный крой.',
      brandDescription: 'Lain — на стыке тьмы и самовыражения. Каждый свитер — манифест.',
      images: [
        'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      color: '#1A1A2E',
      colorName: 'Тёмно-синий',
      tags: ['sweater', 'knit', 'dark', 'infernal'],
    },
    {
      name: 'Sweater LainGr',
      price: 6400,
      stock: 80,
      category: 'hoodies',
      isFeatured: true,
      description: 'Свитер LainGr — серый вариант из новой коллекции. Дизайн от Kaisy. Плотная вязка, свободный крой, инфернальная символика.',
      images: [
        'https://images.unsplash.com/photo-1614975059251-992f11792571?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      color: '#4A4A4A',
      colorName: 'Серый',
      tags: ['sweater', 'knit', 'grey', 'infernal'],
    },
    {
      name: 'Bomber Torch',
      price: 9500,
      stock: 30,
      totalEdition: 60,
      isLimited: true,
      category: 'outerwear',
      isFeatured: true,
      description: 'Бомбер с наполнителем из плотной плащевой ткани. Не продувается, не мокнет. Фирменная инфернальная эстетика Torch.',
      brandDescription: 'Бомбер Torch — защита от мира снаружи. Плотная ткань, тёплый наполнитель, дьявольский стиль.',
      images: [
        'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['bomber', 'outerwear', 'insulated', 'dark'],
    },
    {
      name: 'Sweater Horned',
      price: 5400,
      stock: 25,
      category: 'hoodies',
      isFeatured: true,
      description: 'Свитер Horned с рогатой символикой. Плотная вязка, тёмная эстетика, свободный крой.',
      images: [
        'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['S', 'L', 'XL'],
      color: '#F5F0E8',
      colorName: 'Светлый',
      tags: ['sweater', 'horned', 'knit', 'gothic'],
    },
    {
      name: 'Sweater HornedBlack',
      price: 5400,
      stock: 30,
      category: 'hoodies',
      isFeatured: false,
      description: 'Свитер HornedBlack — чёрный вариант с рогатой символикой. Плотная вязка, инфернальный стиль.',
      images: [
        'https://images.unsplash.com/photo-1614975059251-992f11792571?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['sweater', 'horned', 'knit', 'black'],
    },
    {
      name: 'Longsleeve NoSex',
      price: 4400,
      stock: 50,
      category: 'tshirts',
      isFeatured: true,
      description: 'Свободный лонгслив с двойными рукавами. Надпись и знак «18+» на груди вышиты. Провокационный дизайн в духе Torch.',
      images: [
        'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['longsleeve', 'embroidery', 'provocative'],
    },
    {
      name: 'Scarf Monster Green',
      price: 2600,
      stock: 60,
      category: 'accessories',
      isFeatured: false,
      description: 'Шарф Monster в зелёном варианте. Длина 192 см, ширина 42 см. 70% шерсть, 30% акрил.',
      images: [
        'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: [],
      color: '#2D5016',
      colorName: 'Зелёный',
      tags: ['scarf', 'accessory', 'wool', 'monster'],
    },
    {
      name: 'Scarf Monster',
      price: 2600,
      stock: 55,
      category: 'accessories',
      isFeatured: false,
      description: 'Шарф Monster — классический вариант. Длина 192 см, ширина 42 см. 70% шерсть, 30% акрил.',
      images: [
        'https://images.unsplash.com/photo-1457545195570-67f207084966?auto=format&fit=crop&w=1200&q=80',
      ],
      sizes: [],
      color: '#000000',
      colorName: 'Чёрный',
      tags: ['scarf', 'accessory', 'wool', 'monster'],
    },
  ]);

  // ═══════════════════════════════════════════
  // Home page
  // ═══════════════════════════════════════════
  const homeSections = [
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
    { id: 'marquee-1', type: 'marquee', props: {} },
    {
      id: 'featured-1',
      type: 'featuredProducts',
      props: { title: 'Горячие новинки', limit: 8 },
    },
    { id: 'stats-1', type: 'stats', props: {} },
    {
      id: 'brands-1',
      type: 'brandsShowcase',
      props: { title: 'Бренды на MERCHWORK' },
    },
  ];
  await prisma.sitePage.upsert({
    where: { slug: 'home' },
    update: { sections: homeSections as any },
    create: {
      slug: 'home',
      title: 'MERCHWORK — Маркетплейс мерча',
      sections: homeSections as any,
    },
  });

  console.log('Seed completed successfully');
  console.log(`Admin: admin@merchwork.ru / Admin@2026!Secure`);
  console.log(`Brand: brand@merchwork.ru / Brand@2026!Secure (KUOK)`);
  console.log(`Brand: zrd@merchwork.ru / Brand@2026!Secure (ZRD)`);
  console.log(`Brand: casher@merchwork.ru / Brand@2026!Secure (Casher)`);
  console.log(`Brand: torch@merchwork.ru / Brand@2026!Secure (Torch)`);
  console.log(`User: user@merchwork.ru / User@2026!Secure`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
