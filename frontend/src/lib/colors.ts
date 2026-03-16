// Палитра цветов для товаров (синхронизирована с backend)

// Базовая палитра для одежды (худи, футболки, свитшоты)
export const CLOTHING_COLORS = {
  // Базовые
  BLACK: { hex: '#000000', name: 'Черный' },
  WHITE: { hex: '#FFFFFF', name: 'Белый' },
  GRAY: { hex: '#808080', name: 'Серый' },
  LIGHT_GRAY: { hex: '#D3D3D3', name: 'Светло-серый' },
  DARK_GRAY: { hex: '#404040', name: 'Темно-серый' },
  
  // Яркие цвета
  RED: { hex: '#FF0000', name: 'Красный' },
  BURGUNDY: { hex: '#800020', name: 'Бордовый' },
  PINK: { hex: '#FFC0CB', name: 'Розовый' },
  ORANGE: { hex: '#FFA500', name: 'Оранжевый' },
  YELLOW: { hex: '#FFFF00', name: 'Желтый' },
  
  // Зеленые
  GREEN: { hex: '#008000', name: 'Зеленый' },
  OLIVE: { hex: '#808000', name: 'Оливковый' },
  MINT: { hex: '#98FF98', name: 'Мятный' },
  
  // Синие
  BLUE: { hex: '#0000FF', name: 'Синий' },
  NAVY: { hex: '#000080', name: 'Темно-синий' },
  LIGHT_BLUE: { hex: '#ADD8E6', name: 'Голубой' },
  
  // Фиолетовые
  PURPLE: { hex: '#800080', name: 'Фиолетовый' },
  LAVENDER: { hex: '#E6E6FA', name: 'Лавандовый' },
  
  // Коричневые
  BROWN: { hex: '#A52A2A', name: 'Коричневый' },
  BEIGE: { hex: '#F5F5DC', name: 'Бежевый' },
} as const;

// Палитра для джинсов и денима
export const DENIM_COLORS = {
  LIGHT_BLUE: { hex: '#ADD8E6', name: 'Светлый деним' },
  MEDIUM_BLUE: { hex: '#4682B4', name: 'Средний деним' },
  DARK_BLUE: { hex: '#1E3A5F', name: 'Темный деним' },
  BLACK: { hex: '#000000', name: 'Черный' },
  GRAY: { hex: '#808080', name: 'Серый' },
  WHITE: { hex: '#F5F5F5', name: 'Белый' },
  INDIGO: { hex: '#4B0082', name: 'Индиго' },
  WASHED_BLUE: { hex: '#6CA6CD', name: 'Вареный деним' },
} as const;

// Палитра для ветровок и верхней одежды
export const OUTERWEAR_COLORS = {
  BLACK: { hex: '#000000', name: 'Черный' },
  NAVY: { hex: '#000080', name: 'Темно-синий' },
  KHAKI: { hex: '#C3B091', name: 'Хаки' },
  OLIVE: { hex: '#808000', name: 'Оливковый' },
  GRAY: { hex: '#808080', name: 'Серый' },
  DARK_GREEN: { hex: '#006400', name: 'Темно-зеленый' },
  BURGUNDY: { hex: '#800020', name: 'Бордовый' },
  CAMEL: { hex: '#C19A6B', name: 'Верблюжий' },
  WHITE: { hex: '#FFFFFF', name: 'Белый' },
  RED: { hex: '#FF0000', name: 'Красный' },
  ORANGE: { hex: '#FFA500', name: 'Оранжевый' },
  YELLOW: { hex: '#FFD700', name: 'Желтый' },
} as const;

// Палитра для украшений (кольца, цепи)
export const JEWELRY_COLORS = {
  GOLD: { hex: '#FFD700', name: 'Золотой' },
  ROSE_GOLD: { hex: '#B76E79', name: 'Розовое золото' },
  YELLOW_GOLD: { hex: '#FFC700', name: 'Желтое золото' },
  WHITE_GOLD: { hex: '#E5E4E2', name: 'Белое золото' },
  SILVER: { hex: '#C0C0C0', name: 'Серебряный' },
  PLATINUM: { hex: '#E5E4E2', name: 'Платиновый' },
  BLACK: { hex: '#000000', name: 'Черный' },
  BRONZE: { hex: '#CD7F32', name: 'Бронзовый' },
  COPPER: { hex: '#B87333', name: 'Медный' },
} as const;

