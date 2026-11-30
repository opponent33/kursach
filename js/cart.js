/* Корзина: добавление, удаление, подсчёт суммы */
(function () {
  'use strict';

  function findProduct(id) {
    return (window.PRODUCTS || []).filter(function (p) { return p.id === id; })[0] || null;
  }

  var Cart = {
    items: function () { return window.Storage.getCart(); },

    addToCart: function (id, qty, replace) {
      qty = Math.max(1, parseInt(qty, 10) || 1);
      var product = findProduct(id);
      if (!product) return false;
      var items = this.items();
      var existing = null;
      for (var i = 0; i < items.length; i++) {
        if (items[i].id === id) { existing = items[i]; break; }
      }
      if (existing) {
        existing.qty = replace ? qty : Math.min(99, existing.qty + qty);
      } else {
        items.push({ id: id, qty: qty });
      }
      window.Storage.setCart(items);
      this.updateCount();
      document.dispatchEvent(new CustomEvent('cart:changed'));
      return true;
    },

    setQty: function (id, qty) {
      qty = parseInt(qty, 10);
      var items = this.items();
      if (isNaN(qty) || qty <= 0) return this.removeFromCart(id);
      for (var i = 0; i < items.length; i++) {
        if (items[i].id === id) { items[i].qty = Math.min(99, qty); break; }
      }
      window.Storage.setCart(items);
      this.updateCount();
      document.dispatchEvent(new CustomEvent('cart:changed'));
      return true;
    },

    removeFromCart: function (id) {
      var items = this.items().filter(function (i) { return i.id !== id; });
      window.Storage.setCart(items);
      this.updateCount();
      document.dispatchEvent(new CustomEvent('cart:changed'));
      return true;
    },

    clear: function () {
      window.Storage.setCart([]);
      this.updateCount();
      document.dispatchEvent(new CustomEvent('cart:changed'));
    },

    totalQuantity: function () {
      return this.items().reduce(function (s, i) { return s + (i.qty || 0); }, 0);
    },

    totalPrice: function () {
      var self = this;
      return this.items().reduce(function (s, i) {
        var p = findProduct(i.id);
        return s + (p ? p.price * i.qty : 0);
      }, 0);
    },

    detailedItems: function () {
      return this.items().map(function (i) {
        var p = findProduct(i.id);
        return p ? { product: p, qty: i.qty, sum: p.price * i.qty } : null;
      }).filter(Boolean);
    },

    formatPrice: function (n) {
      return new Intl.NumberFormat('ru-RU').format(Math.round(n)) + ' ₽';
    },

    updateCount: function () {
      var els = document.querySelectorAll('.header__cart-count');
      var count = this.totalQuantity();
      for (var i = 0; i < els.length; i++) els[i].textContent = count;
    }
  };

  window.Cart = Cart;
})();
