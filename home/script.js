(function(){
var bar=document.querySelector('.taskbar'),tabs=[].slice.call(bar.querySelectorAll('[role=tab]'));
function load(p){var i=p.querySelector('img[data-src]');if(i){i.srcset=i.dataset.srcset;i.src=i.dataset.src;i.removeAttribute('data-src')}}
function show(t,focus){tabs.forEach(function(x){var on=x===t,p=document.getElementById(x.getAttribute('aria-controls'));x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;p.hidden=!on;if(on)load(p)});
if(focus)t.focus({preventScroll:true});bar.scrollTo({left:t.offsetLeft-bar.offsetLeft-bar.clientWidth/2+t.offsetWidth/2})}
bar.addEventListener('click',function(e){var t=e.target.closest('[role=tab]');if(t&&!e.ctrlKey&&!e.metaKey){e.preventDefault();show(t)}});
bar.addEventListener('keydown',function(e){var i=tabs.indexOf(document.activeElement),n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];
if(i>-1&&n!==undefined){e.preventDefault();show(tabs[(n+tabs.length)%tabs.length],true)}else if(e.key===' '&&i>-1){e.preventDefault();show(tabs[i])}});
var win=document.querySelector('.window');function field(){document.body.style.setProperty('--field',win.getBoundingClientRect().top+scrollY+win.offsetHeight*.55+'px')}
field();addEventListener('resize',field);addEventListener('load',field);if(document.fonts)document.fonts.ready.then(field);
if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})});
})();
