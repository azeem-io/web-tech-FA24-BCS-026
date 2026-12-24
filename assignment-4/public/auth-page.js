const form = document.querySelector('#account-form');
const button = document.querySelector('#account-submit');
const message = document.querySelector('#account-message');
const requestedNext = new URLSearchParams(location.search).get('next');
const legacyPages = { 'checkout.html': '/checkout', 'cart.html': '/cart', 'index.html': '/' };
const normalizedNext = Object.hasOwn(legacyPages, requestedNext) ? legacyPages[requestedNext] : requestedNext;
const nextPage = ['/checkout', '/cart', '/'].includes(normalizedNext) ? normalizedNext : '/';
const otherLink = document.querySelector('.account-switch a');
otherLink.href += `?next=${encodeURIComponent(nextPage)}`;

Promise.all([Store.load(), Account.ready]).then(([, user]) => {
  if (user) {
    location.replace(nextPage);
    return;
  }
  document.querySelector('#load-message').hidden = true;
  button.disabled = false;
}).catch(Store.showLoadError);

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  const password = form.elements.password.value;
  if (new TextEncoder().encode(password).length > 72) {
    message.textContent = 'This password is too long. Use at most 72 UTF-8 bytes.';
    return;
  }
  button.disabled = true;
  message.textContent = 'Please wait…';
  const data = { email: form.elements.email.value.trim(), password };
  if (form.dataset.mode === 'register') data.name = form.elements.name.value.trim();
  try {
    await Account.request(`/api/auth/${form.dataset.mode}`, {
      method: 'POST', body: JSON.stringify(data)
    });
    location.href = nextPage;
  } catch (error) {
    message.textContent = error.message;
    button.disabled = false;
  }
});
