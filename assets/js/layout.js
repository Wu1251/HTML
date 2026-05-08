(function(){
  var pathName=window.location.pathname||'';
  var inPages=pathName.indexOf('/pages/')!==-1;
  var current=(function(){
    var file=pathName.substring(pathName.lastIndexOf('/')+1);
    return file||'index.html';
  })();

  function navHref(page){
    var base=inPages?'..':'.';
    return page==='index.html'?(base+'/index.html'):(base+'/pages/'+page);
  }

  function escapeHtml(value){
    return String(value)
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;')
      .replace(/'/g,'&#39;');
  }

  function seriesLink(parts){
    var query=parts.map(function(part){
      return 'path='+encodeURIComponent(part);
    }).join('&');
    return navHref('product-center.html')+'?expand=all'+(query?('&'+query):'');
  }

  function buildProductTree(products){
    var root={children:{}};
    (products||[]).forEach(function(item){
      var raw=String(item.sourcePath||'');
      if(raw.indexOf('产品图片/')!==0)return;
      var segments=raw.replace(/^产品图片\//,'').split('/');
      if(segments.length<2)return;
      segments.pop();
      if(!segments.length)return;
      var node=root;
      segments.forEach(function(seg){
        if(!node.children[seg])node.children[seg]={name:seg,children:{}};
        node=node.children[seg];
      });
    });
    return root;
  }

  function treeNodes(children,path){
    return Object.keys(children).sort().map(function(name){
      var nextPath=(path||[]).concat(name);
      var node=children[name];
      var nested=Object.keys(node.children).length?('<ul class="product-tree-children">'+treeNodes(node.children,nextPath).join('')+'</ul>'):'';
      return '<li class="product-tree-item">'+
        '<a class="product-tree-link" href="'+seriesLink(nextPath)+'">'+escapeHtml(name)+'</a>'+
        nested+
      '</li>';
    });
  }

  function treeHtml(products){
    var tree=buildProductTree(products);
    var items=treeNodes(tree.children,[]).join('');
    if(!items)return '<div class="product-tree-empty">暂无产品列表</div>';
    return '<ul class="product-tree-root">'+items+'</ul>';
  }

  var nav=[
    {k:'index',href:navHref('index.html'),txt:'首页'},
    {k:'product-center',href:navHref('product-center.html')+'?expand=all',txt:'产品中心'},
    {k:'brand-center',href:navHref('brand-center.html'),txt:'公司介绍'},
    {k:'contact',href:navHref('contact.html'),txt:'联系我们'}
  ];

  function activeKey(){
    if(current==='index.html')return 'index';
    if(current.indexOf('product')===0)return 'product-center';
    if(current.indexOf('solution')===0)return 'solutions';
    if(current.indexOf('cases')===0||current.indexOf('case-')===0)return 'cases';
    if(current.indexOf('brand')===0)return 'brand-center';
    if(current.indexOf('news')===0)return 'news-center';
    if(current.indexOf('service')===0)return 'service-support';
    if(current.indexOf('contact')===0)return 'contact';
    return '';
  }

  var headerTarget=document.querySelector('[data-layout-header]');
  var footerTarget=document.querySelector('[data-layout-footer]');
  if(!headerTarget||!footerTarget)return;

  var productsData=(window.__PRODUCT_DATA__&&Array.isArray(window.__PRODUCT_DATA__.products))?window.__PRODUCT_DATA__.products:[];

  var navHtml=nav.map(function(item){
    var cls='nav-item'+(activeKey()===item.k?' is-active':'');
    return '<li class="'+cls+'"><a class="nav-link" href="'+item.href+'">'+item.txt+'</a></li>';
  }).join('');
  
  // 修改说明：移除导航链接的Tailwind类，避免与自定义CSS冲突，确保导航栏位置稳定。

  var mobileHtml=nav.map(function(item){
    return '<a href="'+item.href+'">'+item.txt+'</a>';
  }).join('');

  var footerNav=nav.filter(function(item){
    return item.k==='index'||item.k==='product-center'||item.k==='brand-center'||item.k==='contact';
  }).map(function(item){
    return '<a href="'+item.href+'">'+item.txt+'</a>';
  }).join('');

  headerTarget.innerHTML=''+
  '<header class="site-header">'+
  '  <div class="container header-inner">'+
  '    <a class="logo-slot brand-logo" href="'+navHref('index.html')+'" aria-label="返回首页">'+
  '      <strong class="brand-logo-main">欧宝声</strong>'+
  '      <span class="brand-logo-sub">OPEL</span>'+
  '    </a>'+
  '    <div class="nav-wrap">'+
  '      <nav class="main-nav"><ul>'+navHtml+'</ul></nav>'+
  '      <a class="header-cta" href="tel:18565800075">免费回电</a>'+
  '      <button class="mobile-toggle" data-mobile-toggle aria-label="打开菜单" aria-expanded="false" aria-controls="mobile-panel"><span></span></button>'+
  '    </div>'+
  '  </div>'+
  '</header>'+
  '<div class="mobile-backdrop" data-mobile-backdrop></div>'+
  '<aside class="mobile-panel" id="mobile-panel" data-mobile-panel><nav class="mobile-nav">'+mobileHtml+'</nav></aside>';

  var desktopItems=headerTarget.querySelectorAll('.main-nav .nav-item.has-sub');
  Array.prototype.forEach.call(desktopItems,function(item){
    item.addEventListener('mouseenter',function(){item.classList.add('is-open');});
    item.addEventListener('mouseleave',function(){item.classList.remove('is-open');});
  });

  footerTarget.innerHTML=''+
  '<footer class="footer">'+
  '  <div class="container">'+
  '    <div class="footer-main">'+
  '      <div class="footer-brand">'+
  '        <h3>深圳市星图威科技有限公司</h3>'+
  '        <p>专注专业音响系统、会议扩声与数字音频处理解决方案。</p>'+
  '      </div>'+
  '      <div class="footer-links">'+footerNav+'</div>'+
  '      <div class="footer-contact">'+
  '        <p><strong>服务热线：</strong><a href="tel:18565800075">185-6580-0075</a></p>'+
  '        <p><strong>联系邮箱：</strong><a href="mailto:632951083@qq.com">632951083@qq.com</a></p>'+
  '        <p><strong>公司地址：</strong>深圳市龙岗区坂田街道天安云谷产业园</p>'+
  '      </div>'+
  '    </div>'+
  '    <div class="footer-bottom">'+
  '      <div class="footer-bottom-inner">'+
  '        <span>© 2026 深圳市星图威科技有限公司 版权所有</span>'+
  '        <a href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">粤ICP备00000000号</a>'+
  '      </div>'+
  '    </div>'+
  '  </div>'+
  '</footer>';
})();
