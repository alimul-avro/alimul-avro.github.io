(function(){
var $=function(s,e){return (e||document).querySelector(s)},$$=function(s,e){return [].slice.call((e||document).querySelectorAll(s))};
var root=document.documentElement,UI=window.UI||{},home=!!$('#home');
function still(){return root.dataset.motion==='off'}
function keep(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
var toastBox=$('.toast'),toastTimer;
function toast(s){toastBox.textContent=say(s);toastBox.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(function(){toastBox.classList.remove('show')},2600)}
function copy(text,done){function ok(){toast(done)}if(navigator.clipboard)navigator.clipboard.writeText(text).then(ok,function(){toast(text)});else toast(text)}

/* ---------- language: swaps text it knows, and can put it back ---------- */
var words=null;
function say(s){return root.lang==='bn'&&words&&words[s]||s}
function swap(){var walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;while(n=walk.nextNode()){if(/^(SCRIPT|STYLE|PRE|CODE)$/.test(n.parentNode.nodeName)||n.parentNode.closest('[data-keep]'))continue;var en=n.en||n.nodeValue,k=en.trim();if(!k)continue;var to=words&&words[k];if(root.lang==='bn'&&to){n.en=en;n.nodeValue=en.replace(k,to)}else if(n.en){n.nodeValue=n.en;n.en=null}}
$$('[data-bn]').forEach(function(e){var p=e.dataset.bn.split('|'),s=$('span',e);if(!e.en)e.en=[e.firstChild.nodeValue,s.textContent];var u=root.lang==='bn'?[p[0]+' ',p[1]]:e.en;e.firstChild.nodeValue=u[0];s.textContent=u[1];e.setAttribute('aria-label',(u[0]+u[1]).trim())});
$$('[placeholder]').forEach(function(e){e.enp=e.enp||e.placeholder;e.placeholder=say(e.enp)})}
function language(l){root.lang=l;if(l==='bn'&&!words)return fetch('/home/bn.json').then(function(r){return r.json()}).then(function(w){words=w;swap()}).catch(function(){root.lang='en';toast('Bangla could not load. Check your connection.')});swap()}

/* ---------- settings: mode, theme, animation, text size, contrast ---------- */
var MODES=['dark','light','auto'],THEMES=window.THEMES,os=matchMedia('(prefers-color-scheme:light)');
function paint(){var m=UI.mode||'dark';root.dataset.mode=m==='auto'?(os.matches?'light':'dark'):m;root.dataset.theme=UI.theme||'violet';root.dataset.size=UI.size||'1';if(UI.contrast)root.dataset.contrast='more';else if(UI.contrast===false)delete root.dataset.contrast;
$('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue('--bar1').trim();
$$('[data-set]').forEach(function(b){var k=b.dataset.set.split(':'),now={mode:m,theme:root.dataset.theme,motion:root.dataset.motion,size:root.dataset.size,lang:root.lang}[k[0]];b.setAttribute('aria-pressed',now===k[1])});$('#contrast').checked=root.dataset.contrast==='more';if(window.Scene)Scene.start()}
function set(k,v,from){UI[k]=v;keep('avro-ui',UI);if(k==='theme')try{sessionStorage.setItem('avro-theme',v)}catch(e){}if(k==='motion')root.dataset.motion=v;if(k==='lang'){var p=language(v);if(p)p.then(paint);paint();return}
if((k==='mode'||k==='theme')&&document.startViewTransition&&!still()){var b=from&&from.getBoundingClientRect(),X=b?b.left+b.width/2:innerWidth/2,Y=b?b.top+b.height/2:0,r=Math.hypot(Math.max(X,innerWidth-X),Math.max(Y,innerHeight-Y));
document.startViewTransition(paint).ready.then(function(){root.animate({clipPath:['circle(0 at '+X+'px '+Y+'px)','circle('+r+'px at '+X+'px '+Y+'px)']},{duration:650,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'})}).catch(function(){})}else paint()}
function flip(from){set('mode',root.dataset.mode==='dark'?'light':'dark',from)}
function nextTheme(from){var t=THEMES[(THEMES.indexOf(root.dataset.theme)+1)%THEMES.length];set('theme',t,from);toast(say('Theme')+': '+$('[data-set="theme:'+t+'"]').textContent.trim())}
document.addEventListener('click',function(e){var b=e.target.closest('[data-set]');if(b){var k=b.dataset.set.split(':');set(k[0],k[1],b)}});
$('#contrast').addEventListener('change',function(e){set('contrast',e.target.checked)});
$('#reset').addEventListener('click',function(){UI={theme:root.dataset.theme};keep('avro-ui',UI);root.dataset.motion=matchMedia('(prefers-reduced-motion:reduce)').matches?'off':'full';delete root.dataset.contrast;language('en');paint();toast('Settings are back to normal.')});
os.addEventListener('change',function(){if(UI.mode==='auto')paint()});

/* ---------- windows ---------- */
$$('dialog').forEach(function(d){d.addEventListener('click',function(e){if(e.target===d||e.target.closest('.x'))d.close()})});
function open(id){var o=$('dialog[open]');if(o)o.close();$(id).showModal()}
$('#b-settings').addEventListener('click',function(){open('#settings')});$('#b-mode').addEventListener('click',function(e){flip(e.currentTarget)});

/* ---------- menu, reading bar, section dots ---------- */
var nav=$('.nav'),menu=$('#menu'),burger=$('.burger'),topBtn=$('.top');
function toggle(o){menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)}
burger.addEventListener('click',function(){toggle(!menu.classList.contains('open'))});
document.addEventListener('click',function(e){if(!nav.contains(e.target)||e.target.closest('#menu a'))toggle(false)});
/* links to parts of this page scroll there without a reload */
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="/#"]');if(!a||!home||e.ctrlKey||e.metaKey)return;var t=$(a.getAttribute('href').slice(1));if(!t)return;e.preventDefault();t.scrollIntoView({behavior:still()?'auto':'smooth'});history.replaceState(null,'',location.pathname+location.search+a.getAttribute('href').slice(1));if(a.getAttribute('href')==='/#tools'&&window.filterTools)filterTools()});
var links=$$('a',menu),parts=links.map(function(a){return $(a.getAttribute('href').replace(/^\//,''))}),dots=$$('.rail a'),busy=false;
function scrolled(){busy=false;var tall=document.documentElement.scrollHeight-innerHeight;nav.classList.toggle('small',scrollY>50);topBtn.classList.toggle('show',scrollY>500);root.style.setProperty('--read',tall>0?scrollY/tall:0);
if(home){var n=0;parts.forEach(function(p,i){if(p&&p.getBoundingClientRect().top<innerHeight*.4)n=i});if(scrollY>=tall-4)n=parts.length-1;[links,dots].forEach(function(l){l.forEach(function(a,i){a.classList.toggle('on',i===n);if(i===n)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})});}}
addEventListener('scroll',function(){if(!busy){busy=true;requestAnimationFrame(scrolled)}},{passive:true});scrolled();

/* ---------- small effects ---------- */
document.addEventListener('pointerdown',function(e){var b=e.target.closest('.btn');if(!b||still())return;var r=b.getBoundingClientRect(),s=document.createElement('span');s.className='ripple';s.style.cssText='width:'+r.width+'px;height:'+r.width+'px;left:'+(e.clientX-r.left-r.width/2)+'px;top:'+(e.clientY-r.top-r.width/2)+'px';b.appendChild(s);setTimeout(function(){s.remove()},650)});
if(matchMedia('(hover:hover)').matches){document.addEventListener('pointermove',function(e){if(root.dataset.motion!=='full')return;var t=e.target.closest&&e.target.closest('.tilt');if(t){var b=t.getBoundingClientRect(),X=(e.clientX-b.left)/b.width,Y=(e.clientY-b.top)/b.height;t.style.setProperty('--mx',X*100+'%');t.style.setProperty('--my',Y*100+'%');t.style.setProperty('--ry',(X-.5)*7+'deg');t.style.setProperty('--rx',(.5-Y)*5+'deg')}},{passive:true});
document.addEventListener('pointerout',function(e){var t=e.target.closest&&e.target.closest('.tilt');if(t&&!t.contains(e.relatedTarget)){t.style.setProperty('--rx','0deg');t.style.setProperty('--ry','0deg')}})}
$$('.shot img').forEach(function(i){function ok(){i.classList.add('ok')}if(i.complete&&i.naturalWidth)ok();else{i.addEventListener('load',ok);i.addEventListener('error',ok)}});
function decode(h){if(root.lang!=='en'||root.dataset.motion!=='full')return;h.setAttribute('aria-label',h.textContent);var t=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),n,all=[];while(n=t.nextNode())if(n.nodeValue.trim())all.push([n,n.nodeValue]);var f=0,z='ABCDEFGHKMNPRSTUVXYZ01234789#%&',go=setInterval(function(){f++;var done=true;all.forEach(function(p){p[0].nodeValue=p[1].replace(/\S/g,function(ch,i){if(i<f/1.6)return ch;done=false;return z[Math.random()*z.length|0]})});if(done||f>60||root.lang!=='en'){clearInterval(go);all.forEach(function(p){if(!p[0].en)p[0].nodeValue=p[1]})}},34)}
function count(b){var m=b.textContent.match(/^(\d+)$/);if(!m||still())return;var to=+m[1],t0=performance.now();(function go(t){var k=Math.min(1,(t-t0)/1100);b.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(go)})(t0)}
if(!still()&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);var t=e.target;t.classList.add('seen');t.classList.remove('wait');setTimeout(function(){t.classList.remove('seen')},900);var h=$('h2',t);if(t.matches('.title')&&h)decode(h);$$('b[data-n]',t).forEach(count);if(t.matches('.skill')&&$('.fill',t)){}})},{rootMargin:'0px 0px -8% 0px'});
$$('.title,.photo,.panel,.skill,.project,.certs>li,.ways>li,.hud,.facts,.feats>li,.flow,.install>li').forEach(function(e){if(e.getBoundingClientRect().top>innerHeight){e.classList.add('wait');io.observe(e)}else $$('b[data-n]',e).forEach(count)})}
var clock=$('#clock');if(clock){var tf=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dhaka',hour:'2-digit',minute:'2-digit',second:'2-digit'}),tick=function(){clock.textContent=tf.format(new Date())};tick();setInterval(tick,1000)}

/* ---------- home page ---------- */
if(home){
var roles=['Creative Web Developer','Frontend Designer','Windows & Android App Developer','Windows Tools Developer'],el=$('#role'),r=0,n=roles[0].length,back=true;
(function type(){if(still()){el.textContent=say(roles[0]);return setTimeout(type,1500)}var w=Array.from(say(roles[r]));n=Math.min(n,w.length)+(back?-1:1);el.textContent=w.slice(0,Math.max(n,0)).join('')||'\u200b';var wait=back?32:72;if(back&&n<=0){back=false;r=(r+1)%roles.length;wait=300}else if(!back&&n>=w.length){back=true;wait=1900}setTimeout(type,wait)})();
el.textContent=roles[0];n=roles[0].length;
var photo=$('#photo');photo.addEventListener('pointermove',function(e){if(root.dataset.motion!=='full'||e.pointerType!=='mouse')return;var b=photo.getBoundingClientRect();photo.style.transform='perspective(900px) rotateY('+((e.clientX-b.left)/b.width-.5)*18+'deg) rotateX('+(.5-(e.clientY-b.top)/b.height)*18+'deg)'});photo.addEventListener('pointerleave',function(){photo.style.transform=''});

/* find, sort and filter projects; the address remembers the view */
var list=$('.projects'),cards=$$('.project'),more=$('#more'),FIRST=9,all=false,F={type:'all',q:'',tag:'',sort:'featured',view:'grid'},Q=$('#q'),sort=$('#sort'),info=$('.count'),none=$('.none');
cards.forEach(function(c,i){c.pos=i;c.text=c.textContent.toLowerCase()});
var u=new URLSearchParams(location.search);['type','q','tag','sort','view'].forEach(function(k){if(u.get(k))F[k]=u.get(k)});if(location.hash==='#tools')F.type='tool';if(!$('[data-filter="'+F.type+'"]'))F.type='all';
function show(pop){var words_=F.q.toLowerCase().split(/\s+/).filter(Boolean),plain=F.type==='all'&&!F.q&&!F.tag,found=0;
var order=cards.slice().sort(F.sort==='name'?function(a,b){return $('h3',a).textContent.localeCompare($('h3',b).textContent)}:F.sort==='new'?function(a,b){return (b.dataset.updated||'').localeCompare(a.dataset.updated||'')||a.pos-b.pos}:function(a,b){return a.pos-b.pos});
order.forEach(function(c){var on=(F.type==='all'||c.dataset.category===F.type)&&words_.every(function(w){return c.text.indexOf(w)>-1})&&(!F.tag||$$('.tags button',c).some(function(t){return (t.dataset.tag)===F.tag}));if(on)found++;var see=on&&(!plain||all||found<=FIRST);c.hidden=!see;list.appendChild(c);if(see&&pop){c.classList.remove('wait','pop');if(!still()){void c.offsetWidth;c.classList.add('pop')}}});
$$('.filters button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.filter===F.type)});$$('.tags button').forEach(function(b){b.classList.toggle('on',b.dataset.tag===F.tag)});list.classList.toggle('list',F.view==='list');$$('.view button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.view===F.view)});Q.value=F.q;sort.value=F.sort;
more.hidden=!plain||all||cards.length<=FIRST;none.hidden=found>0;
info.textContent='';if(!plain){info.append(found+' '+say(found===1?'project':'projects')+(F.tag?' · '+F.tag:'')+' ');var x=document.createElement('button');x.type='button';x.textContent=say('Clear');x.onclick=clear;info.append(x)}
if(pop){var s=new URLSearchParams();if(F.type!=='all')s.set('type',F.type);['q','tag'].forEach(function(k){if(F[k])s.set(k,F[k])});if(F.sort!=='featured')s.set('sort',F.sort);if(F.view!=='grid')s.set('view',F.view);s=s.toString();history.replaceState(null,'',location.pathname+(s?'?'+s+'#projects':''))}}
function clear(){F.type='all';F.q=F.tag='';show(true);Q.focus()}
$$('.filters button').forEach(function(b){b.addEventListener('click',function(){F.type=b.dataset.filter;show(true)})});
$$('.view button').forEach(function(b){b.addEventListener('click',function(){F.view=b.dataset.view;show(true)})});
Q.addEventListener('input',function(){F.q=Q.value.trim();var v=Q.value;show(true);Q.value=v});sort.addEventListener('change',function(){F.sort=sort.value;show(true)});
list.addEventListener('click',function(e){var t=e.target.closest('.tags button');if(t){F.tag=F.tag===t.dataset.tag?'':t.dataset.tag;F.type='all';show(true);info.scrollIntoView({block:'center',behavior:still()?'auto':'smooth'})}});
$('.none button').addEventListener('click',clear);
more.addEventListener('click',function(){all=true;show(true);cards[FIRST].querySelector('.btn').focus({preventScroll:true})});
window.filterTools=function(){F.type='tool';show(true)};show(false);if(u.toString()&&location.hash)addEventListener('load',function(){$('#projects').scrollIntoView()});

/* message form */
var form=$('#form'),el_=form.elements,D='avro-draft',topic='';
var old=read(D);if(old)['name','email','message'].forEach(function(k){el_[k].value=old[k]||''});
function typed(){$('#left').textContent=el_.message.value.length+' / '+el_.message.maxLength;keep(D,{name:el_.name.value,email:el_.email.value,message:el_.message.value})}typed();form.addEventListener('input',typed);
$$('.topics button').forEach(function(b){b.addEventListener('click',function(){topic=topic===b.dataset.topic?'':b.dataset.topic;$$('.topics button').forEach(function(o){o.setAttribute('aria-pressed',o.dataset.topic===topic)})})});
/* SEND is the web address of mail/Code.gs, which emails the message to me. While it is empty, the visitor's email app opens instead. */
var SEND='';
/* the address is put together only when a message is sent, so address collectors do not find it on the page */
function box(){return ['lumilaorva','moc.liamg'].map(function(x){return x.split('').reverse().join('')}).join('@')}
function told(t,bad){var o=$('#sent');o.textContent=say(t);o.classList.toggle('bad',!!bad)}
form.addEventListener('submit',function(e){e.preventDefault();var way=e.submitter?e.submitter.value:'',go=$('button[value=send]',form),n=el_.name.value.trim(),m=el_.email.value.trim(),s=(topic||'Portfolio message')+' from '+n,b=el_.message.value.trim()+'\n\nFrom: '+n+' <'+m+'>';
if(way==='gmail'){window.open('https://mail.google.com/mail/?view=cm&to='+box()+'&su='+encodeURIComponent(s)+'&body='+encodeURIComponent(b),'_blank','noopener');return told('Press send in the window that opened. Your draft stays saved here.')}
if(go.disabled)return;if(!n||!el_.message.value.trim())return told('Please write your name and a message.',1);
if(!SEND){location.href='mail'+'to:'+box()+'?subject='+encodeURIComponent(s)+'&body='+encodeURIComponent(b);return told('Your email should open now, ready to send. Your draft stays saved here.')}
go.disabled=true;told('Sending...');var stop=new AbortController(),late=setTimeout(function(){stop.abort()},25000);
fetch(SEND,{method:'POST',signal:stop.signal,body:JSON.stringify({name:n,email:m,topic:topic,message:el_.message.value.trim(),trap:el_.trap.value})}).then(function(r){return r.json()}).then(function(r){if(String(r.success)!=='true')throw new Error(r.message);
form.reset();typed();try{localStorage.removeItem(D)}catch(x){}topic='';$$('.topics button').forEach(function(o){o.setAttribute('aria-pressed',false)});told('Message sent. Thank you! I will reply by email.')}).catch(function(){told('The message was not sent. Please use Gmail instead. Your text is still here.',1)}).then(function(){clearTimeout(late);go.disabled=false})});
$('#wipe').addEventListener('click',function(){form.reset();typed();try{localStorage.removeItem(D)}catch(e){}toast('Draft cleared.')});
}
document.addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(b)copy(b.dataset.copy,'Copied')});

/* ---------- picture viewer ---------- */
var box=$('#viewer');$$('button.shot').forEach(function(b){b.addEventListener('click',function(){var i=$('img',box);i.src=b.dataset.full;i.alt=$('img',b).alt;$('p',box).textContent=b.dataset.caption;open('#viewer')})});

/* ---------- guided tour on project pages ---------- */
var tour=$('.tour'),retell;
function wordOf(e){var n=e&&e.firstChild;return n?n.en||e.textContent:''}
if(tour){var stage=$('.stage',tour),img=$('.stage img',tour),pre=$('.stage pre',tour),steps=$$('.steps button',tour),kind=$('.stage .kind',tour),at=0,timer,live=$('#step');
function go(i,by){at=(i+steps.length)%steps.length;var s=steps[at],d=s.dataset;steps.forEach(function(b,j){if(j===at)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
if(d.code){pre.hidden=false;pre.textContent=d.code;img.hidden=true}else{pre.hidden=true;img.hidden=false;var src=d.image;if(img.getAttribute('src')!==src){img.style.opacity=.15;img.src=src;img.onload=function(){img.style.opacity=1}}img.alt=$('b',s).textContent;img.style.transformOrigin=d.x+'% '+d.y+'%';img.style.transform='scale('+d.z+')';var nx=steps[(at+1)%steps.length].dataset.image;if(nx)new Image().src=nx}
if(by){live.textContent=(at+1)+' / '+steps.length+': '+$('b',s).textContent;var l=$('.steps',tour);if(l.scrollHeight>l.clientHeight)l.scrollTop=s.parentNode.offsetTop-l.offsetTop-l.clientHeight/3}
tour.classList.remove('auto');void tour.offsetWidth;clearTimeout(timer);if(playing()){tour.classList.add('auto');timer=setTimeout(function(){go(at+1)},6000)}}
var pb=$('#play');function playing(){return pb.getAttribute('aria-pressed')==='true'}
function play(on){pb.setAttribute('aria-pressed',on);pb.setAttribute('aria-label',on?'Pause the tour':'Play the tour');$('.i use',pb).setAttribute('href',on?'#i-pause':'#i-play');go(at)}
pb.addEventListener('click',function(){play(!playing())});$('#prev').addEventListener('click',function(){play(false);go(at-1,1)});$('#next').addEventListener('click',function(){play(false);go(at+1,1)});
$('.steps',tour).addEventListener('click',function(e){var i=steps.indexOf(e.target.closest('button'));if(i>-1){play(false);go(i,1)}});
/* The project changed its tour after this page was made */
retell=function(list,root){var now=list.map(function(s){return [s.title,s.text,s.code||root+s.image,(s.focus||[]).join()].join('|')}),had=steps.map(function(b){var d=b.dataset;return [wordOf($('b',b)),wordOf($('span',b)),d.code||d.image,d.image?[d.x,d.y,d.z].join():''].join('|')});if(!list.length||now.join()===had.join())return;
$('.steps',tour).replaceChildren.apply($('.steps',tour),list.map(function(s){var li=document.createElement('li'),b=document.createElement('button'),t=document.createElement('b'),p=document.createElement('span');b.type='button';t.textContent=s.title;p.textContent=s.text;b.append(t,p);if(s.code)b.dataset.code=s.code;else{b.dataset.image=root+s.image;b.dataset.x=s.focus[0];b.dataset.y=s.focus[1];b.dataset.z=s.focus[2]}li.append(b);return li}));steps=$$('.steps button',tour);go(0)};
$('#big').addEventListener('click',function(){if(document.fullscreenElement)document.exitFullscreen();else if(stage.requestFullscreen)stage.requestFullscreen()});if(!stage.requestFullscreen)$('#big').hidden=true;
var sx=null;stage.addEventListener('pointerdown',function(e){sx=e.clientX});stage.addEventListener('pointerup',function(e){if(sx!==null&&Math.abs(e.clientX-sx)>45){play(false);go(at+(e.clientX<sx?1:-1),1)}sx=null});
document.addEventListener('keydown',function(e){if(/INPUT|TEXTAREA|SELECT/.test(e.target.nodeName)||$('dialog[open]'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();play(false);go(at+(e.key==='ArrowRight'?1:-1),1)}});
var m=/^#step-(\d+)$/.exec(location.hash);go(m?m[1]-1:0);
if('IntersectionObserver' in window&&!still()&&!m){var once=new IntersectionObserver(function(es){if(es[0].isIntersecting){once.disconnect();play(true)}},{threshold:.6});once.observe(stage)}
document.addEventListener('visibilitychange',function(){if(document.hidden&&playing())play(false)});}

/* ---------- share ---------- */
$$('.share').forEach(function(b){b.addEventListener('click',function(){var d={title:document.title,url:$('link[rel=canonical]').href};if(navigator.share)navigator.share(d).catch(function(){});else copy(d.url,'Link copied')})});

/* ---------- quick search and shortcuts ---------- */
var find=$('#find'),fi=$('input',find),fl=$('ul',find),items=null,hits=[],sel=0;
var acts=[['Switch dark and light','Action',flip],['Next theme','Action',nextTheme],['Open settings','Action',function(){open('#settings')}],['Keyboard shortcuts','Action',function(){open('#help')}]];
function list_(){var w=fi.value.toLowerCase().split(/\s+/).filter(Boolean);hits=(items||[]).concat(acts).filter(function(i){var s=(i[0]+' '+i[1]+' '+(typeof i[3]==='string'?i[3]:'')).toLowerCase();return w.every(function(k){return s.indexOf(k)>-1})}).slice(0,30);sel=0;fl.textContent='';hits.forEach(function(h,i){var li=document.createElement('li'),s=document.createElement('small');li.id='hit-'+i;li.setAttribute('role','option');li.append(say(h[0]));s.textContent=say(h[1]);li.append(s);li.onclick=function(){run(i)};li.onpointermove=function(){mark(i)};fl.append(li)});if(!hits.length){var l=document.createElement('li');l.textContent=say('Nothing found. Try a shorter word.');fl.append(l)}mark(0)}
function mark(i){sel=i;$$('[role=option]',fl).forEach(function(l,j){l.setAttribute('aria-selected',j===i)});if(hits.length)fi.setAttribute('aria-activedescendant','hit-'+i);else fi.removeAttribute('aria-activedescendant')}
function run(i){var h=hits[i];if(!h)return;find.close();if(typeof h[2]==='function')return h[2]();var a=document.createElement('a');a.href=h[2];document.body.append(a);a.click();a.remove()}
function search(){open('#find');fi.value='';if(items)list_();else fetch('/home/index.json').then(function(r){return r.json()}).then(function(j){items=j;list_()}).catch(function(){items=[];list_()})}
$('#b-find').addEventListener('click',search);fi.addEventListener('input',list_);
fi.addEventListener('keydown',function(e){if(!hits.length)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();mark((sel+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length);$('#hit-'+sel).scrollIntoView({block:'nearest'})}else if(e.key==='Enter'){e.preventDefault();run(sel)}});
document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();return search()}
if(e.key==='Escape'&&menu.classList.contains('open')){toggle(false);burger.focus()}
if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.nodeName)||$('dialog[open]'))return;
var k=e.key.toLowerCase();if(k==='/'){e.preventDefault();search()}else if(k==='d')flip();else if(k==='t')nextTheme();else if(k==='s')open('#settings');else if(k==='?')open('#help');else if(k==='b')set('lang',root.lang==='bn'?'en':'bn')});

/* ---------- offline, install ---------- */
var off=$('.offline');function net(){off.hidden=navigator.onLine!==false}addEventListener('online',net);addEventListener('offline',net);net();
var ask;addEventListener('beforeinstallprompt',function(e){e.preventDefault();ask=e;$('#install').hidden=false});$('#install').addEventListener('click',function(){if(ask){ask.prompt();ask=null;this.hidden=true}});
if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})});
paint();if(UI.lang==='bn'){var w=language('bn');if(w)w.then(paint)}

