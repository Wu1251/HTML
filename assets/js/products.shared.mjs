export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function productCardHtml(item, levelPrefix = '') {
  const prefix = levelPrefix || '';
  const href = `${prefix}pages/product-detail.html?id=${encodeURIComponent(item.id)}`;
  const src = `${prefix}${item.image}`;
  const title = escapeHtml(item.name || '');
  const category = escapeHtml(item.category || '');
  const series = escapeHtml(item.series || '');

  return [
    `<a class="card card-link product-dynamic-card" data-card-link href="${href}">`,
    `  <img class="placeholder-image-4x3" src="${src}" alt="${title}">`,
    '  <div class="card-body">',
    `    <h3 class="product-dynamic-title">${title}</h3>`,
    `    <p class="product-dynamic-meta">${category} / ${series}</p>`,
    '  </div>',
    '</a>'
  ].join('');
}
