(function(){
  var params=new URLSearchParams(window.location.search);
  var productId=params.get('id')||'';
  if(productId){document.body.setAttribute('data-product-id',productId);}

  var tabs=document.querySelectorAll('[data-detail-tab]');
  if(!tabs.length)return;
  Array.prototype.forEach.call(tabs,function(tab){
    tab.addEventListener('click',function(){
      Array.prototype.forEach.call(tabs,function(t){t.classList.remove('is-active');});
      tab.classList.add('is-active');
    });
  });
})();