/* ---------- releases: shows a new one at once, without waiting for the website to be rebuilt ---------- */
var ENDS=['setup.exe','portable.zip','.zip','.exe','.apk','.rhai'],FRESH=[9e5,18e4];
function json(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(){return null})}
/* Asks GitHub itself, which is instant but limited to 60 requests an hour, so a card asks again after 15 minutes and a tour page after 3. Past the limit, the small file each project keeps is used. */
function latest(repo,tour){var k='release-'+repo,had=read(k);if(had&&Date.now()-had.at<FRESH[+tour])return Promise.resolve(had);
return Promise.all([json('https://raw.githubusercontent.com/alimul-avro/'+repo+'/HEAD/.github/latest-release.json'),json('https://api.github.com/repos/alimul-avro/'+repo+'/releases/latest')]).then(function(got){var now=got[0],r=got[1];
if(r&&r.assets&&(!now||r.published_at>=now.day))now={tag:r.tag_name,day:r.published_at,notes:whatsNew(r.body),files:r.assets.map(function(a){return {name:a.name,url:a.browser_download_url,size:a.size}})};
if(!now||had&&had.day>now.day)return had;now.at=Date.now();keep(k,now);return now})}
function whatsNew(body){var got=[],start=0,level=0,want=/^(what.?s (new|changed)|new\b|highlights|changes|changed|added|improve|fix)/i,lines=(body||'').replace(/\r/g,'').replace(/```[\s\S]*?```/g,'').split('\n'),known=lines.some(function(x){return /^#+\s/.test(x)&&want.test(x.replace(/^[# *]+/,''))});
for(var i=0;i<lines.length;i++){var h=/^(#+)\s+(.*)/.exec(lines[i]);if(h){if(start&&h[1].length<=level&&got.length)break;if(!start&&want.test(h[2].replace(/^[* ]+/,''))){start=1;level=h[1].length}else if(!known&&/^(download|install)/i.test(h[2]))break}
else if((start||!known)&&/^[-*]\s/.test(lines[i])){var t=lines[i].slice(2).replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').trim().replace(/ by @\S+ in https?:\/\/\S+$/,'').replace(/\*\*|`/g,'').trim().replace(/:$/,'');if(t)got.push(t)}}return got.slice(0,8)}
function rank(f){for(var i=0;i<ENDS.length;i++)if(f.name.slice(-ENDS[i].length)===ENDS[i])return i;return -1}
function size(n){return n>1e6?(n/1048576).toFixed(1)+' MB':Math.floor(n/1024)+' KB'}
function renew(box){latest(box.dataset.repo,box.id==='main').then(function(r){if(!r||r.day<box.dataset.day)return;var files=r.files.filter(function(f){return rank(f)>-1}).sort(function(a,b){return rank(a)-rank(b)});if(!files.length)return;
var date=new Date(r.day).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}),best={},shown={},last;
files.forEach(function(f){var s=/\.apk$/.test(f.name)?'Android':/\.(zip|exe)$/.test(f.name)?'Windows':'';if(s&&!best[s])best[s]=f.url});
$$('.links a[href*="/releases/download/"],.buttons a[href*="/releases/download/"]',box).forEach(function(a){var s=/\.apk$/.test(a.href)?'Android':'Windows';if(best[s]){a.href=best[s];shown[s]=1;last=a}});
/* The first release of a project: its page has no download button to change yet, so one is made from the first button */
var first=$('.links a,.buttons a',box),sys=best.Windows?'Windows':'Android';if(!last&&first&&best[sys]){last=first.cloneNode(true);var words=(box.id==='main'?'Download for ':'')+sys;last.href=best[sys];last.className='btn line';last.setAttribute('aria-label',words+': '+$('h1,h3',box).textContent);$('use',last).setAttribute('href','#i-'+sys.toLowerCase());last.lastChild.en=null;last.lastChild.nodeValue=' '+words;first.after(last);shown[sys]=1}
if(last)Object.keys(best).forEach(function(s){if(shown[s])return;var a=last.cloneNode(true),was=s==='Android'?'Windows':'Android';a.href=best[s];a.classList.add('line');a.setAttribute('aria-label',a.getAttribute('aria-label').replace(was,s));$('use',a).setAttribute('href','#i-'+s.toLowerCase());a.lastChild.en=null;a.lastChild.nodeValue=a.lastChild.nodeValue.replace(was,s);last.after(a)});
var fresh=$('#new',box);if(fresh){fresh.hidden=!(r.notes||[]).length;$('.feats',fresh).replaceChildren.apply($('.feats',fresh),(r.notes||[]).map(function(t){var li=document.createElement('li');li.className='glass';li.innerHTML='<svg class="i" aria-hidden="true"><use href="#i-check"/></svg><span></span>';li.lastChild.textContent=t;return li}))}
var limit=$('.limit',box),apk=/\s*The Android version comes from the same Flutter project, but there is no ready APK on GitHub yet\./;if(limit&&best.Android&&apk.test(limit.lastChild.en||limit.lastChild.nodeValue)){var left=(limit.lastChild.en||limit.lastChild.nodeValue).replace(apk,'');limit.lastChild.en=null;limit.lastChild.nodeValue=left;limit.hidden=!left.trim()}
var v=$('.ver',box),p=$('.lead .release',box);if(v)v.textContent='Version '+r.tag.replace(/^v/,'')+', '+date;
if(p){p.textContent='Released on '+date+'. '+files[0].name+', '+size(files[0].size)+'.';files.slice(1,3).forEach(function(f,i){var a=document.createElement('a');a.href=f.url;a.textContent=f.name;p.append(i?' ':' Also: ',a,' ('+size(f.size)+').')})}})}
/* ---------- a tour page follows the project's own tour.json ---------- */
function story(box,t,root){if(retell&&Array.isArray(t.steps))retell(t.steps,root);
['problem','answer'].forEach(function(k){var e=$('[data-part='+k+']',box);if(e&&typeof t[k]==='string'&&t[k]&&wordOf(e)!==t[k])e.textContent=t[k]});
['features','stack','install','flow','facts'].forEach(function(k){var e=$('[data-part='+k+']',box),list=t[k];if(!e||!Array.isArray(list)||!list.length)return;var all=$$('li:not(.to)',e),one=all[0],gap=$('.to',e);if(!one||one.classList.contains('wait'))e.classList.remove('wait');
var had=all.map(function(li){return k==='facts'?wordOf($('b',li))+'|'+wordOf($('span',li)):wordOf(k==='features'?$('span',li):li)}),want=list.map(function(x){return k==='facts'?x.join('|'):x});if(had.join()===want.join())return;
var out=[];list.forEach(function(x,i){var li=one.cloneNode(true);li.classList.remove('wait');if(k==='facts'){$('b',li).textContent=x[0];$('b',li).removeAttribute('data-n');$('span',li).textContent=x[1]}else if(k==='features')$('span',li).textContent=x;else li.textContent=x;if(gap&&i)out.push(gap.cloneNode(true));out.push(li)});e.replaceChildren.apply(e,out)})}
/* ---------- what a project says about itself in its own repository: description, tags, colours, logo and pictures ---------- */
function own(box){var repo=box.dataset.own,k='own-'+repo,had=read(k),root='https://raw.githubusercontent.com/alimul-avro/'+repo+'/HEAD/';
(had&&Date.now()-had.at<9e5?Promise.resolve(had):json(root+'.github/website/card.json').then(function(c){if(c){c.at=Date.now();keep(k,c)}return c||had})).then(function(c){if(!c)return;
function text(e,t){if(e&&typeof t==='string'&&t&&wordOf(e)!==t)e.textContent=t}
function picture(e,p){if(!e||typeof p!=='string'||!p)return;var u=/^(\/|https:\/\/)/.test(p)?p:root+p;if(e.getAttribute('src')!==u)e.src=u}
if(box.id==='main'){text($('.lead .tagline',box),c.tagline);picture($('h1 .mark',box),c.logo);json(root+'.github/website/tour.json').then(function(t){if(t)story(box,t,root+'.github/website/')});return}
text($('.body>p',box),c.description);
var tags=$('.tags',box),had=$$('button',tags);if(had.length&&Array.isArray(c.tags)&&c.tags.length&&had.map(function(b){return b.dataset.tag}).join()!==c.tags.join())tags.replaceChildren.apply(tags,c.tags.map(function(x){var li=had[0].parentNode.cloneNode(true),b=li.firstChild;b.dataset.tag=x;b.textContent=x;b.classList.remove('on');return li}));
text($('.who small',box),c.tagline);picture($('.who .mark',box),c.logo);picture($('.pc img',box),c.pc);picture($('.phone img',box),c.phone);
var s=$('.brand',box);if(s&&Array.isArray(c.colors)&&c.colors.length===2&&c.colors.every(function(x){return /^#[0-9a-f]{6}$/i.test(x)})){s.style.setProperty('--one',c.colors[0]);s.style.setProperty('--two',c.colors[1])}})}
if(window.fetch&&window.IntersectionObserver){var near=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){near.unobserve(e.target);if(e.target.dataset.repo)renew(e.target);if(e.target.dataset.own)own(e.target)}})},{rootMargin:'300px'});$$('[data-repo],[data-own]').forEach(function(b){if(b.id==='main'){if(b.dataset.repo)renew(b);own(b)}else near.observe(b)})}
})();
