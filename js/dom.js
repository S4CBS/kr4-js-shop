export function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.classList.add(className);
  if (text !== undefined) node.textContent = text;
  return node;
}

const currency = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 0,
});

export function rubles(amount) {
  return currency.format(amount);
}
