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
b.forEach(function(d){d.y-=d.v*v;d.x+=Math.sin(t/800+d.p)*.3*v;if(d.y<H*.05)born(d,H+12);x.lineWidth=1.3;x.strokeStyle=light?rgb(.7):HI;x.globalAlpha=.5*Math.min(1,d.y/H+.1);x.beginPath();x.arc(d.x,d.y,d.r,0,6.3);x.stroke();dot(d.x-d.r*.35,d.y-d.r*.35,d.r*.2,'#fff',.8)})}},
sakura:function(){var a=[],n=many(W<700?30:56);function born(d,y){d.x=R()*W*1.2-W*.1;d.y=y;d.r=R()*7+6;d.v=R()*.6+.35;d.p=R()*6;d.w=R()*.02+.008;d.z=R()*6;d.h=R()<.3;return d}while(n--)a.push(born({},R()*H));
return function(t,v){a.forEach(function(d){d.y+=d.v*v;d.x+=(Math.sin(t/1400+d.p)*.6+.25)*v;d.z+=d.w*v;if(mouse){var X=d.x-mouse.x,Y=d.y-mouse.y,k=Math.hypot(X,Y);if(k<120&&k>1){d.x+=X/k*1.8*v;d.y+=Y/k*1.2*v}}if(d.y>H+14)born(d,-14);
var r=d.r;x.save();x.translate(d.x,d.y);x.rotate(d.z);x.scale(1,.55+.4*Math.sin(t/700+d.p));x.globalAlpha=light?.6:.72;x.fillStyle=d.h&&!light?HI:rgb(1);x.beginPath();x.moveTo(0,r);x.bezierCurveTo(-r*1.1,r*.3,-r*.8,-r,-r*.2,-r);x.lineTo(0,-r*.7);x.lineTo(r*.2,-r);x.bezierCurveTo(r*.8,-r,r*1.1,r*.3,0,r);x.fill();x.restore()})}},
galaxy:function(){var a=[],n=many(W<700?260:540),M=Math.max(W,H)*.56,o=0,f=null,wait=160;while(n--){var k=Math.pow(R(),.7);a.push({k:k,a:(n%3)*2.094+k*4.6+(R()-.5)*(.95-k*.55),r:R()*1.7+.6,p:R()*6,h:R()<.16})}
return function(t,v){o+=.0009*v;var X=W/2+(mouse?(mouse.x-W/2)*.03:0),Y=H*.5+(mouse?(mouse.y-H/2)*.03:0),g=x.createRadialGradient(X,Y,0,X,Y,M*.5);g.addColorStop(0,rgb(light?.3:.5));g.addColorStop(.35,rgb(light?.1:.17));g.addColorStop(1,rgb(0));x.fillStyle=g;x.fillRect(0,0,W,H);
a.forEach(function(d){var A=d.a+o*(1.7-d.k),c=Math.cos(A)*d.k*M,s=Math.sin(A)*d.k*M*.5;dot(X+c*.95-s*.35,Y+s+c*.3,d.r,d.h?HI:light?rgb(1):'#fff',.5+.35*Math.sin(t/800+d.p))});
if(f){f.x+=9*v;f.y+=4*v;f.l-=.018*v;if(f.l<=0)f=null;else{x.globalAlpha=f.l;x.strokeStyle=HI;x.lineWidth=2;x.beginPath();x.moveTo(f.x,f.y);x.lineTo(f.x-90,f.y-40);x.stroke();x.globalAlpha=1}}else if((wait-=v)<0){wait=200+R()*300;f={x:R()*W*.7,y:R()*H*.4,l:1}}}},
snow:function(){var a=[],n=many(W<700?60:120);while(n--){var z=R();a.push({x:R()*W,y:R()*H,z:z,r:z*2.6+.8,p:R()*6,c:z>.86})}
return function(t,v){var w=mouse?(mouse.x/W-.5)*1.6:.25,f=light?rgb(1):'#fff';for(var i=0;i<3;i++){x.fillStyle=rgb((light?.16:.1)+i*.05);x.beginPath();x.moveTo(0,H);for(var X=0;X<=W+40;X+=40)x.lineTo(X,H*(.8+i*.06)+Math.sin(X/(260-i*50)+i*2)*26+Math.sin(X/90+i)*6);x.lineTo(W+40,H);x.fill()}
a.forEach(function(d){d.y+=(d.z*.9+.3)*v;d.x+=(w*d.z+Math.sin(t/1300+d.p)*.35)*v;if(d.y>H+9){d.y=-9;d.x=R()*W}if(d.x<-9)d.x=W+9;if(d.x>W+9)d.x=-9;if(!d.c){dot(d.x,d.y,d.r,f,.35+d.z*.5);return}
x.strokeStyle=f;x.globalAlpha=.8;x.lineWidth=1.3;x.beginPath();for(var j=0;j<6;j++){var A=j*1.0472+t/4000+d.p,C=Math.cos(A),S1=Math.sin(A),q1=8;x.moveTo(d.x,d.y);x.lineTo(d.x+C*q1,d.y+S1*q1);x.moveTo(d.x+C*5+Math.cos(A+1)*3,d.y+S1*5+Math.sin(A+1)*3);x.lineTo(d.x+C*5,d.y+S1*5);x.lineTo(d.x+C*5+Math.cos(A-1)*3,d.y+S1*5+Math.sin(A-1)*3)}x.stroke();x.globalAlpha=1})}},
firefly:function(){var a=[],b=[],n=many(W<700?26:48),i;while(n--)a.push({x:R()*W,y:R()*H,d:R()*6,r:R()*1.5+1.3,p:R()*6,s:R()*.5+.3});for(i=-10;i<W+10;i+=W<700?9:12)b.push({x:i+R()*8,h:H*(.05+R()*.11),p:R()*6});
return function(t,v){x.strokeStyle=rgb(light?.32:.24);x.lineWidth=3;x.lineCap='round';x.beginPath();b.forEach(function(g){var s=Math.sin(t/1500+g.x/130)*10+Math.sin(g.p)*8;x.moveTo(g.x,H+4);x.quadraticCurveTo(g.x,H-g.h*.6,g.x+s,H-g.h)});x.stroke();
a.forEach(function(d){d.d+=(R()-.5)*.22*v;d.x+=Math.cos(d.d)*d.s*v;d.y+=Math.sin(d.d)*d.s*v;if(mouse){var X=mouse.x-d.x,Y=mouse.y-d.y,k=Math.hypot(X,Y);if(k<220&&k>40){d.x+=X/k*.5*v;d.y+=Y/k*.5*v}}wrap(d);var o=Math.max(.08,Math.sin(t/850+d.p)),f=light?rgb(1):HI;dot(d.x,d.y,d.r*7,f,o*.09);dot(d.x,d.y,d.r*3.6,f,o*.2);dot(d.x,d.y,d.r,light?HI:f,o*.95)})}},
lantern:function(){var a=[],s=[],n=many(W<700?10:20),i;function born(d,y){d.z=R();d.x=R()*W;d.y=y;d.r=d.z*13+7;d.v=d.z*.4+.16;d.p=R()*6;return d}for(i=many(60);i--;)s.push({x:R()*W,y:R()*H*.8,r:R()*1.3+.3,p:R()*6});while(n--)a.push(born({},R()*H));a.sort(function(d,e){return d.z-e.z});
return function(t,v){s.forEach(function(d){dot(d.x,d.y,d.r,light?rgb(1):'#fff',.35+.3*Math.sin(t/900+d.p))});a.forEach(function(d){d.y-=d.v*v;d.x+=(Math.sin(t/1700+d.p)*.25+(mouse?(mouse.x/W-.5)*.3:0))*v;if(d.y<-60)born(d,H+50);
var r=d.r,o=(.45+d.z*.5)*(.88+.12*Math.sin(t/260+d.p)),g=x.createRadialGradient(0,r*.5,0,0,0,r*3.4);g.addColorStop(0,rgb(light?.34:.42));g.addColorStop(1,rgb(0));x.save();x.translate(d.x,d.y);x.rotate(Math.sin(t/1500+d.p)*.09);x.globalAlpha=o;x.fillStyle=g;x.fillRect(-r*3.4,-r*3.4,r*6.8,r*6.8);
g=x.createLinearGradient(0,-r*1.3,0,r*1.2);g.addColorStop(0,rgb(.75));g.addColorStop(1,light?rgb(1):HI);x.fillStyle=g;x.beginPath();x.moveTo(-r*.7,r*1.2);x.bezierCurveTo(-r*1.15,-r*.2,-r,-r*1.3,0,-r*1.3);x.bezierCurveTo(r,-r*1.3,r*1.15,-r*.2,r*.7,r*1.2);x.closePath();x.fill();x.fillStyle=light?HI:'#fff';x.beginPath();x.ellipse(0,r*1.1,r*.34,r*.16,0,0,6.3);x.fill();x.restore()})}},
monsoon:function(){var a=[],w=[],n=many(W<700?70:150);while(n--){var z=R();a.push({x:R()*W*1.2,y:R()*H,z:z,e:H*(.74+R()*.26)})}
return function(t,v){var h=H*.74,k=mouse?(mouse.x/W-.5)*.3-.12:-.12,g=x.createLinearGradient(0,h,0,H);g.addColorStop(0,rgb(0));g.addColorStop(1,rgb(light?.34:.28));x.fillStyle=g;x.fillRect(0,h,W,H-h);x.lineWidth=1.3;
a.forEach(function(d){var s=(7+d.z*8)*v,l=12+d.z*18;d.y+=s;d.x+=s*k;if(d.y>d.e){if(w.length<46)w.push({x:d.x,y:d.e,r:1,m:10+d.z*18});d.y=-l-R()*80;d.x=R()*W*1.3-W*.15;d.e=H*(.74+R()*.26)}x.strokeStyle=rgb(1);x.globalAlpha=.25+d.z*.45;x.beginPath();x.moveTo(d.x,d.y);x.lineTo(d.x-l*k,d.y-l);x.stroke()});
w=w.filter(function(d){d.r+=.55*v;if(d.r>=d.m)return false;x.strokeStyle=light?rgb(1):HI;x.globalAlpha=(1-d.r/d.m)*.6;x.beginPath();x.ellipse(d.x,d.y,d.r,d.r*.32,0,0,6.3);x.stroke();return true});x.globalAlpha=1}}};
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
