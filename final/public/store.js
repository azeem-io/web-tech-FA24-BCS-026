// Shared product data and an in-memory cart, saved between page visits.
const Store = (() => {
  const storageKey = 'game-store-assignment-4-cart';
  let products = [];
  let cart = [];
  const money = cents => `$${(cents / 100).toFixed(2)}`;
  const escape = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  function announce(message) {
    document.querySelector('#store-message').textContent = message;
  }

  function updateBadge() {
    document.querySelector('#cart-count').textContent = cart.reduce(
      (total, item) => total + item.quantity, 0
    );
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(cart));
    } catch {
      announce('Browser storage is unavailable. Your cart may reset when you leave this page.');
    }
    updateBadge();
  }

  async function load() {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error('Products could not be loaded.');
    products = await response.json();
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(saved)) {
        // Only restore known products and sensible whole-number quantities.
        cart = saved.filter(item => item && products.some(p => p.id === item.id)
          && Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 99)
          .filter((item, index, items) => items.findIndex(other => other.id === item.id) === index)
          .map(item => ({ id: item.id, quantity: item.quantity }));
      }
    } catch {
      announce('Your saved cart could not be read. Start a new cart by adding a game.');
    }
    updateBadge();
    return products;
  }

  function add(id, quantity = 1) {
    if (!products.some(product => product.id === id)
      || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      announce('Enter a whole-number quantity from 1 to 99.');
      return false;
    }
    const item = cart.find(item => item.id === id);
    if (item && item.quantity + quantity > 99) {
      announce('You can add up to 99 copies of each game. Change the quantity in your cart.');
      return false;
    }
    if (item) item.quantity += quantity;
    else cart.push({ id, quantity });
    announce(`${quantity} added to your cart.`);
    save();
    return true;
  }

  function setQuantity(id, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return false;
    cart = cart.map(item => item.id === id ? { ...item, quantity } : item);
    save();
    return true;
  }

  function remove(id) {
    cart = cart.filter(item => item.id !== id);
    save();
  }

  function items() {
    return cart.map(item => {
      const product = products.find(product => product.id === item.id);
      const unitCents = Math.round(product.price * 100);
      return { ...product, quantity: item.quantity, unitCents,
        subtotalCents: unitCents * item.quantity };
    });
  }

  function total() {
    return items().reduce((sum, item) => sum + item.subtotalCents, 0);
  }

  function clear() {
    cart = [];
    save();
  }

  function showLoadError() {
    document.querySelector('#load-message').textContent =
      'Games could not be loaded. Check that the Express server and database are available, then reload.';
  }

  return { load, add, setQuantity, remove, items, total, clear,
    money, escape, announce, showLoadError };
})();
