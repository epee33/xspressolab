const $=s=>document.querySelector(s);
const opts={
 Temperature:{Hot:'',Iced:''},
 Base:{Espresso:'#3b1d12',"Cold brew":'#2a140d',Matcha:'#7f9c45',Chai:'#b9743b'},
 Milk:{Whole:'#e8cfae',Oat:'#d9bd92',Almond:'#e6d3bd',"No milk":''},
 Flavor:{Vanilla:'#f0d58a',Caramel:'#c8791f',Lavender:'#9b86c9',Mocha:'#5a2e1d',Pistachio:'#a9bd77'},
 Top:{"Cold foam":'#f7efe2',Cream:'#fffaf0',"Nothing":''}
};
let pick={Temperature:'Iced',Base:'Espresso',Milk:'Oat',Flavor:'Lavender',Top:'Cold foam'};
const names={Vanilla:'Control Group',Caramel:'Golden Ratio',Lavender:'Violet Reaction',Mocha:'Dark Matter',Pistachio:'Green Theory'};
for(const k in opts){
 const f=document.createElement('fieldset');
 f.innerHTML=`<legend>${k}</legend><div class="row">${Object.keys(opts[k]).map(v=>`<button data-k="${k}" data-v="${v}">${v}</button>`).join('')}</div>`;
 $('#controls').append(f);
}
function draw(){
 const {Temperature:t,Base:b,Milk:m,Flavor:f,Top:o}=pick;
 [[f,'Flavor',12],[b,'Base',m=='No milk'?60:30],[m,'Milk',m=='No milk'?0:32],[o,'Top',o=='Nothing'?0:14]].forEach(([v,k,h],i)=>{const e=$('#l'+(i+1));e.style.height=h+'%';e.style.background=opts[k][v]});
 $('#cup').className=t=='Iced'?'iced':'';
 $('.flask').classList.toggle('cold',t=='Iced');
 $('#name').textContent='The '+names[f];
 $('#recipe').textContent=order();
 document.querySelectorAll('[data-k]').forEach(e=>e.setAttribute('aria-pressed',pick[e.dataset.k]==e.dataset.v));
}
const order=()=>`${pick.Temperature} ${pick.Base.toLowerCase()}, ${pick.Milk=='No milk'?'no milk':pick.Milk.toLowerCase()+' milk'}, ${pick.Flavor.toLowerCase()}${pick.Top=='Nothing'?'':', '+pick.Top.toLowerCase()+' on top'}`;
const say=t=>$('#msg').textContent=t;
$('#controls').onclick=e=>{const d=e.target.dataset;if(d.k){pick[d.k]=d.v;say('');draw()}};
$('#random').onclick=()=>{for(const k in opts){const v=Object.keys(opts[k]);pick[k]=v[Math.random()*v.length|0]}draw();say('New formula: The '+names[pick.Flavor]+', '+order()+'.')};
$('#save').onclick=()=>{try{localStorage.setItem('usual',JSON.stringify(pick));say('Saved as your usual on this device.')}catch{say('This browser couldn’t save it.')}};
$('#load').onclick=()=>{try{const s=JSON.parse(localStorage.getItem('usual'));if(!s)return say('No usual saved yet. Build one and save it.');pick=s;draw();say('Loaded your usual.')}catch{say('Couldn’t load your usual.')}};
$('#copy').onclick=()=>navigator.clipboard.writeText(order()).then(()=>say('Order copied. Show it at the counter.'),()=>say('Copy didn’t work. Your order: '+order()));

const menu={
 Espresso:[['Latte','Espresso and steamed milk, hot or iced.'],['Cappuccino','Equal parts espresso, milk and foam.'],['Americano','Espresso lengthened with water.'],['Flat white','A double shot with silky milk.']],
 Signatures:[['Violet Reaction','Lavender latte with cold foam.'],['Dark Matter','Mocha with a double shot.'],['Golden Ratio','Caramel, espresso and oat milk.'],['Green Theory','Pistachio matcha.']],
 Bakery:[['Cinnamon rolls','Ask about today’s gluten-free options.'],['Muffins','Rotating flavors.'],['Pastries','A changing case to pair with your cup.']]
};
function tab(n){
 $('#items').innerHTML=menu[n].map(([a,b])=>`<div class="item"><h3>${a}</h3><p>${b}</p></div>`).join('');
 [...$('#tabs').children].forEach(x=>x.setAttribute('aria-pressed',x.textContent==n));
}
for(const n in menu){const x=document.createElement('button');x.textContent=n;x.onclick=()=>tab(n);$('#tabs').append(x)}

const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const hrs=[[9,18],[7,20],[7,20],[7,20],[7,20],[7,20],[9,20]];
const fmt=h=>(h%12||12)+(h<12?' am':' pm');
function clock(){
 const d=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Detroit'}));
 const i=d.getDay(),h=d.getHours()+d.getMinutes()/60,[a,z]=hrs[i],open=h>=a&&h<z;
 $('#status').className=open?'open':'';
 $('#status span').textContent=open?`Open now until ${fmt(z)}`:h<a?`Closed, opens today at ${fmt(a)}`:`Closed, opens tomorrow at ${fmt(hrs[(i+1)%7][0])}`;
 $('#hours').innerHTML=days.map((n,j)=>`<tr class="${i==j?'today':''}"><td>${n}</td><td>${fmt(hrs[j][0])} to ${fmt(hrs[j][1])}</td></tr>`).join('');
}
$('#theme').onclick=()=>{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme=='dark':matchMedia('(prefers-color-scheme:dark)').matches;r.dataset.theme=dark?'light':'dark'};
draw();tab('Espresso');clock();setInterval(clock,60000);
