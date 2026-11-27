import { categories, productById, products } from './data.js';
import { element, rubles } from './dom.js';

function productImage(product) {
  const picture = element('picture');
  const webp = element('source');
  webp.type = 'image/webp';
  const png = element('source');
  png.type = 'image/png';
  for (const source of [webp, png]) {
    const extension = source.type.split('/')[1];
    source.srcset = [480, 800].map((width) =>
      `images/product-${product.image}-${width}.${extension} ${width}w`).join(', ');
    source.sizes = '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 360px';
  }
  const image = element('img', 'product-card__image');
  image.src = `images/product-${product.image}.svg`;
  image.alt = product.title;
  image.width = 320;
  image.height = 240;
  image.loading = 'lazy';
  picture.append(webp, png, image);
  return picture;
}

function productCard(product, detail = false) {
  const card = element('article', 'product-card');
  const image = element('div', 'product-card__image-box');
  image.append(productImage(product));
  const body = element('div', 'product-card__body');
  const heading = element(detail ? 'h1' : 'h2', 'product-card__title');
  if (detail) {
    heading.textContent = product.title;
  } else {
    const link = element('a', null, product.title);
    link.href = `product.html?id=${product.id}`;
    heading.append(link);
  }
  const footer = element('div', 'product-card__footer');
  const button = element('button', 'button', 'В корзину');
  button.classList.add('button--primary');
  button.type = 'button';
  button.dataset.addProduct = product.id;
  button.disabled = !product.isAvailable;
  button.setAttribute('aria-label', `В корзину: ${product.title}`);
  footer.append(element('strong', 'product-card__price', rubles(product.price)), button);
  body.append(element('span', 'product-card__category', categories[product.category]), heading,
    element('p', 'product-card__description', product.description),
    element('p', 'shop-stock', product.isAvailable ? 'В наличии' : 'Нет в наличии'), footer);
  card.append(image, body);
  return card;
}

const compare = {
  asc: (a, b) => a.price - b.price,
  desc: (a, b) => b.price - a.price,
  name: (a, b) => a.title.localeCompare(b.title, 'ru'),
};

export function initCatalog() {
  const grid = document.querySelector('#catalog-products');
  if (!grid) return;
  const search = document.querySelector('#catalog-search');
  const category = document.querySelector('#catalog-category');
  const sort = document.querySelector('#catalog-sort');
  const stock = document.querySelector('#catalog-stock');
  const count = document.querySelector('#catalog-count');
  const empty = document.querySelector('#catalog-empty');
  const feedback = document.querySelector('#catalog-feedback');
  const filters = document.querySelector('#catalog-filters-form');

  for (const [value, label] of Object.entries(categories)) {
    const option = element('option', null, label);
    option.value = value;
    category.append(option);
  }

  function render() {
    const query = search.value.trim().toLocaleLowerCase('ru');
    const visible = products.filter((product) =>
      product.title.toLocaleLowerCase('ru').includes(query) &&
      (!category.value || product.category === category.value) &&
      (!stock.checked || product.isAvailable));
    if (sort.value) visible.sort(compare[sort.value]);
    grid.replaceChildren();
    grid.append(...visible.map((product) => productCard(product)));
    count.textContent = `Найдено: ${visible.length} из ${products.length}`;
    feedback.textContent = '';
    empty.hidden = visible.length !== 0;
  }

  search.addEventListener('input', render);
  sort.addEventListener('change', render);
  filters.addEventListener('change', render);
  filters.addEventListener('submit', (event) => event.preventDefault());
  document.querySelector('#catalog-reset').addEventListener('click', () => {
    filters.reset();
    search.value = '';
    sort.value = '';
    render();
    search.focus();
  });
  render();
}

export function initProduct() {
  const view = document.querySelector('#product-view');
  if (!view) return;
  const id = new URLSearchParams(location.search).get('id');
  const product = productById.get(Number(id ?? 1));
  if (product?.id === 1) return;

  const flagship = document.querySelector('[data-flagship]');
  flagship.hidden = true;
  flagship.removeAttribute('id');
  const main = view.closest('main');
  main.id = 'main-content';
  main.hidden = false;
  const back = element('a', 'button', 'Вернуться в каталог');
  back.classList.add('button--secondary');
  back.href = 'catalog.html';
  const heading = product ? productCard(product, true) : element('h1', null, 'Товар не найден');
  view.append(back, heading);
  document.title = `${product?.title ?? 'Товар не найден'} | KeyCraft`;
}
