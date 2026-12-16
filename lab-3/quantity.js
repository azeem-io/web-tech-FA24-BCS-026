const decrease = document.querySelector('#decrease');
const increase = document.querySelector('#increase');
const output = document.querySelector('#quantity');
let quantity = 1;

function renderQuantity() {
  output.textContent = quantity;
  decrease.disabled = quantity === 1;
}

decrease.addEventListener('click', () => {
  quantity = Math.max(1, quantity - 1);
  renderQuantity();
});

increase.addEventListener('click', () => {
  quantity += 1;
  renderQuantity();
});
