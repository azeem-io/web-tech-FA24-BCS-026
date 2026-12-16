const form = document.querySelector('#checkout-form');
const checkoutContent = document.querySelector('#checkout-content');
const rules = {
  name: { pattern: /^.{2,80}$/u, message: 'Enter your name (2–80 characters).' },
  email: { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter an email such as you@example.com.' },
  phone: { pattern: /^(?:03\d{2}-?\d{7}|\+923\d{9})$/, message: 'Use 03XX-XXXXXXX, 03XXXXXXXXX, or +923XXXXXXXXX.' },
  address: { pattern: /^[\s\S]{8,200}$/, message: 'Enter your billing address (8–200 characters).' }
};

function validateField(id) {
  const input = document.getElementById(id);
  const error = document.getElementById(`${id}-error`);
  const valid = rules[id].pattern.test(input.value.trim());
  input.setAttribute('aria-invalid', String(!valid));
  error.textContent = valid ? '' : rules[id].message;
  error.hidden = valid;
  return valid;
}

Object.keys(rules).forEach(id => {
  const input = document.getElementById(id);
  input.addEventListener('blur', () => validateField(id));
  input.addEventListener('input', () => {
    if (input.hasAttribute('aria-invalid')) validateField(id);
  });
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const invalid = Object.keys(rules).filter(id => !validateField(id));
  if (invalid.length) {
    Store.announce('Please correct the highlighted fields.');
    document.getElementById(invalid[0]).focus();
    return;
  }
  if (Store.items().length === 0) {
    Store.announce('Your cart is empty. Add a game before checking out.');
    return;
  }
  const total = Store.money(Store.total());
  document.querySelector('#confirmation-message').textContent =
    `Thank you, ${form.elements.name.value.trim()}. Your details passed validation for a demo total of ${total}.`;
  Store.clear();
  Store.announce('Demo checkout complete.');
  checkoutContent.hidden = true;
  const confirmation = document.querySelector('#confirmation');
  confirmation.hidden = false;
  confirmation.focus();
  form.reset();
});

Store.load().then(() => {
  const message = document.querySelector('#load-message');
  if (Store.items().length === 0) {
    message.innerHTML = 'Your cart is empty. <a href="index.html#games">Browse games</a> before checking out.';
    return;
  }
  message.hidden = true;
  checkoutContent.hidden = false;
  document.querySelector('#order-summary').innerHTML = `
    <ul class="summary-list">${Store.items().map(item => `
      <li><span>${Store.escape(item.name)} × ${item.quantity}</span>
      <strong>${Store.money(item.subtotalCents)}</strong></li>`).join('')}</ul>
    <p class="price">Total: ${Store.money(Store.total())}</p><p class="muted">All prices in USD.</p>`;
}).catch(Store.showLoadError);
