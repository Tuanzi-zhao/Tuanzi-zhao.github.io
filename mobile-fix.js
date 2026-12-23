(function(){
  function inject(){
    var drawer=document.getElementById('settings-drawer');
    var input=document.getElementById('photos');
    if(!drawer||!input) return false;
    if(drawer.querySelector('.upload-in-drawer')) return true;
    var lab=document.createElement('label');
    lab.className='upload-in-drawer';
    lab.setAttribute('for','photos');
    lab.textContent='＋ 放入我的照片';
    drawer.insertBefore(lab, drawer.firstChild);
    return true;
  }
  var tries=0;
  var t=setInterval(function(){ if(inject()||++tries>40) clearInterval(t); },250);
  document.addEventListener('DOMContentLoaded',inject);
})();
