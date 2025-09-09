

// Animación del ícono del carrito
function animateCartIcon() {
  const cartIcon = document.querySelector('.cart-icon');
  if (cartIcon) {
    cartIcon.classList.add('bounce', 'highlight');
    setTimeout(() => {
      cartIcon.classList.remove('bounce', 'highlight');
    }, 800);
  }
}

// Ejemplo de integración: llamar dentro de addToCart()
// function addToCart(productId) {
//   // lógica de añadir producto
//   animateCartIcon();
// }


// Actualizar contador del carrito
function updateCartCounter(count) {
  let counter = document.querySelector('.cart-counter');
  if (!counter) {
    const cartIcon = document.querySelector('.cart-icon');
    if (cartIcon) {
      counter = document.createElement('span');
      counter.classList.add('cart-counter');
      cartIcon.style.position = 'relative';
      cartIcon.appendChild(counter);
    }
  }
  if (counter) {
    counter.textContent = count;
    counter.classList.add('pop');
    setTimeout(() => {
      counter.classList.remove('pop');
    }, 300);
  }
}

// Ejemplo de integración en addToCart():
// function addToCart(productId) {
//   // lógica de añadir producto
//   animateCartIcon();
//   updateCartCounter(cart.length); // contar items en carrito
// }
