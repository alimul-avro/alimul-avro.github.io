(function(d){var p={};try{p=JSON.parse(localStorage.getItem('avro-ui'))||{}}catch(e){}
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,light=matchMedia('(prefers-color-scheme:light)').matches;
d.classList.add('js');d.dataset.theme=/^(violet|cyber|aurora|sunset|matrix|ocean)$/.test(p.theme)?p.theme:'violet';
var m=p.mode||'dark';d.dataset.mode=m==='auto'?(light?'light':'dark'):m;
d.dataset.motion=p.motion||(calm?'off':'full');d.dataset.size=p.size||'1';
if(p.contrast||(p.contrast===undefined&&matchMedia('(prefers-contrast:more)').matches))d.dataset.contrast='more';
window.UI=p})(document.documentElement);
