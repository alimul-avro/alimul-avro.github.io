(function(d){var p={};try{p=JSON.parse(localStorage.getItem('avro-ui'))||{}}catch(e){}
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,light=matchMedia('(prefers-color-scheme:light)').matches;
/* every visit or reload gets a random theme, never the same twice in a row; it stays while moving between pages */
var T=window.THEMES=['violet','cyber','aurora','sunset','matrix','ocean','sakura','galaxy','snow','firefly','lantern','monsoon'],s,n=(performance.getEntriesByType('navigation')[0]||{}).type;
try{s=sessionStorage.getItem('avro-theme')}catch(e){}s=s||p.theme;
if(T.indexOf(s)<0||n==='reload'||(n!=='back_forward'&&document.referrer.indexOf(location.origin+'/')!==0)){var o=T.filter(function(t){return t!==p.theme});s=o[Math.floor(Math.random()*o.length)]}
p.theme=s;try{sessionStorage.setItem('avro-theme',s);localStorage.setItem('avro-ui',JSON.stringify(p))}catch(e){}
d.classList.add('js');d.dataset.theme=s;
var m=p.mode||'dark';d.dataset.mode=m==='auto'?(light?'light':'dark'):m;
d.dataset.motion=p.motion||(calm?'off':'full');d.dataset.size=p.size||'1';
if(p.contrast||(p.contrast===undefined&&matchMedia('(prefers-contrast:more)').matches))d.dataset.contrast='more';
window.UI=p})(document.documentElement);
