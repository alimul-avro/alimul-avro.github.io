/* The moving background. Each theme has its own scene. */
(function(){
var c=document.getElementById('particles');if(!c)return;
var root=document.documentElement,x=c.getContext('2d'),W=0,H=0,id=0,last=0,mouse=null,q=1,slow=0,frames=0,G='138 43 226',HI='#ffd700',light=false,scene,name;
var R=Math.random,rgb=function(a){return 'rgb('+G+'/'+a+')'},save=navigator.connection&&navigator.connection.saveData;
function many(n){return Math.max(6,Math.round(n*q*(save?.5:1)))}
function wrap(d){if(d.x<-9)d.x=W+9;if(d.x>W+9)d.x=-9;if(d.y<-9)d.y=H+9;if(d.y>H+9)d.y=-9}
function dot(X,Y,r,f,a){x.globalAlpha=a;x.fillStyle=f;x.beginPath();x.arc(X,Y,r,0,6.3);x.fill();x.globalAlpha=1}
var S={
violet:function(){var a=[],n=many(Math.min(90,Math.max(34,W*H/14000)));while(n--)a.push({x:R()*W,y:R()*H,a:(R()-.5)*.5,b:(R()-.5)*.5,r:R()*2.2+.8,p:R()*6,g:R()<.14});
function link(d,e,k,m,s){x.strokeStyle=s;x.globalAlpha=(1-k/m)*.55;x.beginPath();x.moveTo(d.x,d.y);x.lineTo(e.x,e.y);x.stroke();x.globalAlpha=1}
return function(t,v){x.lineWidth=1;a.forEach(function(d,i){d.x+=d.a*v;d.y+=d.b*v;wrap(d);for(var j=i+1;j<a.length;j++){var e=a[j],k=Math.hypot(d.x-e.x,d.y-e.y);if(k<130)link(d,e,k,130,rgb(1))}
if(mouse){var m=Math.hypot(d.x-mouse.x,d.y-mouse.y);if(m<170)link(d,mouse,m,170,HI)}dot(d.x,d.y,d.r,d.g?HI:light?rgb(1):'#fff',.5+.35*Math.sin(t/900+d.p))})}},
cyber:function(){var s=[],n=many(70),o=0;while(n--)s.push({x:R()*W,y:R()*H*.6,r:R()*1.6+.4,p:R()*6});
return function(t,v){var h=H*.62,r=Math.min(W,H)*.17,X=W/2+(mouse?(mouse.x-W/2)*.03:0),i;o=(o+.004*v)%1;
s.forEach(function(d){dot(d.x,d.y,d.r,light?rgb(1):'#fff',.4+.35*Math.sin(t/700+d.p))});
var g=x.createLinearGradient(0,h-r*1.5,0,h);g.addColorStop(0,HI);g.addColorStop(1,rgb(.9));x.save();x.beginPath();x.rect(0,0,W,h);x.clip();x.globalAlpha=light?.22:.42;x.fillStyle=g;x.beginPath();x.arc(X,h-r*.45,r,0,6.3);x.fill();x.globalAlpha=1;x.globalCompositeOperation='destination-out';x.fillStyle='#000';for(i=0;i<6;i++)x.fillRect(X-r,h-r*.72+i*r*.13,r*2,1+i*1.1);x.restore();
x.strokeStyle=rgb(light?.45:.6);x.lineWidth=1.2;x.beginPath();x.moveTo(0,h);x.lineTo(W,h);for(i=-16;i<=16;i++){x.moveTo(X+i*W*.03,h);x.lineTo(X+i*W*.24,H)}for(i=0;i<13;i++){var k=(i+o)/13,y=h+(H-h)*k*k;x.moveTo(0,y);x.lineTo(W,y)}x.stroke()}},
aurora:function(){var b=[0,1,2,3].map(function(i){return{y:.16+i*.13,a:.05+R()*.04,s:.6+R()*.7,p:R()*6}}),s=[],n=many(60);while(n--)s.push({x:R()*W,y:R()*H,r:R()*1.4+.3,p:R()*6});
return function(t,v){s.forEach(function(d){dot(d.x,d.y,d.r,light?rgb(1):'#fff',.35+.3*Math.sin(t/800+d.p))});x.globalCompositeOperation=light?'multiply':'screen';b.forEach(function(d,i){var T=t/2600*d.s+d.p,h=H*.42,g=x.createLinearGradient(0,H*d.y-40,0,H*d.y+h);g.addColorStop(0,'rgb('+G+'/0)');g.addColorStop(.18,i%2?rgb(light?.2:.34):'rgb(56 140 246/'+(light?.16:.3)+')');g.addColorStop(1,'rgb('+G+'/0)');x.fillStyle=g;x.beginPath();x.moveTo(0,H);for(var X=0;X<=W+40;X+=40)x.lineTo(X,H*d.y+Math.sin(X/W*5+T)*H*d.a+Math.sin(X/W*11-T*1.4)*H*.022+(mouse?Math.exp(-Math.pow((X-mouse.x)/160,2))*-26:0));x.lineTo(W+40,H*d.y+h);x.lineTo(0,H*d.y+h);x.fill()});x.globalCompositeOperation='source-over'}},
sunset:function(){var a=[],n=many(W<700?46:90);function born(d,y){d.x=R()*W;d.y=y;d.r=R()*2.6+.7;d.v=R()*.8+.25;d.p=R()*6;d.h=R()<.35;return d}while(n--)a.push(born({},R()*H));
return function(t,v){var g=x.createRadialGradient(W/2,H*1.08,0,W/2,H*1.08,H*.75);g.addColorStop(0,rgb(light?.28:.45));g.addColorStop(1,rgb(0));x.fillStyle=g;x.fillRect(0,0,W,H);a.forEach(function(d){d.y-=d.v*v;d.x+=Math.sin(t/900+d.p)*.35*v;if(mouse){var X=d.x-mouse.x,Y=d.y-mouse.y,k=Math.hypot(X,Y);if(k<110&&k>1){d.x+=X/k*1.4;d.y+=Y/k*1.4}}if(d.y<-12)born(d,H+10);var o=Math.min(1,d.y/H+.15);dot(d.x,d.y,d.r*3.2,d.h?HI:rgb(1),o*.14);dot(d.x,d.y,d.r,d.h?HI:rgb(1),o*.9)})}},
matrix:function(){var z=W<700?17:20,cs='০১২৩৪৫৬৭৮৯01{}<>/=;+#অআকখগ'.split(''),d=[],n=Math.ceil(W/z),i,tick=0;for(i=0;i<n;i++)if(R()<q)d.push({c:i,y:-R()*H/z*1.4,s:.22+R()*.4,l:7+R()*14|0,k:R()*99|0});
return function(t,v){tick++;x.font='600 '+(z-4)+'px Siliguri,ui-monospace,Consolas,monospace';d.forEach(function(e){e.y+=e.s*v*.55;if(e.y-e.l>H/z){e.y=-R()*20;e.s=.22+R()*.4}var y=Math.floor(e.y);for(var j=0;j<e.l;j++){var Y=(y-j)*z;if(Y<0||Y>H+z)continue;x.globalAlpha=(1-j/e.l)*(light?.42:.5);x.fillStyle=j?rgb(1):light?'#052e16':'#eaffea';x.fillText(cs[(e.k+(y-j)*7+(j?0:tick>>3))%cs.length|0]||'0',e.c*z,Y)}});x.globalAlpha=1}},
ocean:function(){var b=[],n=many(34);function born(o,y){o.x=R()*W;o.y=y;o.r=R()*7+2;o.v=R()*.6+.2;o.p=R()*6;return o}while(n--)b.push(born({},R()*H));
return function(t,v){for(var i=0;i<4;i++){var y=H*(.62+i*.095);x.fillStyle=rgb((light?.1:.13)+i*.035);x.beginPath();x.moveTo(0,H);for(var X=0;X<=W+30;X+=30)x.lineTo(X,y+Math.sin(X/(190+i*50)+t/(1500-i*180)+i)*20+Math.sin(X/77-t/2300)*7);x.lineTo(W+30,H);x.fill()}
b.forEach(function(d){d.y-=d.v*v;d.x+=Math.sin(t/800+d.p)*.3*v;if(d.y<H*.05)born(d,H+12);x.lineWidth=1.3;x.strokeStyle=light?rgb(.7):HI;x.globalAlpha=.5*Math.min(1,d.y/H+.1);x.beginPath();x.arc(d.x,d.y,d.r,0,6.3);x.stroke();dot(d.x-d.r*.35,d.y-d.r*.35,d.r*.2,'#fff',.8)})}}};
function size(force){var w=innerWidth,h=innerHeight;if(!force&&W===w&&Math.abs(H-h)<130)return;W=w;H=h;var D=Math.min(devicePixelRatio||1,q<1?1:2);c.width=W*D;c.height=H*D;x.setTransform(D,0,0,D,0,0);scene=S[name]()}
function draw(t,v){x.clearRect(0,0,W,H);scene(t,v)}
function loop(t){id=requestAnimationFrame(loop);var dt=t-last;last=t;if(dt>300)return;var m=root.dataset.motion;draw(t,(m==='calm'?.4:1)*Math.min(dt/16.7,3));
/* a slow device gets a lighter scene */
frames++;if(dt>27)slow++;if(frames>=120){if(slow>70&&q>.4){q*=.7;size(true)}frames=slow=0}}
function start(){cancelAnimationFrame(id);var s=getComputedStyle(root);G=s.getPropertyValue('--g').trim();HI=s.getPropertyValue('--hi').trim();light=root.dataset.mode==='light';name=S[root.dataset.theme]?root.dataset.theme:'violet';size(true);last=performance.now();if(root.dataset.motion==='off'||document.hidden)draw(5000,1);else id=requestAnimationFrame(loop)}
addEventListener('resize',function(){size();if(root.dataset.motion==='off')draw(5000,1)});
document.addEventListener('visibilitychange',function(){cancelAnimationFrame(id);if(!document.hidden)start()});
addEventListener('pointermove',function(e){if(e.pointerType==='mouse')mouse={x:e.clientX,y:e.clientY}},{passive:true});
document.addEventListener('pointerleave',function(){mouse=null});
window.Scene={start:start};start();
})();
