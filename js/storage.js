/* Хранилище: корзина и черновик оформления в localStorage */
(function () {
  'use strict';

  var CART_KEY = 'tm_cart_v1';
  var DRAFT_KEY = 'tm_checkout_draft_v1';

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* приватный режим — игнорируем */ }
  }

  window.Storage = {
    getCart: function () {
      var items = read(CART_KEY, []);
      return Array.isArray(items) ? items.filter(function (i) { return i && i.id; }) : [];
    },
    setCart: function (items) { write(CART_KEY, items || []); },
    getDraft: function () { return read(DRAFT_KEY, {}); },
    setDraft: function (draft) { write(DRAFT_KEY, draft || {}); }
  };
})();
