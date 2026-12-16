const list = document.querySelector('#products');
const status = document.querySelector('#status');
const retry = document.querySelector('#retry');

async function loadProducts() {
  status.textContent = 'Loading games…';
  retry.hidden = true;
  list.replaceChildren();

  try {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const products = await response.json();

    products.forEach(product => {
      const item = document.createElement('li');
      const genre = document.createElement('p');
      const name = document.createElement('h2');
      const price = document.createElement('p');

      genre.className = 'genre';
      genre.textContent = `${product.genre} / PC`;
      name.textContent = product.name;
      price.className = 'price';
      price.textContent = `$${product.price.toFixed(2)}`;

      item.append(genre, name, price);
      list.append(item);
    });

    status.textContent = products.length
      ? `${products.length} games available`
      : 'No games are available right now.';
  } catch {
    list.replaceChildren();
    status.textContent = 'Games could not be loaded. Check that the server is running and try again.';
    retry.hidden = false;
  }
}

retry.addEventListener('click', loadProducts);
loadProducts();
