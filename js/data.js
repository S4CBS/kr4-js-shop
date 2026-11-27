export const categories = {
  keyboards: 'Клавиатуры',
  switches: 'Переключатели',
  keycaps: 'Кейкапы',
};

export const products = [
  { id: 1, title: 'KeyCraft Pro 75', category: 'keyboards', price: 11990, isAvailable: true, image: 1, description: 'Алюминиевый корпус, три режима подключения и переключатели с заводской смазкой.' },
  { id: 2, title: 'KeyCraft Master 65', category: 'keyboards', price: 9490, isAvailable: true, image: 2, description: 'Компактная раскладка 65%, корпус из тёмного ореха и шумоизоляция из порона.' },
  { id: 3, title: 'KeyCraft Ultra TKL', category: 'keyboards', price: 9340, isAvailable: true, image: 3, description: 'Раскладка без цифрового блока, отдельный ряд функциональных клавиш и подключение USB-C.' },
  { id: 4, title: 'KeyCraft Retro Classic', category: 'keyboards', price: 8790, isAvailable: false, image: 4, description: 'Клавиатура в ретростиле с классической раскладкой.' },
  { id: 5, title: 'Свитчи Linear Red (70 шт)', category: 'switches', price: 2490, isAvailable: true, image: 5, description: 'Комплект линейных переключателей для замены или сборки клавиатуры.' },
  { id: 6, title: 'Кейкапы Gradient Wave PBT', category: 'keycaps', price: 3290, isAvailable: true, image: 6, description: '134 клавиши профиля Cherry с сублимационной печатью.' },
  { id: 7, title: 'Свитчи Linear Red (35 шт)', category: 'switches', price: 1390, isAvailable: true, image: 5, description: 'Небольшой комплект линейных переключателей для ремонта или тестирования.' },
  { id: 8, title: 'Кейкапы Gradient Wave PBT Mini', category: 'keycaps', price: 2190, isAvailable: false, image: 6, description: 'Компактный набор клавиш профиля Cherry для раскладки 65%.' },
];

export const productById = new Map(products.map((product) => [product.id, product]));
