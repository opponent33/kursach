/* Общие интерфейсные функции: бургер-меню, тосты, модалки */
(function () {
  'use strict';

  var App = {};

  /* ---------- Тосты ---------- */
  App.showToast = function (message, options) {
    options = options || {};
    var wrap = document.getElementById('toast-container');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'toast-container';
      wrap.className = 'toast-container';
      document.body.appendChild(wrap);
    }
    var toast = document.createElement('div');
    toast.className = 'toast' + (options.type ? ' toast--' + options.type : '');
    toast.setAttribute('role', 'status');
    var text = document.createElement('span');
    text.className = 'toast__text';
    text.textContent = message;
    toast.appendChild(text);
    if (options.btnText && typeof options.btnAction === 'function') {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast__btn';
      btn.textContent = options.btnText;
      btn.addEventListener('click', function () { remove(); options.btnAction(); });
      toast.appendChild(btn);
    }
    var removed = false;
    function remove() {
      if (removed) return;
      removed = true;
      toast.classList.add('toast--hide');
      setTimeout(function () { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 300);
    }
    wrap.appendChild(toast);
    setTimeout(remove, options.duration || 4000);
    return remove;
  };

  /* ---------- Модальные окна ---------- */
  App.openModal = function (modal) {
    if (typeof modal === 'string') modal = document.getElementById(modal);
    if (!modal) return;
    modal.classList.add('modal--open');
    modal.classList.remove('modal--closing');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  };

  App.closeModal = function (modal) {
    if (typeof modal === 'string') modal = document.getElementById(modal);
    if (!modal) return;
    modal.classList.remove('modal--open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  };

  /* ---------- Инициализация ---------- */
  document.addEventListener('DOMContentLoaded', init);
  // Если DOM уже готов (скрипт выполнен с defer/после разметки) — инициализировать сразу
  if (document.readyState === 'interactive' || document.readyState === 'complete') init();

  function init() {
    if (init.done) return;
    init.done = true;

    // Бургер / мобильное меню
    var burger = document.querySelector('.burger');
    var mobileMenu = document.querySelector('.mobile-menu');
    if (burger && mobileMenu) {
      burger.addEventListener('click', function () {
        var open = mobileMenu.classList.toggle('mobile-menu--open');
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.classList.toggle('no-scroll', open);
      });
      var closeBtn = mobileMenu.querySelector('.mobile-menu__close');
      if (closeBtn) closeBtn.addEventListener('click', function () {
        mobileMenu.classList.remove('mobile-menu--open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('no-scroll');
      });
    }

    // Закрытие всех модалок: крестик, кнопка с data-modal-close, клик по подложке, Esc
    document.querySelectorAll('.modal').forEach(function (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal || e.target.closest('[data-modal-close]')) {
          App.closeModal(modal);
        }
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal--open').forEach(App.closeModal);
      }
    });

    // Кнопки «В корзину» в статичной разметке
    document.addEventListener('click', function (e) {
      var addBtn = e.target.closest('[data-add-to-cart]');
      if (addBtn && window.Cart) {
        var id = addBtn.getAttribute('data-add-to-cart');
        var product = (window.PRODUCTS || []).filter(function (p) { return p.id === id; })[0];
        if (product && Cart.addToCart(id, 1, false)) {
          App.showToast('«' + product.name + '» добавлен в корзину', {
            type: 'success',
            btnText: 'В корзину',
            btnAction: function () { window.location.href = 'cart.html'; }
          });
        }
      }
    });

    // Счётчик корзины в шапке
    if (window.Cart) Cart.updateCount();
  }

  window.App = App;
})();
