(function(){
  var THEME='ice';
  var CFG={theme:THEME,defaultShape:'tree',lighting:{photoCount:7},photos:[]};
  var of=window.fetch;
  window.fetch=function(u,o){
    var s=(typeof u==='string')?u:(u&&u.url)||'';
    if(s.indexOf('custom-config.json')>-1){
      return Promise.resolve(new Response(JSON.stringify(CFG),{status:200,headers:{'Content-Type':'application/json'}}));
    }
    return of.apply(this,arguments);
  };

  function injectUpload(){
    var drawer=document.getElementById('settings-drawer');
    var input=document.getElementById('photos');
    if(!drawer||!input) return;
    if(drawer.querySelector('.upload-in-drawer')) return;
    var lab=document.createElement('label');
    lab.className='upload-in-drawer';
    lab.setAttribute('for','photos');
    lab.textContent='＋ 放入我的照片';
    drawer.insertBefore(lab, drawer.firstChild);
  }
  function ensureHint(){
    if(document.querySelector('.xmas-hint')) return;
    var src=document.getElementById('creator-credit');
    var txt=src&&src.textContent.trim()?src.textContent.trim():'抖音汽修二班瞳说 · 免费分享，禁止倒卖';
    var d=document.createElement('div'); d.className='xmas-hint'; d.textContent='!';
    d.setAttribute('role','img'); d.setAttribute('aria-label',txt);
    var t=document.createElement('div'); t.className='xmas-hint-tip'; t.textContent=txt;
    d.addEventListener('click',function(e){e.stopPropagation(); t.classList.toggle('on');});
    document.addEventListener('click',function(){t.classList.remove('on');});
    document.body.appendChild(d); document.body.appendChild(t);
  }
  var lastN=0;
  function showAllPhotos(){
    var st=document.getElementById('photo-status');
    var s=document.getElementById('fx-photo-count');
    if(!st||!s) return;
    var m=st.textContent.match(/已导入\s*(\d+)\s*张/);
    if(!m) return;
    var n=parseInt(m[1],10);
    if(!n||n===lastN) return;
    lastN=n;
    s.max=String(Math.max(200,n));
    s.value=String(n);
    s.dispatchEvent(new Event('input',{bubbles:true}));
    s.dispatchEvent(new Event('change',{bubbles:true}));
  }
  var tries=0;
  var t=setInterval(function(){
    injectUpload(); ensureHint(); showAllPhotos();
    if(++tries>1500) clearInterval(t);
  },400);
  document.addEventListener('DOMContentLoaded',function(){injectUpload();ensureHint();});
})();
