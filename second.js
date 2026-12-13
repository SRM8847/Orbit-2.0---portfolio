const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],body=document.body
const theme=body.className,dark=theme==='orbit',plan=theme==='blueprint',cv=q('#world'),c=cv.getContext('2d')
let w,h,time=0,last=0,domain=0,scene=-1,start=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
let accent=getComputedStyle(body).getPropertyValue('--glow'),tone=accent
function resize(){
 w=innerWidth;h=innerHeight;let r=Math.min(devicePixelRatio,1.6)
 cv.width=w*r;cv.height=h*r;c.setTransform(r,0,0,r,0,0);paint()
}
function select(i){
 if(scene>=0)openProject(-1);domain=i
 for(const el of all('[data-n]')){
 const n=+el.dataset.n,on=i===n;el.classList.toggle('active',on)
 if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',on)
 else el.style.transform=plan?'translate('+(n<i?50:n===i?-43:0)+'px,'+(on?-22:0)+'px)':'translateY('+(i===0?(n===0?-8:22):n<i?-63:n===i?53:72)+'px)'
 }
 for(const [j,side] of all('.side').entries()){
   side.innerHTML=info.skills[i].slice(j*5,j*5+5).map((skill,k)=>'<span style="--delay:'+k*45+'ms">'+skill+'</span>').join('')
 }
 const links=info.links[i]
 q('#caption').innerHTML='<b>'+info.domains[i]+(i===4?' · Exploring':'')+'</b><div>'+info.notes[i]+'</div><div class="related">'+(links.length?links.map(n=>'<a href="#p'+n+'">'+info.projects[n]+' ↓</a>').join(''):'')+'</div>'
 if(!paused)q('#caption').animate([{opacity:.18,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:400})
 paint()
}
all('[data-n]').forEach(el=>el.onclick=()=>{
 select(+el.dataset.n)
 if(w<=800&&el.tagName==='BUTTON'&&q('#caption').getBoundingClientRect().bottom>h)q('#caption').scrollIntoView({block:'end',behavior:paused?'instant':'smooth'})
})
const rows=all('details')
function openProject(i,e){
 rows.forEach((row,n)=>row.open=n===i)
 scene=i;start=time;cv.style.opacity=1;q('#splash').style.removeProperty('opacity')
 if(i<0){delete body.dataset.project;tone=accent}
 else{
 body.dataset.project=i;tone=(dark?['#5bfed4','#df98ff','#70bcff','#ffca67']:['#00876e','#8739bf','#1667cf','#c06a0b'])[i]
 body.style.setProperty('--wash',tone+(dark?'24':'1b'))
 const x=e?.clientX||w/2,y=e?.clientY||h/2
 if(!paused)q('#splash').animate([{clipPath:'circle(0px at '+x+'px '+y+'px)'},{clipPath:'circle(150vmax at '+x+'px '+y+'px)'}],{duration:890,easing:'ease-out'})
 rows[i].scrollIntoView({block:'start'})
 }
 paint()
}
rows.forEach((row,i)=>row.querySelector('summary').onclick=e=>{e.preventDefault();openProject(row.open?-1:i,e)})
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(!a)return
 if(/^#p\d$/.test(a.hash)){e.preventDefault();openProject(+a.hash.slice(2),e)}
 else if(scene>=0)openProject(-1)
})
function fade(){
 if(scene<0){cv.style.opacity=1;q('#splash').style.removeProperty('opacity');return}
 const delta=Math.abs(rows[scene].getBoundingClientRect().top-h*.07)
 const blend=Math.max(0,1-delta/(h*.56))
 cv.style.opacity=blend
 q('#splash').style.opacity=blend
}
addEventListener('scroll',fade,{passive:true})
function motion(){
 body.classList.toggle('paused',paused);q('#motion').textContent=paused?'▷ Play motion':'Ⅱ Pause motion'
 last=performance.now();paint()
}
q('#motion').onclick=()=>{paused=!paused;motion()}
const pi=Math.PI,tau=2*pi,s=Math.sin,co=Math.cos
function line(points,opacity=.5,width=1){
 c.globalAlpha=opacity;c.lineWidth=width;c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.stroke()
}
function circle(x,y,r,a,fill=false,begin=0,end=tau){
 c.globalAlpha=a;c.beginPath();c.arc(x,y,r,begin,end);if(fill)c.fill();else c.stroke()
}
function home(){
 if(dark){
 for(let i=0;i<180;i++)circle((i*.618034%1)*w,(i*i*.4521%1)*h, .6+i%3*.36,.27+.18*s(i+time),true)
 c.save();c.translate(w*.28,h*.52);c.rotate(-.48);c.scale(1,.58)
 for(let i=0;i<10;i++){let r=(.18+i*.048)*w,a=i*32+time*.11*(i%2?1:-1)+domain
 circle(0,0,r,.13);circle(r*co(a),r*s(a),4,.8,true);circle(0,0,r,.5,false,a-.3,a)}
 c.restore()
 }else if(plan){
 for(let i=0;i<28;i++){
 let y=i*h/26,x=w*(.49+.3*s(i*71)),dir=i%2?1:-1
 line([[0,y],[x,y],[x+70,y+70*dir],[w,y+70*dir]],.115)
 let t=((time*46+i*157+domain*60)%(w+80))
 circle(t,y+dir*Math.min(70,Math.max(0,t-x)),2.6,.55,true)
 }
 }else{
 for(let i=0;i<48;i++){
 let pts=[]
 for(let x=-8;x<w+18;x+=14){
 const v=x/w,y=h*(.64+.009*i+.16*s(v*6+time*.17+i*.043+domain*.4)+.13*co(v*3-time*.2+i*.018))
 pts.push([x,y])}
 line(pts,.1,.82)
 }
 for(let i=0;i<65;i++)circle((i*149+time*9)%w,h*(.5+.49*s(i*22+time*.09)),i%3+.5,.26,true)
 }
}
function tech(){
 c.save()
 if(dark){
 c.font='13px Consolas,monospace'
 for(let i=0;i<w/29;i++){
 const x=12+i*29,y=(i*271+time*(16+i%7*6))%(h+340)
 for(let j=0;j<17;j++){
 const yy=y-j*19
 if(yy<0||yy>h)continue
 c.globalAlpha=(1-j/18)*(j===0?.53:.24)*(x>w*.52&&x<w*.94?.48:1)
 c.fillText((Math.floor(i*19+j*53+time*.9+i*j*.51)%2).toString(),x,yy)
 }}
 }else if(plan){
 const size=w<700?14:23
 for(let i=0;i<10;i++){
 const x=w*[.035,.235,.49,.72,.963,.038,.29,.55,.807,.965][i]
 const y=h*[.22,.86,.205,.115,.49,.69,.123,.78,.92,.82][i]
 c.save();c.translate(x,y);c.scale(size/23,size/23)
 c.globalAlpha=.37;c.lineWidth=1.3
 for(let j=-1;j<2;j++){
 c.beginPath();c.ellipse(0,13*j,22,7,0,0,tau);c.stroke()
 }
 line([[-22,-13],[-22,13]],.38,1.3);line([[22,-13],[22,13]],.38,1.3)
 c.font='11px Consolas';c.globalAlpha=.5;c.fillText('DB / '+String(i+1).padStart(2,'0'),-22,37)
 c.restore()
 const dir=x>w*.52?-1:1,dx=w*.138*dir
 line([[x+dir*size,y],[x+dx,y],[x+dx,y-58],[x+dx*2,y-58]],.23)
 let t=(time*.2+i*.24)%1*3
 circle(x+dir*size+Math.min(1,t)*(dx-dir*size)+Math.max(0,t-2)*dx,y-58*Math.min(1,Math.max(0,t-1)),3,.75,true)
 }
 }else{
 const commands=['uname -sr','uptime','df -h /','free -m','ls -la /var/log','git status -sb','python --version','terraform version','kubectl version --client','docker --version']
 c.font=(w>800?'14':'11')+'px Consolas,monospace'
 const pos=w>800?[[.075,.94],[.37,.16],[.78,.16],[.5,.88],[.835,.92],[.015,.54]]:[[.03,.97],[.61,.155],[.025,.57]]
 pos.forEach(([x,y],i)=>{
 const t=time*.22+i*1.61,cmd=commands[(Math.floor(t)+domain)%commands.length]
 c.globalAlpha=w<801?.18:i===5?.09:.4
 const text='$ '+cmd.slice(0,Math.floor((t%1)*cmd.length*2.1))+(Math.floor(t*7)%2?'▍':'')
 c.fillText(text,Math.min(w*x,w-15-c.measureText('$ '+cmd+'▍').width),h*y)
 })
 for(let j=0;j<7;j++){
 const x=(time*28+j*w*.154)%w,u=x/w
 const y=h*(.64+.009*j*6+.16*s(u*6+time*.17+j*6*.043+domain*.4)+.13*co(u*3-time*.2+j*6*.018))
 c.globalAlpha=.38;c.fillText(j%2?'1010':'0110',x,y)
 }
 }
 c.restore()
}


