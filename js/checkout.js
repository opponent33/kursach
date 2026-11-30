/* Оформление заказа (cart.html)
 *
 * Исправления:
 * 1. Плашка «Заказ принят!» больше не висит на странице постоянно — она скрыта
 *    по умолчанию и показывается только после успешной отправки формы,
 *    то есть после нажатия последней кнопки «Подтвердить заказ».
 * 2. Радио-кнопки выбора времени («Экспресс-доставка за 60 минут» и
 *    «Предзаказ на дату и интервал») теперь реагируют на клик: переключают
 *    доступные поля, пересчитывают стоимость доставки и сохраняют выбор.
 */
(function () {
  'use strict';

  var root = document.getElementById('checkout-root');
  if (!root || !window.Cart) return;

  var draft = window.Storage.getDraft() || {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function toDateInputValue(d) {
    var m = ('0' + (d.getMonth() + 1)).slice(-2);
    var day = ('0' + d.getDate()).slice(-2);
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function tomorrow() {
    var d = new Date();
    d.setDate(d.getDate() + 1);
    return toDateInputValue(d);
  }

  function today() { return toDateInputValue(new Date()); }

  function isExpressAvailableNow() {
    var e = window.SHOP.express;
    var now = new Date();
    var mins = now.getHours() * 60 + now.getMinutes();
    var from = e.availableFrom.split(':');
    var to = e.availableTo.split(':');
    return mins >= (+from[0] * 60 + +from[1]) && mins <= (+to[0] * 60 + +to[1]);
  }

  /* ---------- Разметка ---------- */
  function render() {
    var items = Cart.detailedItems();
    var subtotal = Cart.totalPrice();
    var method = draft.method || 'express';           // express | slot | pickup
    var pay = draft.pay || 'card-online';

    var html = '';

    if (!items.length) {
      html += '<div class="cart-empty"><p>Корзина пуста.</p>' +
        '<a class="btn btn--primary" href="catalog.html">Перейти в каталог</a></div>';
      root.innerHTML = html;
      return;
    }

    /* Список товаров */
    html += '<div class="checkout-grid"><div class="checkout-col">';
    html += '<h2>Состав заказа</h2><div class="cart-list">';
    items.forEach(function (it) {
      html += '<div class="cart-item" data-id="' + it.product.id + '">' +
        '<img class="cart-item__image" src="' + it.product.image + '" alt="' + esc(it.product.name) + '">' +
        '<div class="cart-item__info"><h3 class="cart-item__name">' + esc(it.product.name) + '</h3>' +
        '<p class="cart-item__meta">' + it.product.weight + ' ' + it.product.unit + ' · ' + Cart.formatPrice(it.product.price) + '</p></div>' +
        '<div class="cart-item__controls">' +
        '<button type="button" class="qty-btn" data-dec aria-label="Меньше">−</button>' +
        '<input class="qty-input" type="number" min="1" max="99" value="' + it.qty + '" aria-label="Количество">' +
        '<button type="button" class="qty-btn" data-inc aria-label="Больше">+</button>' +
        '</div>' +
        '<div class="cart-item__sum">' + Cart.formatPrice(it.sum) + '</div>' +
        '<button type="button" class="cart-item__remove" data-remove aria-label="Удалить">✕</button>' +
        '</div>';
    });
    html += '</div>';

    /* Контактные данные */
    html += '<h2>Контактные данные</h2><div class="form-grid">' +
      '<label class="form-field"><span>Имя *</span><input class="form-input" name="name" required value="' + esc(draft.name) + '" placeholder="Как к вам обращаться"></label>' +
      '<label class="form-field"><span>Телефон *</span><input class="form-input" name="phone" type="tel" required value="' + esc(draft.phone) + '" placeholder="+7 (___) ___-__-__"></label>' +
      '<label class="form-field"><span>Email</span><input class="form-input" name="email" type="email" value="' + esc(draft.email) + '" placeholder="you@example.com"></label>' +
      '</div>';

    /* Способ получения */
    html += '<h2>Получение заказа</h2><div class="radio-cards">' +
      radioCard('method', 'express', '🚀 Экспресс-доставка за 60 минут',
        'Курьер выедет сразу, привезём примерно через час (' + Cart.formatPrice(window.SHOP.express.cost) + ').',
        method === 'express') +
      radioCard('method', 'slot', '📅 Предзаказ: дата и время',
        'Выберите удобный день и интервал — испечём к сроку.',
        method === 'slot') +
      radioCard('method', 'pickup', '🏬 Самовывоз из пекарни',
        'ул. Пекарская, 12 — бесплатно.',
        method === 'pickup') +
      '</div>';

    /* Блок экспресса */
    var expressOk = isExpressAvailableNow();
    html += '<div class="time-block" data-block="express"' + (method === 'express' ? '' : ' hidden') + '>' +
      (expressOk
        ? '<p class="hint hint--ok">✅ Сейчас можно заказать экспресс-доставку: ориентировочное время — <strong>' +
          window.SHOP.express.etaMinutes + ' минут</strong>.</p>'
        : '<p class="hint hint--warn">⚠️ Экспресс-доставка доступна ежедневно с ' + window.SHOP.express.availableFrom +
          ' до ' + window.SHOP.express.availableTo + '. Выберите предзаказ на удобное время.</p>') +
      '<label class="form-field"><span>Адрес доставки *</span><input class="form-input" name="address" value="' +
      esc(draft.address) + '" placeholder="Улица, дом, квартира"></label></div>';

    /* Блок предзаказа (дата + слот) */
    var slots = (window.TIME_SLOTS || []).map(function (s) {
      return '<label class="slot-option"><input type="radio" name="slot" value="' + s + '"' +
        (draft.slot === s ? ' checked' : '') + '><span>' + s + '</span></label>';
    }).join('');
    html += '<div class="time-block" data-block="slot"' + (method === 'slot' ? '' : ' hidden') + '>' +
      '<label class="form-field"><span>Дата получения *</span><input class="form-input" type="date" name="date" min="' +
      today() + '" value="' + esc(draft.date || tomorrow()) + '"></label>' +
      '<fieldset class="slot-fieldset"><legend>Интервал доставки *</legend><div class="slots">' + slots + '</div></fieldset>' +
      '<label class="form-field"><span>Адрес доставки *</span><input class="form-input" name="address" value="' +
      esc(draft.address) + '" placeholder="Улица, дом, квартира"></label></div>';

    /* Блок самовывоза */
    html += '<div class="time-block" data-block="pickup"' + (method === 'pickup' ? '' : ' hidden') + '>' +
      '<label class="form-field"><span>Дата самовывоза *</span><input class="form-input" type="date" name="date" min="' +
      today() + '" value="' + esc(draft.date || tomorrow()) + '"></label>' +
      '<fieldset class="slot-fieldset"><legend>Интервал самовывоза *</legend><div class="slots">' + slots + '</div></fieldset>' +
      '<p class="hint">Забирайте по адресу: ул. Пекарская, 12. Заказы на завтра принимаются до ' +
      window.SHOP.preorderCutoff + '.</p></div>';

    /* Комментарий */
    html += '<label class="form-field"><span>Комментарий к заказу</span>' +
      '<textarea class="form-input" name="comment" rows="2" placeholder="Например: позвонить за 10 минут">' +
      esc(draft.comment) + '</textarea></label>';

    html += '</div>'; // checkout-col

    /* ---------- Итоги ---------- */
    html += '<aside class="checkout-summary"><h2>Итого</h2>' +
      '<div class="summary-lines">' +
      line('Товары (' + Cart.totalQuantity() + ' шт.)', Cart.formatPrice(subtotal)) +
      '<div data-delivery-line>' + deliveryLine(method, subtotal) + '</div>' +
      '</div>' +
      '<div class="summary-total" data-total-line>' + totalLine(method, subtotal) + '</div>' +
      '<label class="checkbox-field"><input type="checkbox" name="agree"' + (draft.agree ? ' checked' : '') + '>' +
      '<span>Согласен на обработку персональных данных *</span></label>' +
      '<h3>Оплата</h3><div class="radio-cards radio-cards--compact">' +
      radioCard('pay', 'card-online', '💳 Карта онлайн', '', pay === 'card-online') +
      radioCard('pay', 'cash', '💵 Наличные курьеру', '', pay === 'cash') +
      radioCard('pay', 'card-courier', '📱 Карта курьеру', '', pay === 'card-courier') +
      '</div>' +
      '<p class="form-error" data-form-error role="alert" hidden></p>' +
      '<button type="button" class="btn btn--primary btn--large" data-submit>Подтвердить заказ</button>' +
      '</aside>';

    html += '</div>'; // checkout-grid
    root.innerHTML = html;
    bind();
    updateBlocks(method);        // синхронизация скрытых блоков и активной карточки
  }

  function radioCard(name, value, title, desc, checked) {
    return '<label class="radio-card">' +
      '<input type="radio" class="radio-card__input" name="' + name + '" value="' + value + '"' + (checked ? ' checked' : '') + '>' +
      '<span class="radio-card__box"><span class="radio-card__dot" aria-hidden="true"></span></span>' +
      '<span class="radio-card__text"><span class="radio-card__title">' + title + '</span>' +
      (desc ? '<span class="radio-card__desc">' + desc + '</span>' : '') + '</span></label>';
  }

  function deliveryCost(method, subtotal) {
    if (method === 'pickup') return 0;
    if (method === 'express') return window.SHOP.express.cost;
    return subtotal >= window.SHOP.freeFrom ? 0 : window.SHOP.deliveryCost;
  }

  function deliveryLine(method, subtotal) {
    var cost = deliveryCost(method, subtotal);
    var label = method === 'pickup' ? 'Самовывоз' : (method === 'express' ? 'Экспресс-доставка (60 мин)' : 'Доставка по слоту');
    var value = cost === 0 ? 'Бесплатно' : Cart.formatPrice(cost);
    return line(label, value);
  }

  function totalLine(method, subtotal) {
    var total = subtotal + deliveryCost(method, subtotal);
    return '<span>К оплате</span><strong data-total>' + Cart.formatPrice(total) + '</strong>';
  }

  function line(label, value) {
    return '<div class="summary-line"><span>' + label + '</span><span>' + value + '</span></div>';
  }

  /* ---------- Логика ---------- */
  function bind() {
    var submitBtn = root.querySelector('[data-submit]');
    var errorEl = root.querySelector('[data-form-error]');

    /* Переключение радио «Экспресс / Предзаказ / Самовывоз» */
    root.querySelectorAll('input[name="method"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        draft.method = radio.value;
        saveDraft();
        updateBlocks(radio.value);
        updateSummary();
      });
    });

    /* Оплата */
    root.querySelectorAll('input[name="pay"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        draft.pay = radio.value;
        saveDraft();
      });
    });

    /* Слоты, дата, контакты */
    root.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'slot') draft.slot = t.value;
      else if (t.name === 'date') draft.date = t.value;
      else if (t.name === 'agree') draft.agree = t.checked;
      else if (['name', 'phone', 'email', 'address', 'comment'].indexOf(t.name) !== -1) draft[t.name] = t.value;
      else return;
      saveDraft();
    });

    /* Количество / удаление позиций */
    root.addEventListener('click', function (e) {
      var item = e.target.closest('.cart-item');
      if (!item) return;
      var id = item.getAttribute('data-id');
      var input = item.querySelector('.qty-input');
      if (e.target.closest('[data-inc]')) Cart.setQty(id, (+input.value || 1) + 1);
      else if (e.target.closest('[data-dec]')) Cart.setQty(id, (+input.value || 1) - 1);
      else if (e.target.closest('[data-remove]')) Cart.removeFromCart(id);
      else return;
      render();
    });

    submitBtn.addEventListener('click', submitOrder);

    function submitOrder() {
      var method = draft.method || 'express';
      var msg = validate(method);
      if (msg) {
        errorEl.textContent = msg;
        errorEl.hidden = false;
        return;
      }
      errorEl.hidden = true;

      var order = buildOrder(method);
      Cart.clear();
      draft = {};                 // черновик больше не нужен
      window.Storage.setDraft(draft);

      showOrderAccepted(order);   // плашка появляется ТОЛЬКО здесь
      render();                   // пустая корзина
    }
  }

  function validate(method) {
    if (!Cart.items().length) return 'Корзина пуста — добавьте товары.';
    if (!draft.name || draft.name.trim().length < 2) return 'Укажите имя.';
    var phoneDigits = String(draft.phone || '').replace(/\D/g, '');
    if (phoneDigits.length < 10) return 'Укажите корректный телефон.';
    if (method !== 'pickup' && !(draft.address || '').trim()) return 'Укажите адрес доставки.';
    if (method === 'express' && !isExpressAvailableNow()) {
      return 'Сейчас экспресс-доставка недоступна (работает с ' + window.SHOP.express.availableFrom +
        ' до ' + window.SHOP.express.availableTo + '). Выберите предзаказ.';
    }
    if (method !== 'express') {
      if (!draft.date) return 'Выберите дату получения.';
      if (!draft.slot) return 'Выберите временной интервал.';
    }
    if (!draft.agree) return 'Нужно согласие на обработку персональных данных.';
    return '';
  }

  function buildOrder(method) {
    var subtotal = Cart.totalPrice();
    var delivery = deliveryCost(method, subtotal);
    return {
      number: Math.floor(1000 + Math.random() * 9000),
      items: Cart.detailedItems(),
      subtotal: subtotal,
      delivery: delivery,
      total: subtotal + delivery,
      method: method,
      eta: method === 'express' ? window.SHOP.express.etaMinutes : null,
      date: method === 'express' ? null : draft.date,
      slot: method === 'express' ? null : draft.slot,
      pay: draft.pay || 'card-online'
    };
  }

  function updateBlocks(method) {
    root.querySelectorAll('.time-block').forEach(function (block) {
      block.hidden = block.getAttribute('data-block') !== method;
    });
    syncRadioCards();
  }

  /* Подсветка активной карточки после перерисовки и при переключении */
  function syncRadioCards() {
    root.querySelectorAll('.radio-card').forEach(function (card) {
      var input = card.querySelector('input');
      card.classList.toggle('radio-card--active', !!input && input.checked);
    });
  }

  function updateSummary() {
    var method = draft.method || 'express';
    var subtotal = Cart.totalPrice();
    var dl = root.querySelector('[data-delivery-line]');
    var tl = root.querySelector('[data-total-line]');
    if (dl) dl.innerHTML = deliveryLine(method, subtotal);
    if (tl) tl.innerHTML = totalLine(method, subtotal);
  }

  function saveDraft() {
    window.Storage.setDraft(draft);
  }

  /* ---------- Плашка «Заказ принят» ---------- */
  function showOrderAccepted(order) {
    var modal = document.getElementById('order-modal');
    var result = document.getElementById('order-result');
    if (!modal || !result) return;

    var when = order.method === 'express'
      ? '≈ ' + order.eta + ' минут (экспресс)'
      : formatDate(order.date) + ', ' + (order.slot || '—') +
        (order.method === 'pickup' ? ' · самовывоз' : '');

    result.innerHTML =
      '<p>Номер заказа: <strong>№' + order.number + '</strong></p>' +
      '<p>Получение: <strong>' + esc(when) + '</strong></p>' +
      '<p>Сумма к оплате: <strong>' + Cart.formatPrice(order.total) + '</strong></p>' +
      '<p class="hint">Мы свяжемся с вами для подтверждения. Спасибо, что печёте утро вместе с нами! 🥖</p>';

    App.openModal(modal);
  }

  function formatDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    if (p.length !== 3) return iso;
    return p[2] + '.' + p[1] + '.' + p[0];
  }

  render();
})();
