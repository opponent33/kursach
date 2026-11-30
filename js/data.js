/* Данные магазина: товары, слоты доставки, зоны, тарифы */
(function () {
  'use strict';

  var svgEmoji = function (emoji) {
    return 'data:image/svg+xml,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150">' +
      '<rect width="200" height="150" fill="#F7EFE3"/>' +
      '<text x="100" y="82" text-anchor="middle" font-size="64">' + emoji + '</text></svg>'
    );
  };

  window.SHOP = {
    name: 'Тёплый Мякиш',
    phone: '+7 (495) 123-45-67',
    deliveryCost: 100,          // обычная доставка по выбранному слоту
    freeFrom: 1500,             // бесплатная доставка от суммы заказа
    minOrder: 300,              // минимальная сумма заказа
    express: {
      cost: 249,                // стоимость экспресс-доставки
      etaMinutes: 60,           // «за 60 минут»
      availableFrom: '08:00',   // экспресс доступен в рабочие часы пекарни
      availableTo: '19:00'
    },
    preorderCutoff: '20:00'     // предзаказ на завтра принимается до этого времени
  };

  window.DELIVERY_ZONES = [
    'ул. Пекарская', 'ул. Хлебная', 'ул. Мукомольная', 'Заквасочный пер.',
    'ул. Садовая', 'ул. Театральная', 'ул. Ленина', 'Советская ул.',
    'ул. Печников', 'Набаводная ул.', 'ул. Ягодная', 'Медовый пер.'
  ];

  /* Временные интервалы для предзаказа */
  window.TIME_SLOTS = ['08:00–11:00', '11:00–14:00', '14:00–17:00', '17:00–20:00'];

  window.PRODUCTS = [
    { id: 'baguette', name: 'Багет французский', category: 'bread', weight: 250, unit: 'г', price: 120, badges: ['Хит'], allergens: ['глютен'], image: svgEmoji('🥖'), desc: 'Хрустящая корочка, мягкий мякиш на закваске.' },
    { id: 'borodinsky', name: 'Бородинский', category: 'bread', weight: 400, unit: 'г', price: 180, badges: ['Хит', 'На закваске'], allergens: ['глютен'], image: svgEmoji('🍞'), desc: 'Ржаной хлеб с кориандром по классическому рецепту.' },
    { id: 'ciabatta', name: 'Чиабатта', category: 'bread', weight: 320, unit: 'г', price: 165, badges: ['На закваске'], allergens: ['глютен'], image: svgEmoji('🥖'), desc: 'Итальянский белый хлеб с крупными порами.' },
    { id: 'croissant', name: 'Круассан масляный', category: 'pastry', weight: 90, unit: 'г', price: 140, badges: ['Хит'], allergens: ['глютен', 'молоко', 'яйцо'], image: svgEmoji('🥐'), desc: 'Слоёное тесто на сливочном масле 82%.' },
    { id: 'cinnabon', name: 'Синнабон с корицей', category: 'pastry', weight: 150, unit: 'г', price: 210, badges: ['Хит'], allergens: ['глютен', 'молоко', 'яйцо'], image: svgEmoji('🧁'), desc: 'Булочка с корицей и сливочной глазурью.' },
    { id: 'cheesecake', name: 'Чизкейк Нью-Йорк', category: 'dessert', weight: 120, unit: 'г', price: 280, badges: [], allergens: ['глютен', 'молоко', 'яйцо'], image: svgEmoji('🍰'), desc: 'Нежный сливочный чизкейк на песочной основе.' },
    { id: 'eclair', name: 'Эклер с заварным кремом', category: 'dessert', weight: 80, unit: 'г', price: 160, badges: ['Новинка'], allergens: ['глютен', 'молоко', 'яйцо'], image: svgEmoji('🍮'), desc: 'Заварное тесто и крем на натуральной ванили.' },
    { id: 'focaccia', name: 'Фокачча с розмарином', category: 'bread', weight: 350, unit: 'г', price: 220, badges: ['Новинка', 'На закваске'], allergens: ['глютен'], image: svgEmoji('🫓'), desc: 'Итальянская лепёшка с оливковым маслом и розмарином.' },
    { id: 'sugarfree-cake', name: 'Десерт без сахара', category: 'dessert', weight: 110, unit: 'г', price: 250, badges: ['Без сахара'], allergens: ['молоко', 'яйцо'], image: svgEmoji('🍓'), desc: 'На эритрите, с ягодной прослойкой.' },
    { id: 'raisin-bun', name: 'Булочка с изюмом', category: 'pastry', weight: 100, unit: 'г', price: 110, badges: [], allergens: ['глютен', 'молоко', 'яйцо'], image: svgEmoji('🥯'), desc: 'Сдобная булочка с распаренным изюмом.' }
  ];
})();
