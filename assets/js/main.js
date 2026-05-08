(function(){
  var header=document.querySelector('.site-header');
  var lastY=window.scrollY||0;
  function resolveMobileHeaderState(prevY,nextY){
    if(nextY>prevY)return 'hide';
    if(nextY<prevY)return 'show';
    return 'keep';
  }
  window.__resolveMobileHeaderState=resolveMobileHeaderState;
  function onScroll(){
    if(!header)return;
    var y=window.scrollY||0;
    var bodyClassList=document.body&&document.body.classList;
    if(y>8){
      header.classList.add('is-scrolled');
      if(bodyClassList){bodyClassList.add('is-header-scrolled');}
    }else{
      header.classList.remove('is-scrolled');
      if(bodyClassList){bodyClassList.remove('is-header-scrolled');}
    }
    if(window.innerWidth<=767){
      var state=resolveMobileHeaderState(lastY,y);
      if(state==='hide'&&y>80){header.classList.add('is-hide-mobile');}
      else if(state==='show'){header.classList.remove('is-hide-mobile');}
    }else{
      header.classList.remove('is-hide-mobile');
    }
    lastY=y;
  }
  function initReveal(){
    var isProductCenterPage=!!(document.body&&document.body.classList&&document.body.classList.contains('pc-page'));
    if(isProductCenterPage){return;}
    var nodes=document.querySelectorAll('section, .card, .news-item, .slot, .placeholder');
    Array.prototype.forEach.call(nodes,function(n){n.classList.add('reveal');});
    if(!('IntersectionObserver' in window)){
      Array.prototype.forEach.call(nodes,function(n){n.classList.add('is-in');});
      return;
    }
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add('is-in');io.unobserve(entry.target);}});
    },{threshold:0.08,rootMargin:'0px 0px -8% 0px'});
    Array.prototype.forEach.call(nodes,function(n){io.observe(n);});
  }
  function initBanner(){
    var root=document.querySelector('[data-home-banner]');
    if(!root)return;
    var slides=root.querySelectorAll('[data-banner-slide]');
    var dots=root.querySelectorAll('[data-banner-dot]');
    if(!slides||!slides.length)return;
    var idx=0;
    function show(nextIdx){
      idx=nextIdx;
      Array.prototype.forEach.call(slides,function(slide,n){slide.classList[n===idx?'add':'remove']('is-active');});
      Array.prototype.forEach.call(dots,function(dot,n){dot.classList[n===idx?'add':'remove']('is-active');});
    }
    function next(){
      show((idx+1)%slides.length);
    }
    Array.prototype.forEach.call(dots,function(dot,n){
      dot.addEventListener('click',function(){show(n);});
    });
    show(0);
    setInterval(next,4800);
  }
  onScroll();
  window.addEventListener('scroll',onScroll,{passive:true});
  initReveal();
  initBanner();
})();