function project(){
 const small=w<=800,X=small?w*.5:w*.786,Y=small?h*.07+65+h*.14:h*.395,R=small?Math.min(w*.25,h*.124):Math.min(w*.145,h*.218),t=paused?5:time-start
 
 c.save();c.translate(X,Y)
 const max=Math.hypot(w,h)
 for(let i=0;i<7;i++)circle(0,0,(t*.42+i*.16)%1*max,.105)
 c.scale(R/160,R/160)
 if(scene===0){
 for(let i=1;i<=7;i++)circle(0,0,i*47,.26)
 for(let i=0;i<36;i++){let a=i*pi/18;line([[co(a)*145,s(a)*145],[co(a)*155,s(a)*155]],.6)}
 let a=t*1.2
 for(let j=0;j<46;j++){let b=a-j*.019;line([[0,0],[co(b)*300,s(b)*300]],.19*(1-j/46),4)}
 line([[0,0],[co(a)*245,s(a)*245]],.8,2)
 for(let i=0;i<13;i++){let x=co(i*5)*(42+i*11),y=s(i*5)*(42+i*11);circle(x,y,4,.94,true);circle(x,y,7+12*((t+i*.36)%1),.52)}
 }else if(scene===1){
 for(let i=-5;i<=5;i++){
 let pts=[]
 for(let x=-300;x<310;x+=3){let b=x-80*co(t*.9+i*.12)
 pts.push([x,i*31+36*s(b*.12)*Math.exp(-b*b/680)*(i===0?1.95:.47)])}
 line(pts,i===0?1:.27,i===0?3:1)}
 const x=80*co(t*.9);line([[x,-192],[x,192]],.67,2)
 circle(x,0,34,.8);circle(x,0,8,1,true)
 for(let i=0;i<20;i++)line([[-180,i*18-180],[-170,i*18-180]],.55)
 }else if(scene===2){
 for(let x of [-125,0,125])line([[x,-235],[x,235]],.32)
 for(let i=2;i>=0;i--){
 let y=(i-1)*90-155*Math.max(0,1-t*1.4+(2-i)*.45)**2*.35+5*s(t*1.7+i)
 let pts=[[-135,y],[0,y-60],[135,y],[0,y+60],[-135,y]]
 line(pts,.95,2.3);c.globalAlpha=.13;c.fill()
 for(let j=0;j<=10;j++)line([[-135+j*13.5,y-j*6],[j*13.5,y+60-j*6]],.38)
 circle(0,y,8,.87,true);circle(0,y,16,.8)
 }
 circle(0,(t*65)%180-90,5,1,true)
 }else{
 c.lineWidth=2;circle(0,0,154,.62)
 for(let i=0;i<64;i++){
 let a=i*tau/64+t*.09;line([[co(a)*164,s(a)*164],[co(a)*(i%4?170:180),s(a)*(i%4?170:180)]],.67,2)}
 const lift=46*(1-Math.min(1,Math.max(0,t-0.45)*1.65))
 c.lineWidth=11;circle(0,-42-lift,52,.95,false,pi,tau)
 for(let x of [-52,52])line([[x,-42-lift],[x,-9-lift]],.95,11)
 c.beginPath();c.roundRect(-85,-13,170,117,14);c.globalAlpha=.95;c.stroke();c.globalAlpha=.12;c.fill()
 circle(0,32,14,1,true);line([[0,32],[0,72]],1,11)
 if(!lift)line([[53,90],[77,114],[122,58]],1,9)
 }
 c.restore()
 if(scene===3){
 c.font='13px Consolas,monospace'
 for(let j=0;j<24;j++)for(let i=0;i<w/56;i++){
 let x=i*56,y=j*h/23+((time*19+i*23)%(h/23))
 if(Math.hypot(x-X,y-Y)<R*1.24)continue
 c.globalAlpha=.115;c.fillText(((i*173+j*61+Math.floor(time*2))%4096).toString(16).padStart(3,'0'),x,y)}
 }
}
function paint(){
 if(!w)return
 c.clearRect(0,0,w,h);c.save();c.strokeStyle=c.fillStyle=tone
 if(scene<0){home();tech()}else project()
 c.restore()
}
function frame(now){
 if(!paused&&now-last>33){time+=Math.min(.08,(now-last)/1000);last=now;paint()}
 requestAnimationFrame(frame)
}
onresize=resize;resize();motion();select(0)
if(/^#p[0-3]$/.test(location.hash))openProject(+location.hash.slice(2))
requestAnimationFrame(frame)
