(function(){
var $=function(s,e){return (e||document).querySelector(s)},$$=function(s,e){return [].slice.call((e||document).querySelectorAll(s))};
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* particles that drift, link up, and reach for the pointer */
(function(){
var c=$('#particles'),x=c.getContext('2d'),W,H,dots=[],mouse=null,R,id;
function size(){var w=innerWidth,h=innerHeight;if(W===w&&Math.abs(H-h)<130)return;W=w;H=h;R=Math.min(devicePixelRatio||1,2);c.width=W*R;c.height=H*R;x.setTransform(R,0,0,R,0,0);
var n=Math.round(Math.min(90,Math.max(34,W*H/14000)));dots=[];while(n--)dots.push({x:Math.random()*W,y:Math.random()*H,a:(Math.random()-.5)*.5,b:(Math.random()-.5)*.5,r:Math.random()*2.2+.8,p:Math.random()*6.3,g:Math.random()<.14});draw(0)}
function line(a,b,d,m,s){x.strokeStyle='rgba('+s+','+(1-d/m)*.5+')';x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}
function draw(t){x.clearRect(0,0,W,H);x.lineWidth=1;for(var i=0;i<dots.length;i++){var d=dots[i];if(t){d.x+=d.a;d.y+=d.b;if(d.x<-9)d.x=W+9;if(d.x>W+9)d.x=-9;if(d.y<-9)d.y=H+9;if(d.y>H+9)d.y=-9}
for(var j=i+1;j<dots.length;j++){var e=dots[j],q=Math.hypot(d.x-e.x,d.y-e.y);if(q<130)line(d,e,q,130,'168,85,247')}
if(mouse){var k=Math.hypot(d.x-mouse.x,d.y-mouse.y);if(k<170)line(d,mouse,k,170,'255,215,0')}
x.globalAlpha=.45+.35*Math.sin(t/900+d.p);x.fillStyle=d.g?'#ffd700':'#fff';x.beginPath();x.arc(d.x,d.y,d.r,0,6.3);x.fill();x.globalAlpha=1}}
function loop(t){draw(t);id=requestAnimationFrame(loop)}
size();addEventListener('resize',size);
if(calm)return;id=requestAnimationFrame(loop);
document.addEventListener('visibilitychange',function(){cancelAnimationFrame(id);if(!document.hidden)id=requestAnimationFrame(loop)});
addEventListener('pointermove',function(e){if(e.pointerType==='mouse')mouse={x:e.clientX,y:e.clientY}});document.addEventListener('pointerleave',function(){mouse=null});
})();

/* menu */
var nav=$('.nav'),menu=$('#menu'),burger=$('.burger'),topBtn=$('.top');
function toggle(open){menu.classList.toggle('open',open);burger.setAttribute('aria-expanded',open)}
burger.addEventListener('click',function(){toggle(!menu.classList.contains('open'))});
menu.addEventListener('click',function(e){if(e.target.closest('a'))toggle(false)});
document.addEventListener('click',function(e){if(!nav.contains(e.target))toggle(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){toggle(false);burger.focus()}});
var links=$$('a',menu),parts=links.map(function(a){return $(a.getAttribute('href'))});
function scrolled(){nav.classList.toggle('small',scrollY>50);topBtn.classList.toggle('show',scrollY>500);var n=0;parts.forEach(function(p,i){if(p.getBoundingClientRect().top<innerHeight*.4)n=i});if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)n=parts.length-1;links.forEach(function(a,i){a.classList.toggle('on',i===n);if(i===n)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
addEventListener('scroll',scrolled,{passive:true});scrolled();

/* typed roles */
if(!calm){var roles=['Creative Web Developer','Frontend Designer','Windows & Android App Developer','Windows Tools Developer'],el=$('#role'),r=0,n=roles[0].length,back=true;
function type(){var w=roles[r];n+=back?-1:1;el.textContent=w.slice(0,n)||'\u200b';var wait=back?35:75;if(back&&n<=0){back=false;r=(r+1)%roles.length;wait=300}else if(!back&&n>=w.length){back=true;wait=1900}setTimeout(type,wait)}
setTimeout(type,2200)}

/* photo follows the pointer, as before */
var photo=$('#photo');if(!calm&&matchMedia('(hover:hover)').matches){photo.addEventListener('pointermove',function(e){var b=photo.getBoundingClientRect();photo.style.transform='perspective(900px) rotateY('+((e.clientX-b.left)/b.width-.5)*18+'deg) rotateX('+(.5-(e.clientY-b.top)/b.height)*18+'deg)'});photo.addEventListener('pointerleave',function(){photo.style.transform=''})}

/* appear on scroll */
if(!calm&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);var t=e.target;t.classList.add('seen');t.classList.remove('wait');setTimeout(function(){t.classList.remove('seen')},900)}})},{rootMargin:'0px 0px -8% 0px'});
$$('.title,.photo,.panel,.skill,.project,.timeline>li,.certs>li,.ways>li').forEach(function(e){if(e.getBoundingClientRect().top>innerHeight){e.classList.add('wait');io.observe(e)}})}

/* project filters */
var cards=$$('.project'),buttons=$$('.filters button'),more=$('#more'),FIRST=9,all=false;
function show(f,pop){var n=0;cards.forEach(function(c){var on=f==='all'?(all||n++<FIRST):c.dataset.category===f;c.hidden=!on;if(on&&pop){c.classList.remove('wait','pop');void c.offsetWidth;c.classList.add('pop')}});buttons.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.filter===f)});more.hidden=f!=='all'||all||cards.length<=FIRST}
buttons.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.filter,true)})});
more.addEventListener('click',function(){all=true;show('all');cards.slice(FIRST).forEach(function(c){c.classList.remove('wait');c.classList.add('pop')});$('a',cards[FIRST]).focus({preventScroll:true})});
function hash(){if(location.hash==='#tools')show('tool')}
show('all');hash();addEventListener('hashchange',hash);

/* picture viewer */
var box=$('#viewer');$$('button.shot').forEach(function(b){b.addEventListener('click',function(){var i=$('img',box);i.src=b.dataset.full;i.alt=$('img',b).alt;$('p',box).textContent=b.dataset.caption;box.showModal()})});
box.addEventListener('click',function(e){if(e.target===box||e.target.closest('button'))box.close()});

/* contact form: there is no server, so it fills in an email */
$('#form').addEventListener('submit',function(e){e.preventDefault();var f=e.target.elements;location.href='mailto:avroalimul@gmail.com?subject='+encodeURIComponent('Portfolio message from '+f.name.value)+'&body='+encodeURIComponent(f.message.value+'\n\nFrom: '+f.name.value+' <'+f.email.value+'>');$('#sent').textContent='Your email app should open now. If it does not, write to avroalimul@gmail.com.'});

if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})});
})();
