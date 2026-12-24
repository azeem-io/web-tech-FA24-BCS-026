// Products and their layout are rendered by EJS on the server.
// The existing Store API is still used for local cart state and quantities.
const productGrid = document.querySelector('#product-grid');
const buyForm = document.querySelector('#buy-form');
const ready = Store.load().then(() => true).catch(() => {
  const message = document.querySelector('#load-message');
  message.hidden = false;
  Store.showLoadError();
  return false;
});

if (productGrid) {
  productGrid.addEventListener('click', async event => {
    const button = event.target.closest('[data-add]');
    if (button && await ready) Store.add(button.dataset.add);
  });
}

if (buyForm) {
  buyForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (await ready) {
      Store.add(buyForm.dataset.productId, Number(document.querySelector('#quantity').value));
    }
  });
}
