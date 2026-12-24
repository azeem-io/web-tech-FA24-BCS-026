const content = document.querySelector('#cart-content');

function renderCart() {
  const items = Store.items();
  if (items.length === 0) {
    content.innerHTML = `<div class="panel"><h2>Your cart is empty</h2>
      <p>Add a game to get started.</p>
      <a class="btn shop-btn" href="index.html#games">Browse games</a></div>`;
    return;
  }

  content.innerHTML = `<div class="row g-4">
    <div class="col-lg-8"><ul class="cart-list">${items.map(item => `
      <li class="cart-item">
        <img src="${Store.escape(item.image)}" alt="">
        <div class="cart-item-info">
          <h2><a href="product.html?id=${encodeURIComponent(item.id)}">${Store.escape(item.name)}</a></h2>
          <p>${Store.money(item.unitCents)} each</p>
          <label for="qty-${Store.escape(item.id)}">Quantity (1–99)</label>
          <input id="qty-${Store.escape(item.id)}" data-quantity="${Store.escape(item.id)}"
            type="number" min="1" max="99" step="1" value="${item.quantity}"
            aria-label="Quantity for ${Store.escape(item.name)}">
          <button type="button" class="remove-btn" data-remove="${Store.escape(item.id)}"
            aria-label="Remove ${Store.escape(item.name)}">Remove</button>
        </div>
        <p class="item-subtotal">${Store.money(item.subtotalCents)}</p>
      </li>`).join('')}</ul></div>
    <aside class="col-lg-4" aria-label="Cart summary"><div class="panel">
      <h2>Cart total</h2><p class="price" id="cart-total" aria-live="polite">${Store.money(Store.total())}</p>
      <p>${items.reduce((count, item) => count + item.quantity, 0)} items · USD</p>
      <a class="btn shop-btn" href="checkout.html">Continue to checkout</a>
      <a class="continue-link" href="index.html#games">Continue shopping</a>
    </div></aside>
  </div>`;
}

content.addEventListener('change', event => {
  const input = event.target.closest('[data-quantity]');
  if (!input) return;
  const id = input.id;
  const valid = Store.setQuantity(input.dataset.quantity, Number(input.value));
  Store.announce(valid ? 'Cart updated.' : 'Enter a whole-number quantity from 1 to 99. Your previous quantity was kept.');
  renderCart();
  document.getElementById(id).focus();
});

content.addEventListener('click', event => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  Store.remove(button.dataset.remove);
  Store.announce('Game removed from your cart.');
  renderCart();
  const nextControl = content.querySelector('input, a');
  if (nextControl) nextControl.focus();
});

Store.load().then(() => {
  document.querySelector('#load-message').hidden = true;
  renderCart();
}).catch(Store.showLoadError);
