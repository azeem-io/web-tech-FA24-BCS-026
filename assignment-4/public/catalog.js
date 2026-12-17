const productGrid = document.querySelector('#product-grid');
const detail = document.querySelector('#product-detail');

Store.load().then(async products => {
  const loadMessage = document.querySelector('#load-message');
  loadMessage.hidden = true;

  if (productGrid) {
    productGrid.innerHTML = products.map(product => `
      <div class="col-12 col-md-6 col-lg-3">
        <article class="game">
          <a href="product.html?id=${encodeURIComponent(product.id)}">
            <img src="${Store.escape(product.image)}" alt="${Store.escape(product.name)}">
          </a>
          <div class="game-info">
            <h3><a href="product.html?id=${encodeURIComponent(product.id)}">${Store.escape(product.name)}</a></h3>
            <p class="genre">${Store.escape(product.genre)} | PC</p>
            <p class="price">${Store.money(Math.round(product.price * 100))}</p>
            <button type="button" class="btn shop-btn" data-add="${Store.escape(product.id)}"
              aria-label="Add ${Store.escape(product.name)} to cart">Add to Cart</button>
          </div>
        </article>
      </div>
    `).join('');
    productGrid.addEventListener('click', event => {
      const button = event.target.closest('[data-add]');
      if (button) Store.add(button.dataset.add);
    });
  }

  if (detail) {
    const id = new URLSearchParams(location.search).get('id') || 'cyberpunk';
    const response = await fetch(`/api/products/${encodeURIComponent(id)}`);
    if (!response.ok && response.status !== 404) throw new Error('Product request failed.');
    const product = response.status === 404 ? null : await response.json();
    if (!product) {
      detail.innerHTML = '<h1>Game not found</h1><p><a href="index.html#games">Browse all games</a></p>';
      return;
    }
    document.title = `${product.name} - Game Store`;
    detail.innerHTML = `
      <h1>${Store.escape(product.name)}</h1>
      <div class="row g-4">
        <div class="col-md-8">
          <img class="product-photo" src="${Store.escape(product.image)}" alt="${Store.escape(product.name)}">
          <section class="description">
            <h2>Description</h2><p>${Store.escape(product.description)}</p>
          </section>
        </div>
        <div class="col-md-4">
          <form id="buy-form" class="buy-box">
            <h2>Buy the game</h2>
            <p class="price">${Store.money(Math.round(product.price * 100))}</p>
            <p>Digital download for PC</p>
            <label for="quantity">Quantity (1–99)</label>
            <input id="quantity" name="quantity" type="number" min="1" max="99" step="1" value="1" required>
            <button type="submit" class="btn shop-btn">Add to Cart</button>
          </form>
          <section class="details">
            <h2>Game details</h2>
            <p><strong>Genre:</strong> ${Store.escape(product.genre)}</p>
            <p><strong>Platform:</strong> PC</p>
          </section>
        </div>
      </div>`;
    document.querySelector('#buy-form').addEventListener('submit', event => {
      event.preventDefault();
      Store.add(product.id, Number(document.querySelector('#quantity').value));
    });
  }
}).catch(Store.showLoadError);
