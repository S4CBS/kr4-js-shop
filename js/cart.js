import { productById } from './data.js';
import { element, rubles } from './dom.js';

const storageKey = 'keycraft.kr4.cart';
const quantityLimit = 99;
const promoCode = 'KEYCRAFT10';

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const items = new Map();
    for (const [id, quantity] of Object.entries(saved?.items ?? {})) {
      const product = productById.get(Number(id));
      if (product?.isAvailable && Number.isInteger(quantity) && quantity > 0) {
        items.set(product.id, Math.min(quantity, quantityLimit));
      }
    }
    return { items, promo: items.size > 0 && saved.promo === promoCode };
  } catch {
    return { items: new Map(), promo: false };
  }
}
let cart = readCart();

export function cartLines() {
  return [...cart.items].map(([id, quantity]) => ({ product: productById.get(id), quantity }));
}

function updateCart() {
  if (!cart.items.size) cart.promo = false;
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      items: Object.fromEntries(cart.items),
      promo: cart.promo ? promoCode : '',
    }));
  } catch {
    // Корзина остаётся доступной на текущей странице.
  }
  document.dispatchEvent(new Event('cartchange'));
}

export function clearCart() {
  cart.items.clear();
  updateCart();
}

export function renderCartTotals(container, lines = cartLines(), usePromo = cart.promo) {
  const subtotal = lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
  const discount = usePromo ? Math.round(subtotal * 0.1) : 0;
  container.replaceChildren();
  function addRow(label, value, className) {
    const row = element('div', className);
    row.append(element('span', null, label), element('strong', null, value));
    container.append(row);
  }
  if (discount) {
    addRow('Стоимость товаров', rubles(subtotal), 'order-summary__item');
    addRow('Скидка 10%', '−' + rubles(discount), 'order-summary__item');
  }
  addRow('Итого за товары', rubles(subtotal - discount), 'order-summary__total');
  return subtotal - discount;
}

function initCartPage() {
  const items = document.querySelector('#cart-items');
  if (!items) return;
  const empty = document.querySelector('#cart-empty');
  const content = document.querySelector('#cart-content');
  const totals = document.querySelector('#cart-totals');
  const promoForm = document.querySelector('#promo-form');
  const promoInput = document.querySelector('#promo-input');
  const promoClear = document.querySelector('#promo-clear');
  const feedback = document.querySelector('#promo-feedback');

  function render() {
    const lines = cartLines();
    empty.hidden = lines.length > 0;
    content.hidden = lines.length === 0;
    items.replaceChildren();
    for (const { product, quantity } of lines) {
      const row = element('article', 'order-summary');
      row.classList.add('cart-line');
      const link = element('a', null, product.title);
      link.href = `product.html?id=${product.id}`;
      const heading = element('h2', 'order-summary__title');
      heading.append(link);
      const controls = element('div', 'button-group');
      function action(label, accessibleLabel, nextQuantity) {
        const button = element('button', 'button', label);
        button.classList.add('button--secondary');
        button.type = 'button';
        button.disabled = nextQuantity > quantityLimit || nextQuantity === quantity;
        button.setAttribute('aria-label', `${accessibleLabel}: ${product.title}`);
        button.dataset.cartAction = `${product.id}-${label}`;
        button.addEventListener('click', () => {
          if (nextQuantity > 0) cart.items.set(product.id, nextQuantity);
          else cart.items.delete(product.id);
          updateCart();
          const nextFocus = [...items.querySelectorAll('[data-cart-action]')]
            .find((candidate) => candidate.dataset.cartAction === button.dataset.cartAction && !candidate.disabled);
          (nextFocus ?? items.querySelector('a') ?? empty.querySelector('a')).focus();
        });
        return button;
      }
      controls.append(action('−', 'Уменьшить количество', Math.max(1, quantity - 1)),
        element('span', null, `${quantity} шт.`), action('+', 'Увеличить количество', quantity + 1),
        action('Удалить', 'Удалить товар', 0));
      row.append(heading, element('p', null, `${rubles(product.price)} за шт. · ${rubles(product.price * quantity)}`), controls);
      items.append(row);
    }
    promoClear.hidden = !cart.promo;
    promoInput.value = cart.promo ? promoCode : '';
    feedback.textContent = cart.promo ? 'Промокод применён. Скидка 10%.' : '';
    renderCartTotals(totals, lines);
  }

  promoForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (promoInput.value.trim().toUpperCase() !== promoCode) {
      feedback.textContent = 'Промокод не найден.';
      return;
    }
    cart.promo = true;
    updateCart();
  });
  promoClear.addEventListener('click', () => {
    cart.promo = false;
    updateCart();
    promoInput.focus();
  });
  document.addEventListener('cartchange', render);
  render();
}

export function initCart() {
  const counters = document.querySelectorAll('[data-cart-count]');
  const feedback = document.querySelector('#catalog-feedback') ?? element('p', 'shop-toast');
  if (!feedback.isConnected) {
    feedback.setAttribute('role', 'status');
    document.body.append(feedback);
  }
  function renderCount() {
    const count = cartLines().reduce((sum, { quantity }) => sum + quantity, 0);
    for (const counter of counters) counter.textContent = `(${count})`;
  }
  document.addEventListener('cartchange', renderCount);
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-add-product]');
    if (!button) return;
    const product = productById.get(Number(button.dataset.addProduct));
    if (!product?.isAvailable) return;
    const quantity = cart.items.get(product.id) ?? 0;
    if (quantity >= quantityLimit) {
      feedback.textContent = 'Достигнут предел количества для этого товара.';
      return;
    }
    cart.items.set(product.id, quantity + 1);
    updateCart();
    feedback.textContent = `${product.title} добавлен в корзину (${quantity + 1} шт.).`;
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey && event.key !== null) return;
    cart = readCart();
    document.dispatchEvent(new Event('cartchange'));
  });
  renderCount();
  initCartPage();
}
