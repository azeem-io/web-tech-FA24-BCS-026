const products = [
  'The Witcher 3: Wild Hunt',
  'Cyberpunk 2077',
  'Stardew Valley',
  'Hollow Knight',
  'Baldur’s Gate 3',
  'Disco Elysium',
  'Terraria',
  'No Man’s Sky',
  'The Witcher 2: Assassins of Kings',
  'Divinity: Original Sin 2'
];
const search = document.querySelector('#search');
const list = document.querySelector('#products');
const count = document.querySelector('#result-count');
const emptyMessage = document.querySelector('#empty-message');

function renderProducts() {
  const query = search.value.trim().toLowerCase();
  const matches = products.filter(name => name.toLowerCase().includes(query));
  list.replaceChildren();

  matches.forEach(name => {
    const item = document.createElement('li');
    item.textContent = name;
    list.append(item);
  });

  count.textContent = `${matches.length} of ${products.length} games`;
  emptyMessage.hidden = matches.length !== 0;
}

search.addEventListener('input', renderProducts);
renderProducts();
