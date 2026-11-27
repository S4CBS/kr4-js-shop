import { cartLines, clearCart, renderCartTotals } from './cart.js';
import { products, productById } from './data.js';
import { element, rubles } from './dom.js';

function validate(field) {
  const value = field.value.trim();
  if (field.type === 'checkbox') return field.checked ? '' : 'Подтвердите согласие.';
  if (!value) return 'Заполните поле.';
  if (field.name === 'user_name' && value.length < 2) return 'Введите минимум два символа.';
  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return 'Введите адрес в формате name@example.ru.';
  }
  if (field.type === 'tel' && (!/^\+?[\d()\s-]+$/.test(value) || !/^\d{10,15}$/.test(value.replace(/\D/g, '')))) {
    return 'Введите телефон из 10–15 цифр. Допустимы +, пробелы, скобки и дефисы.';
  }
  return '';
}

function bindForm(form, onSuccess) {
  const messages = new Map();
  for (const field of form.querySelectorAll('[required]')) {
    const error = element('p', 'field-error');
    error.id = `${field.id}-error`;
    field.setAttribute('aria-describedby', error.id);
    field.closest('.order-form__field').append(error);
    messages.set(field, error);
  }
  const status = element('p', 'shop-feedback');
  status.setAttribute('role', 'status');
  form.append(status);
  let submitted = false;
  function checkField(field) {
    const message = field.disabled ? '' : validate(field);
    messages.get(field).textContent = message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !message;
  }
  for (const type of ['input', 'change']) {
    form.addEventListener(type, (event) => {
      status.textContent = '';
      if (submitted && messages.has(event.target)) checkField(event.target);
    });
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitted = true;
    const invalid = [...messages.keys()].filter((field) => !checkField(field));
    if (invalid.length) {
      status.textContent = 'Исправьте отмеченные поля.';
      invalid[0].focus();
      return;
    }
    submitted = false;
    const message = onSuccess();
    form.reset();
    status.textContent = message;
  });
  return (field) => {
    if (submitted) checkField(field);
  };
}

export function initValidation() {
  for (const form of document.querySelectorAll('[data-consultation]')) {
    bindForm(form, () => 'Учебная заявка на консультацию подготовлена.');
  }
  const checkout = document.querySelector('#checkout-form');
  if (!checkout) return;
  const choice = document.querySelector('#order-product-choice');
  const summary = document.querySelector('#checkout-summary');
  const choiceField = choice.closest('.order-form__field');
  for (const product of products.filter((item) => item.isAvailable)) {
    const option = element('option', null, `${product.title} (${rubles(product.price)})`);
    option.value = product.id;
    choice.append(option);
  }
  const custom = element('option', null, 'Индивидуальная сборка');
  custom.value = 'assembly';
  choice.append(custom);
  const requested = productById.get(Number(new URLSearchParams(location.search).get('id')));
  if (requested?.isAvailable) choice.value = requested.id;

  function renderSummary() {
    const lines = cartLines();
    choice.disabled = lines.length > 0;
    choiceField.hidden = choice.disabled;
    recheck(choice);
    summary.replaceChildren();
    if (!lines.length) {
      const product = productById.get(Number(choice.value));
      if (product) renderCartTotals(summary, [{ product, quantity: 1 }], false);
      else summary.append(element('p', null, choice.value === 'assembly' ? 'Стоимость сборки уточняется.' : 'Выберите товар или услугу.'));
      return;
    }
    const list = element('ul', 'checkout-items');
    for (const { product, quantity } of lines) {
      list.append(element('li', null, `${product.title} × ${quantity}`));
    }
    const total = element('div');
    renderCartTotals(total, lines);
    summary.append(list, total);
  }
  const recheck = bindForm(checkout, () => {
    const total = summary.querySelector('.order-summary__total strong')?.textContent;
    checkout.addEventListener('reset', () => queueMicrotask(renderSummary), { once: true });
    if (cartLines().length) clearCart();
    return total
      ? `Учебная заявка подготовлена. Стоимость товаров: ${total}.`
      : 'Учебная заявка подготовлена. Стоимость сборки уточняется отдельно.';
  });
  choice.addEventListener('change', renderSummary);
  document.addEventListener('cartchange', renderSummary);
  renderSummary();
}
