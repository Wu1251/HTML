(function(){
  var toggle=document.querySelector('[data-mobile-toggle]');
  var panel=document.querySelector('[data-mobile-panel]');
  var backdrop=document.querySelector('[data-mobile-backdrop]');
  if(!toggle||!panel||!backdrop)return;

  var panelId=panel.getAttribute('id') || 'mobile-panel';
  if(!panel.getAttribute('id')){panel.setAttribute('id',panelId);}
  toggle.setAttribute('aria-controls',panelId);
  toggle.setAttribute('aria-expanded','false');

  var originalBodyOverflow=document.body.style.overflow;

  function close(){
    panel.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    toggle.setAttribute('aria-expanded','false');
    document.body.style.overflow=originalBodyOverflow;
  }
  function open(){
    panel.classList.add('is-open');
    backdrop.classList.add('is-open');
    toggle.setAttribute('aria-expanded','true');
    document.body.style.overflow='hidden';
  }
  toggle.addEventListener('click',function(){if(panel.classList.contains('is-open')){close();}else{open();}});
  backdrop.addEventListener('click',close);
  window.addEventListener('resize',function(){
    if(window.innerWidth>=768){close();}
  });

  var triggers=panel.querySelectorAll('[data-mobile-sub-trigger]');
  Array.prototype.forEach.call(triggers,function(trigger){
    trigger.setAttribute('aria-expanded','false');
    trigger.addEventListener('click',function(e){
      var wrap=trigger.parentElement && trigger.parentElement.parentElement;
      var sub=wrap && wrap.querySelector('.mobile-sub');
      if(!sub||!sub.classList.contains('mobile-sub'))return;
      e.preventDefault();
      var expanded=sub.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded',expanded?'true':'false');
    });
  });

  // 修改说明：移除导航点击劫持，保留原生链接跳转，避免锚点与页面跳转异常。

})();
