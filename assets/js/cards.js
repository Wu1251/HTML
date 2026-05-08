(function(){
  var links=document.querySelectorAll('[data-card-link]');
  Array.prototype.forEach.call(links,function(card){
    card.addEventListener('keydown',function(e){
      if(e.key==='Enter'){card.click();}
    });
  });
})();
