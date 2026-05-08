(function () {
  function levelPrefix() {
    var path = window.location.pathname || '';
    return path.indexOf('/pages/') !== -1 ? '../' : '';
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function productMetaText(item) {
    var category = escapeHtml(item.category || '');
    return category || '产品分类';
  }

  function encodePath(path) {
    return String(path || '').split('/').map(function (part) {
      return encodeURIComponent(part);
    }).join('/');
  }

  function seriesPathQuery(item) {
    if (!item) return '';
    var rawPath = item.sourcePath || item.image || '';
    if (!rawPath) return '';
    var parts = String(rawPath).replace(/^产品图片\//, '').split('/');
    parts.pop();
    return parts.map(function (part) {
      return 'path=' + encodeURIComponent(part);
    }).join('&');
  }

  function productCardHtml(item, prefix, imageClass) {
    var query = seriesPathQuery(item);
    var fallback = 'pages/product-center.html?expand=all' + (query ? '&' + query : '');
    var href = item.href ? (prefix + item.href) : (prefix + fallback);
    var src = prefix + encodePath(item.image);
    var title = escapeHtml(item.name || '未命名产品');
    var imgClass = imageClass || 'placeholder-image-4x3';

    return '' +
      '<a class="card card-link product-dynamic-card is-in" data-card-link href="' + href + '">' +
      '  <div class="product-image-shell">' +
      '    <img class="' + imgClass + '" src="' + src + '" alt="' + title + '">' +
      '  </div>' +
      '  <div class="card-body">' +
      '    <h3 class="product-dynamic-title">' + title + '</h3>' +
      '    <p class="product-dynamic-meta">' + productMetaText(item) + '</p>' +
      '  </div>' +
      '  <span class="product-card-cta">查看详情</span>' +
      '</a>';
  }

  var HOME_SERIES_PRODUCTS = [
    { id: 'home-la', name: '欧宝声LA线阵', image: '产品图片/线阵音箱/LA系列/LA-208.png', category: '产品中心', series: 'LA系列' },
    { id: 'home-ac', name: '欧宝声AC线性音柱', image: '产品图片/音柱/AC有源超低音/AC-12SUB.png', category: '产品中心', series: 'AC系列' },
    { id: 'home-bt', name: '欧宝声BT系列音箱', image: '产品图片/全频音箱/BT系列/BT-8-15.png', category: '产品中心', series: 'BT系列' },
    { id: 'home-en', name: '欧宝声EN系列音箱', image: '产品图片/全频音箱/EN系列/EN-8-10-12-15.png', category: '产品中心', series: 'EN系列' },
    { id: 'home-nlp', name: '欧宝声NLP数字音频处理器', image: '产品图片/音频处理器/数字音频处理器NLP-D系列/NLP-D88S不带网络.png', category: '产品中心', series: 'NLP系列' },
    { id: 'home-cs', name: '欧宝声CS线性吸顶音箱', image: '产品图片/吸顶音箱/CS系列/吸顶音箱.png', category: '产品中心', series: 'CS系列' },
    { id: 'home-m', name: '欧宝声M系列调音台', image: '产品图片/调音台/模拟调音台-M系列/M216USBlogo.png', category: '产品中心', series: 'M系列' },
    { id: 'home-power', name: '欧宝声数字功率放大器', image: '产品图片/功放/模拟功放TA-超低音系列/TA-2400-21200.png', category: '产品中心', series: '功放系列' }
  ];

  function renderHome(products, prefix) {
    var mainRoot = document.querySelector('[data-home-product-main]');
    var sideRoot = document.querySelector('[data-home-product-list]');
    if (!mainRoot && !sideRoot) return;

    var featured = HOME_SERIES_PRODUCTS;
    var cardsHtml = featured.map(function (item) {
      return productCardHtml(item, prefix, 'placeholder-image-4x3');
    }).join('');

    if (mainRoot) {
      mainRoot.innerHTML = '<div class="home-horizontal-products">' + cardsHtml + '</div>';
    }
    if (sideRoot) {
      sideRoot.innerHTML = '';
    }
  }

  function itemPathParts(item) {
    var rawPath = (item && (item.sourcePath || item.image)) || '';
    if (!rawPath) return [];
    var parts = String(rawPath).replace(/^产品图片\//, '').split('/');
    parts.pop();
    return parts.filter(function (part) { return part; });
  }

  function pathsFromUrl() {
    var params = new URLSearchParams(window.location.search || '');
    return params.getAll('path').filter(function (part) { return part; });
  }

  function categoryFromUrl() {
    var params = new URLSearchParams(window.location.search || '');
    return params.get('category') || '';
  }

  function matchesPath(item, pathParts) {
    if (!pathParts.length) return true;
    var parts = itemPathParts(item);
    if (parts.length < pathParts.length) return false;
    for (var i = 0; i < pathParts.length; i++) {
      if (parts[i] !== pathParts[i]) return false;
    }
    return true;
  }

  function buildTree(products) {
    var root = { children: {} };
    (products || []).forEach(function (item) {
      var parts = itemPathParts(item);
      if (!parts.length) return;
      var node = root;
      parts.forEach(function (part) {
        if (!node.children[part]) node.children[part] = { name: part, children: {} };
        node = node.children[part];
      });
    });
    return root;
  }

  function treeLink(prefix, parts) {
    var query = parts.map(function (part) {
      return 'path=' + encodeURIComponent(part);
    }).join('&');
    return prefix + 'pages/product-center.html?expand=all' + (query ? '&' + query : '');
  }

  function treeNodesHtml(children, prefix, selectedPath, parentPath) {
    return Object.keys(children).sort().map(function (name) {
      var nextPath = (parentPath || []).concat(name);
      var isActive = selectedPath.length && nextPath.length === selectedPath.length && nextPath.every(function (part, idx) { return part === selectedPath[idx]; });
      var nested = Object.keys(children[name].children).length
        ? '<ul class="product-tree-children">' + treeNodesHtml(children[name].children, prefix, selectedPath, nextPath).join('') + '</ul>'
        : '';
      return '<li class="product-tree-item">' +
        '<a class="product-tree-link' + (isActive ? ' is-active' : '') + '" href="' + treeLink(prefix, nextPath) + '">' + escapeHtml(name) + '</a>' +
        nested +
      '</li>';
    });
  }

  function renderCenterTree(products, prefix) {
    var treeRoot = document.querySelector('[data-product-center-tree]');
    if (!treeRoot) return;
    var selectedPath = pathsFromUrl();
    var tree = buildTree(products);
    var items = treeNodesHtml(tree.children, prefix, selectedPath, []).join('');
    treeRoot.innerHTML = '<div class="pc-tree-head"><h2 class="pc-tree-title">产品分类</h2><button type="button" class="pc-tree-toggle" data-tree-toggle>折叠</button></div>' + (items ? '<ul class="product-tree-root">' + items + '</ul>' : '<div class="product-tree-empty">暂无产品列表</div>');
    var toggle = treeRoot.querySelector('[data-tree-toggle]');
    var list = treeRoot.querySelector('.product-tree-root');
    if (toggle && list) {
      toggle.addEventListener('click', function () {
        var collapsed = list.classList.toggle('is-collapsed');
        toggle.textContent = collapsed ? '展开' : '折叠';
      });
    }
  }

  function renderCenterFilter(products, prefix) {
    var root = document.querySelector('[data-product-center-filter]');
    if (!root) return;
    var selected = categoryFromUrl();
    var groups = {};
    products.forEach(function (item) {
      var key = item.category || '未分类';
      groups[key] = true;
    });
    var chips = Object.keys(groups).sort(function (a, b) { return a.localeCompare(b, 'zh-Hans-CN'); });
    var allHref = prefix + 'pages/product-center.html?expand=all';
    var html = '<a class="pc-filter-chip' + (!selected ? ' is-active' : '') + '" href="' + allHref + '">全部</a>';
    html += chips.map(function (name) {
      var href = prefix + 'pages/product-center.html?expand=all&category=' + encodeURIComponent(name);
      return '<a class="pc-filter-chip' + (selected === name ? ' is-active' : '') + '" href="' + href + '">' + escapeHtml(name) + '</a>';
    }).join('');
    root.innerHTML = html;
  }

  function renderCenter(products, prefix) {
    var root = document.querySelector('[data-product-center-list]');
    if (!root) return;
    var selectedPath = pathsFromUrl();
    var selectedCategory = categoryFromUrl();
    var filtered = products.filter(function (item) {
      var pathOk = selectedPath.length ? matchesPath(item, selectedPath) : true;
      var categoryOk = selectedCategory ? String(item.category || '') === selectedCategory : true;
      return pathOk && categoryOk;
    });
    root.setAttribute('data-products-count', String(filtered.length));
    if (!filtered.length) {
      root.innerHTML = '<div class="card" style="grid-column:1/-1;padding:18px;">当前分类暂无产品，请切换其他分类。</div>';
      return;
    }
    root.innerHTML = filtered.map(function (item) {
      return productCardHtml(item, prefix, 'placeholder-image-4x3');
    }).join('');
  }

  function renderDetail(products, prefix) {
    var root = document.querySelector('[data-product-detail-root]');
    if (!root) return;

    var params = new URLSearchParams(window.location.search);
    var id = params.get('id') || '';
    var item = products.find(function (p) {
      return String(p.id) === id;
    });

    if (!item) {
      root.innerHTML = '<div class="card" style="padding:20px;">产品不存在或已下线。<a href="' + prefix + 'pages/product-center.html">返回产品中心</a></div>';
      return;
    }

    root.innerHTML = '' +
      '<article class="card product-detail-dynamic">' +
      '  <img class="placeholder-image-4x3" src="' + (prefix + encodePath(item.image)) + '" alt="' + escapeHtml(item.name || '未命名产品') + '">' +
      '  <div class="card-body">' +
      '    <h1>' + escapeHtml(item.name || '未命名产品') + '</h1>' +
      '    <p>' + productMetaText(item) + '</p>' +
      '    <p>来源：' + escapeHtml(item.sourcePath || '') + '</p>' +
      '  </div>' +
      '</article>';
  }

  function init() {
    var prefix = levelPrefix();
    var inline = window.__PRODUCT_DATA__;
    if (inline && Array.isArray(inline.products)) {
      renderHome(inline.products, prefix);
      renderCenterFilter(inline.products, prefix);
      renderCenterTree(inline.products, prefix);
      renderCenter(inline.products, prefix);
      renderDetail(inline.products, prefix);
      return;
    }

    var dataUrl = prefix + 'data/products.generated.json';
    fetch(dataUrl)
      .then(function (res) {
        return res.json();
      })
      .then(function (data) {
        var products = Array.isArray(data && data.products) ? data.products : [];
        renderHome(products, prefix);
        renderCenterFilter(products, prefix);
        renderCenterTree(products, prefix);
        renderCenter(products, prefix);
        renderDetail(products, prefix);
      })
      .catch(function () {
        renderHome([], prefix);
        renderCenterFilter([], prefix);
        renderCenterTree([], prefix);
        renderCenter([], prefix);
        renderDetail([], prefix);
      });
  }

  window.productCardHtml = productCardHtml;
  init();
})();