// Палитра для очков
export const EYEWEAR_COLORS = {
  BLACK: { hex: '#000000', name: 'Черный' },
  TORTOISE: { hex: '#8B4513', name: 'Черепаховый' },
  BROWN: { hex: '#A52A2A', name: 'Коричневый' },
  CLEAR: { hex: '#F0F0F0', name: 'Прозрачный' },
  GRAY: { hex: '#808080', name: 'Серый' },
  BLUE: { hex: '#4169E1', name: 'Синий' },
  GREEN: { hex: '#228B22', name: 'Зеленый' },
  GOLD: { hex: '#FFD700', name: 'Золотой' },
  SILVER: { hex: '#C0C0C0', name: 'Серебряный' },
  WHITE: { hex: '#FFFFFF', name: 'Белый' },
  RED: { hex: '#DC143C', name: 'Красный' },
  PINK: { hex: '#FFB6C1', name: 'Розовый' },
} as const;

// Универсальная палитра (для товаров без специфичной категории)
export const UNIVERSAL_COLORS = {
  ...CLOTHING_COLORS,
  MULTICOLOR: { hex: 'linear-gradient(90deg, #FF0000 0%, #FF7F00 16.67%, #FFFF00 33.33%, #00FF00 50%, #0000FF 66.67%, #4B0082 83.33%, #9400D3 100%)', name: 'Разноцветный' },
} as const;

// Маппинг категорий на палитры
export const CATEGORY_COLOR_PALETTES: Record<string, Record<string, { hex: string; name: string }>> = {
  // Одежда
  'Худи': CLOTHING_COLORS,
  'Футболка': CLOTHING_COLORS,
  'Свитшот': CLOTHING_COLORS,
  'Лонгслив': CLOTHING_COLORS,
  'Толстовка': CLOTHING_COLORS,
  'Майка': CLOTHING_COLORS,
  
  // Джинсы
  'Джинсы': DENIM_COLORS,
  'Джинсовая куртка': DENIM_COLORS,
  'Джинсовая рубашка': DENIM_COLORS,
  
  // Верхняя одежда
  'Ветровка': OUTERWEAR_COLORS,
  'Куртка': OUTERWEAR_COLORS,
  'Пуховик': OUTERWEAR_COLORS,
  'Бомбер': OUTERWEAR_COLORS,
  'Пальто': OUTERWEAR_COLORS,
  
  // Украшения
  'Кольцо': JEWELRY_COLORS,
  'Цепь': JEWELRY_COLORS,
  'Браслет': JEWELRY_COLORS,
  'Серьги': JEWELRY_COLORS,
  'Подвеска': JEWELRY_COLORS,
  'Колье': JEWELRY_COLORS,
  
  // Очки
  'Очки': EYEWEAR_COLORS,
  'Солнцезащитные очки': EYEWEAR_COLORS,
  'Оправа': EYEWEAR_COLORS,
};

export type ProductColorKey = string;

export const getColorOptions = (category?: string) => {
  const palette = category && CATEGORY_COLOR_PALETTES[category] 
    ? CATEGORY_COLOR_PALETTES[category]
    : UNIVERSAL_COLORS;
    
  return Object.entries(palette).map(([key, value]) => ({
    key,
    hex: value.hex,
    name: value.name,
  }));
};

export const getColorByHex = (hex: string, category?: string) => {
  const palette = category && CATEGORY_COLOR_PALETTES[category]
    ? CATEGORY_COLOR_PALETTES[category]
    : UNIVERSAL_COLORS;
    
  const entry = Object.entries(palette).find(([_, value]) => value.hex === hex);
  return entry ? { key: entry[0], ...entry[1] } : null;
};

// Список всех доступных категорий
export const PRODUCT_CATEGORIES = Object.keys(CATEGORY_COLOR_PALETTES);

