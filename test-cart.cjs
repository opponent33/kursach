/* Интеграционный тест корзины через jsdom */
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, 'cart.html'), 'utf8');
const scripts = ['js/data.js', 'js/storage.js', 'js/cart.js', 'js/main.js', 'js/checkout.js']
  .map(f => fs.readFileSync(path.join(__dirname, f), 'utf8'));

const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'http://localhost/cart.html' });
const { window } = dom;

let failures = 0;
function assert(cond, msg) {
  if (cond) console.log('PASS:', msg);
  else { failures++; console.error('FAIL:', msg); }
}

// Наполняем корзину до загрузки checkout.js
window.eval(scripts[0]); // data
window.eval(scripts[1]); // storage
window.eval(scripts[2]); // cart
window.Cart.addToCart('baguette', 3, false);
window.Cart.addToCart('croissant', 2, false);
window.eval(scripts[3]); // main
window.eval(scripts[4]); // checkout

const doc = window.document;
const modal = doc.getElementById('order-modal');

// 1. Плашка скрыта до нажатия «Подтвердить заказ»
assert(!modal.classList.contains('modal--open'), 'Модалка "Заказ принят" скрыта при открытии страницы');

// 2. Радио-кнопки времени реагируют на клик
const radios = [...doc.querySelectorAll('input[name="method"]')];
assert(radios.length === 3, 'Есть 3 варианта получения (express / slot / pickup): найдено ' + radios.length);

const expressRadio = radios.find(r => r.value === 'express');
const slotRadio = radios.find(r => r.value === 'slot');
const pickupRadio = radios.find(r => r.value === 'pickup');

function clickRadio(r) {
  r.checked = true;
  r.dispatchEvent(new window.Event('change', { bubbles: true }));
}

// По умолчанию выбран express — блок экспресса виден
assert(!doc.querySelector('[data-block="express"]').hidden, 'Блок экспресс-доставки виден по умолчанию');
assert(doc.querySelector('[data-block="slot"]').hidden, 'Блок предзаказа скрыт по умолчанию');

// Переключаем на предзаказ
clickRadio(slotRadio);
assert(!doc.querySelector('[data-block="slot"]').hidden, 'После клика на «Предзаказ» открылся блок с датой и слотами');
assert(doc.querySelector('[data-block="express"]').hidden, 'Блок экспресса скрыт после переключения');
assert(!!doc.querySelector('[data-block="slot"] input[type="date"]'), 'В блоке предзаказа есть поле даты');
assert(doc.querySelectorAll('[data-block="slot"] input[name="slot"]').length >= 4, 'Есть варианты временных интервалов');

// Переключаем обратно на экспресс — можно заказать за 60 минут
clickRadio(expressRadio);
assert(expressRadio.checked, 'Радио «Экспресс-доставка за 60 минут» выделяется при клике');
assert(!doc.querySelector('[data-block="express"]').hidden, 'Блок экспресса снова виден');
assert(/60/.test(doc.querySelector('[data-block="express"]').textContent), 'В блоке экспресса указано время 60 минут');

// Самовывоз
clickRadio(pickupRadio);
assert(!doc.querySelector('[data-block="pickup"]').hidden, 'Самовывоз переключается');
clickRadio(expressRadio);

// 3. Подтверждение заказа без заполнения формы -> ошибка, модалка НЕ открывается
doc.querySelector('[data-submit]').click();
assert(!modal.classList.contains('modal--open'), 'Без заполнения формы плашка не показывается');
assert(!doc.querySelector('[data-form-error]').hidden, 'Показана подсказка об ошибке');

// Заполняем форму
function setField(name, value) {
  const el = doc.querySelector(`[name="${name}"]`);
  el.value = value;
  el.dispatchEvent(new window.Event('change', { bubbles: true }));
}
setField('name', 'Иван');
setField('phone', '+79991234567');
setField('address', 'ул. Пекарская, 5, кв. 1');
setField('agree', true);
// agree is checkbox
const agreeEl = doc.querySelector('input[name="agree"]');
agreeEl.checked = true;
agreeEl.dispatchEvent(new window.Event('change', { bubbles: true }));

// Проверяем стоимость доставки в сводке для экспресса
const summaryText = doc.querySelector('.checkout-summary').textContent;
assert(/Экспресс/.test(summaryText), 'В сводке отражена строка экспресс-доставки');

// Нажимаем последнюю кнопку
doc.querySelector('[data-submit]').click();
assert(modal.classList.contains('modal--open'), 'Плашка «Заказ принят» появилась ПОСЛЕ нажатия «Подтвердить заказ»');
assert(/№\d{4}/.test(doc.getElementById('order-result').textContent), 'В плашке указан номер заказа');
assert(window.Cart.items().length === 0, 'Корзина очищена после оформления');

// Закрытие плашки
modal.querySelector('[data-modal-close]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
assert(!modal.classList.contains('modal--open'), 'Плашка закрывается кнопкой');

console.log(failures ? `\n${failures} FAILURES` : '\nALL TESTS PASSED');
process.exit(failures ? 1 : 0);
