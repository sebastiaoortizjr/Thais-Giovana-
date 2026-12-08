
// ===== Modo claro/escuro (claro é o padrão; escolha salva, não segue o sistema) =====
const temaToggle=document.querySelector('#temaToggle');
function aplicarTema(tema){
  const escuro=tema==='escuro';
  document.documentElement.setAttribute('data-tema',escuro?'escuro':'claro');
  if(temaToggle){
    temaToggle.setAttribute('aria-pressed',String(escuro));
    temaToggle.setAttribute('aria-label',escuro?'Ativar modo claro':'Ativar modo escuro');
    const icon=temaToggle.querySelector('i');
    if(icon){icon.classList.remove('fa-moon','fa-sun');icon.classList.add(escuro?'fa-sun':'fa-moon');}
  }
}
(function iniciarTema(){
  let salvo=null;
  try{salvo=localStorage.getItem('thais-tema');}catch(e){}
  aplicarTema(salvo==='escuro'?'escuro':'claro');
})();
temaToggle?.addEventListener('click',()=>{
  const escuro=document.documentElement.getAttribute('data-tema')==='escuro';
  const novo=escuro?'claro':'escuro';
  aplicarTema(novo);
  try{localStorage.setItem('thais-tema',novo);}catch(e){}
});

const header=document.querySelector('.topo');
const menuButton=document.querySelector('.mobile');
const menu=document.querySelector('.menu');
const links=[...document.querySelectorAll('.nav-link')];
const indicator=document.querySelector('.indicador');
let hoveredLink=null;
const modal=document.querySelector('#detalhes');
const modalBackdrop=document.querySelector('.detalhes-backdrop');
const closeModal=document.querySelector('.fechar-detalhes');
const detailCards=[...document.querySelectorAll('.card')];
const details=[...document.querySelectorAll('.detail')];

function moveIndicator(link){
  if(!indicator||!link||window.innerWidth<=760)return;
  // O fundo rosa é um único elemento deslizante: ele acompanha o item ativo
  // em vez de trocar instantaneamente a cor de cada link.
  indicator.style.width=`${link.offsetWidth}px`;
  indicator.style.left=`${link.offsetLeft}px`;
  indicator.style.transform='none';
}
function setActive(link){
  links.forEach(item=>item.classList.remove('ativo'));
  link.classList.add('ativo');
  // Enquanto o mouse está sobre um item, a bolha fica nele (igual ao menu
  // da Kelly); só volta para o item ativo quando o mouse sai do menu.
  if(!hoveredLink)moveIndicator(link);
}

// Animação do menu igual à da Kelly: a bolha rosa acompanha o mouse.
// Ao passar o mouse sobre um item, a bolha desliza até ele; ao sair do
// menu, ela volta deslizando para o item da seção atual. No teclado, o
// foco faz o mesmo papel do mouse.
menu.addEventListener('pointerover',event=>{
  if(event.pointerType==='touch')return;
  const link=event.target.closest('.nav-link');
  if(link&&menu.contains(link)){
    hoveredLink=link;
    menu.classList.add('hovering');
    moveIndicator(link);
    links.forEach(item=>item.classList.toggle('hover',item===link));
  }
});
menu.addEventListener('pointerleave',event=>{
  if(event.pointerType==='touch')return;
  hoveredLink=null;
  menu.classList.remove('hovering');
  links.forEach(item=>item.classList.remove('hover'));
  moveIndicator(document.querySelector('.nav-link.ativo'));
});
menu.addEventListener('focusin',event=>{
  const link=event.target.closest('.nav-link');
  if(link){
    hoveredLink=link;
    menu.classList.add('hovering');
    moveIndicator(link);
    links.forEach(item=>item.classList.toggle('hover',item===link));
  }
});
menu.addEventListener('focusout',event=>{
  if(!menu.contains(event.relatedTarget)){
    hoveredLink=null;
    menu.classList.remove('hovering');
    links.forEach(item=>item.classList.remove('hover'));
    moveIndicator(document.querySelector('.nav-link.ativo'));
  }
});
function goToSection(selector){
  const target=document.querySelector(selector);
  if(!target)return;
  const y=target.getBoundingClientRect().top+window.scrollY-header.offsetHeight+2;
  window.scrollTo({top:Math.max(0,y),behavior:'smooth'});
}

// Enquanto o clique num link está rolando a página até a seção, o indicador
// não pode ser recalculado pelo scroll — senão ele briga consigo mesmo no meio
// do caminho e o movimento fica travado. Trava temporária até a rolagem acabar.
let navBloqueada=false;
let navBloqueioTimer=null;
function bloquearNavDuranteScroll(){
  navBloqueada=true;
  clearTimeout(navBloqueioTimer);
  const liberar=()=>{navBloqueada=false;window.removeEventListener('scrollend',liberar)};
  window.addEventListener('scrollend',liberar,{once:true});
  navBloqueioTimer=setTimeout(liberar,900); // reserva para navegadores sem 'scrollend'
}

links.forEach(link=>link.addEventListener('click',event=>{
  event.preventDefault();
  const href=link.getAttribute('href');
  setActive(link);
  bloquearNavDuranteScroll();
  if(href==='#inicio') window.scrollTo({top:0,behavior:'smooth'});
  else goToSection(href);
  header.classList.remove('menu-aberto');
  menuButton?.setAttribute('aria-expanded','false');
}));

function closeMobileMenu(){
  header.classList.remove('menu-aberto');
  menuButton?.setAttribute('aria-expanded','false');
}
menuButton?.addEventListener('click',event=>{
  event.stopPropagation();
  const opened=header.classList.toggle('menu-aberto');
  menuButton.setAttribute('aria-expanded',String(opened));
});
document.addEventListener('click',event=>{
  if(header.classList.contains('menu-aberto')&&!menu.contains(event.target)&&!menuButton.contains(event.target))closeMobileMenu();
});

// ===== Carrossel de procedimentos =====
const carousel=document.querySelector('[data-carousel]');
const viewport=carousel?.querySelector('.carousel-viewport');
const track=carousel?.querySelector('.carousel-track');
const cards=[...(carousel?.querySelectorAll('.procedure-card')||[])];
const prevButton=carousel?.querySelector('.carousel-arrow.prev');
const nextButton=carousel?.querySelector('.carousel-arrow.next');
const dotsBox=carousel?.querySelector('.carousel-dots');
let dots=[];
let carouselIndex=0;
let dragStartX=0;
let dragStartY=0;
let dragCurrentX=0;
let dragging=false;
let dragMoved=false;
let dragPointerType='mouse';

function cardStep(){
  if(!cards[0])return 0;
  const gap=parseFloat(getComputedStyle(track).gap)||24;
  return cards[0].getBoundingClientRect().width+gap;
}
// Posição do trilho: o primeiro card fica alinhado à esquerda, com o
// respiro padrão da página (a margem lateral do site); cada card seguinte
// para com o centro dele no centro da tela, com os vizinhos espiando dos
// lados e as bordas da tela respirando.
function cardCenterX(card){
  const pad=parseFloat(getComputedStyle(viewport).paddingLeft)||0;
  return pad+card.offsetLeft+card.offsetWidth/2;
}
// Quanto o trilho pode andar no máximo.
// No desktop: o tanto para centralizar o último card.
// No celular (até 760px): o trilho só anda até o último card terminar a
// --respiro-fim (16px) da borda direita, igual aos prints — em vez de
// centralizar, ele "estaciona" no fim, com o card anterior espiando na
// esquerda. Os cards do meio continuam parando centralizados.
function maxTranslate(){
  if(!viewport||!cards.length)return 0;
  const last=cards[cards.length-1];
  const centrado=Math.max(0,cardCenterX(last)-viewport.clientWidth/2);
  if(viewport.clientWidth>760)return centrado;
  const respiroFim=parseFloat(getComputedStyle(viewport).paddingRight)||0;
  const fimTrilho=cardCenterX(last)+last.offsetWidth/2;
  const estacionado=Math.max(0,fimTrilho+respiroFim-viewport.clientWidth);
  return Math.min(centrado,estacionado);
}
// Uma bolinha por card: o índice é o próprio card.
function maxIndex(){return cards.length-1;}
function translateFor(index){
  if(!cards.length||index<=0)return 0;
  const card=cards[Math.min(index,cards.length-1)];
  return Math.min(Math.max(0,cardCenterX(card)-viewport.clientWidth/2),maxTranslate());
}

// As bolinhas são geradas pelo JS: uma por posição possível do carrossel,
// então acompanham sozinhas a quantidade de cards e o tamanho da tela.
function buildDots(){
  if(!dotsBox)return;
  const total=maxIndex()+1;
  if(dots.length===total)return;
  dotsBox.innerHTML='';
  dots=Array.from({length:total},(_,i)=>{
    const dot=document.createElement('button');
    dot.type='button';
    dot.className='dot';
    dot.setAttribute('aria-label',`Ir para a posição ${i+1} do carrossel`);
    dot.addEventListener('click',()=>goCarousel(i));
    dotsBox.appendChild(dot);
    return dot;
  });
}
function renderCarousel(animate=true){
  if(!track)return;
  wheelOffset=0;clearTimeout(wheelSnapTimer); // um clique/seta/resize cancela um gesto de roda em andamento
  carouselIndex=Math.max(0,Math.min(carouselIndex,maxIndex()));
  buildDots();
  track.style.transition=animate?'transform .52s cubic-bezier(.22,1,.36,1)':'none';
  track.style.transform=`translate3d(${-translateFor(carouselIndex)}px,0,0)`;
  dots.forEach((dot,i)=>{
    dot.classList.toggle('ativo',i===carouselIndex);
    dot.setAttribute('aria-current',i===carouselIndex?'true':'false');
  });
  if(prevButton)prevButton.disabled=carouselIndex===0;
  if(nextButton)nextButton.disabled=carouselIndex===maxIndex();
}
function goCarousel(index){carouselIndex=Math.max(0,Math.min(index,maxIndex()));renderCarousel(true)}
prevButton?.addEventListener('click',()=>goCarousel(carouselIndex-1));
nextButton?.addEventListener('click',()=>goCarousel(carouselIndex+1));

// ----- "Saiba mais": abre/fecha o texto do procedimento (um por vez) -----
function setDetalhe(card,abrir){
  card.classList.toggle('aberto',abrir);
  const btn=card.querySelector('.saiba-mais');
  if(!btn)return;
  btn.setAttribute('aria-expanded',String(abrir));
  const label=btn.querySelector('span');
  if(label)label.textContent=abrir?'Fechar':'Saiba mais';
}
cards.forEach(card=>{
  card.querySelector('.saiba-mais')?.addEventListener('click',()=>{
    const abrir=!card.classList.contains('aberto');
    cards.forEach(c=>setDetalhe(c,false));
    setDetalhe(card,abrir);
  });
});

// ----- Arrastar com mouse/dedo -----
// SEM "pointer capture": no celular, com touch-action:pan-y, o Chrome dispara
// "lostpointercapture" logo no primeiro movimento depois de setPointerCapture
// — e o nosso handler de lostpointercapture encerrava o arrasto no meio,
// então o dedo nunca movia o carrossel. Sem a captura, os pointermoves
// continuam chegando pelo borbulhamento enquanto o dedo está no carrossel.
viewport?.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(e.target.closest('.procedure-detalhe'))return; // deixa o texto rolar sem arrastar o carrossel
  dragging=true;dragMoved=false;dragStartX=e.clientX;dragCurrentX=e.clientX;dragStartY=e.clientY;
  dragPointerType=e.pointerType||'mouse';
});
viewport?.addEventListener('pointermove',e=>{
  if(!dragging)return;
  dragCurrentX=e.clientX;
  const delta=dragCurrentX-dragStartX;
  // Rolagem vertical no celular: se o dedo está descendo/subindo mais do que
  // indo para o lado, cancela o arrasto e deixa a página rolar normalmente.
  if(!dragMoved&&Math.abs(e.clientY-dragStartY)>Math.abs(delta)&&Math.abs(e.clientY-dragStartY)>10){dragging=false;return;}
  if(!dragMoved&&Math.abs(delta)>6){
    dragMoved=true;
    viewport.classList.add('is-dragging');
    track.style.transition='none';
  }
  if(dragMoved)track.style.transform=`translate3d(${-translateFor(carouselIndex)+delta}px,0,0)`;
});
function endDrag(cancelled){
  if(!dragging)return;
  dragging=false;viewport.classList.remove('is-dragging');
  const delta=dragCurrentX-dragStartX;
  const threshold=Math.min(110,Math.max(55,cardStep()*.18));
  if(dragMoved&&Math.abs(delta)>=threshold) carouselIndex += delta<0?1:-1;
  renderCarousel(true);
  // Depois de um cancelamento (o navegador tomou o gesto) nenhum clique vem
  // em seguida — e depois de um arrasto de DEDO também não: o navegador só
  // dispara clique para toques (tap), não para arrastos. Então limpa o
  // dragMoved nesses casos. Sem isso, o handler de clique engolia o próximo
  // toque nas setas/bolinhas ("setas não funcionam"). No arrasto de MOUSE o
  // clique sempre vem depois do pointerup, então deixa o dragMoved para o
  // handler de clique engolir só aquele clique (e não abrir "Saiba mais").
  if(cancelled||dragPointerType!=='mouse')dragMoved=false;
}
viewport?.addEventListener('pointerup',()=>endDrag(false));
viewport?.addEventListener('pointercancel',()=>endDrag(true));

// ----- Roda do mouse / gesto de dois dedos no touchpad -----
// O carrossel não é um contêiner de rolagem (o trilho anda por transform),
// então o gesto de dois dedos do touchpad — que chega como evento "wheel"
// com deltaX — não movia nada: a página só rolava na vertical. Este ouvinte
// traduz o deltaX em movimento do trilho e encaixa no card mais próximo
// quando o gesto termina. A roda vertical continua rolando a página.
let wheelOffset=0; // deslocamento livre em px, somado à posição do card atual
let wheelSnapTimer=null;
function applyWheelOffset(){
  if(!track)return;
  const base=translateFor(carouselIndex);
  const total=Math.max(0,Math.min(base+wheelOffset,maxTranslate()));
  track.style.transition='none';
  track.style.transform=`translate3d(${-total}px,0,0)`;
}
function snapAfterWheel(){
  wheelSnapTimer=null;
  if(!cards.length)return;
  const total=translateFor(carouselIndex)+wheelOffset;
  // Encaixa no card cujo centro está mais perto da posição atual do trilho.
  let best=0;let bestDist=Infinity;
  for(let i=0;i<cards.length;i++){
    const d=Math.abs(translateFor(i)-total);
    if(d<bestDist){bestDist=d;best=i;}
  }
  wheelOffset=0;
  goCarousel(best);
}
viewport?.addEventListener('wheel',e=>{
  if(!track||e.target.closest('.procedure-detalhe'))return; // painel aberto: deixa o texto rolar
  if(e.ctrlKey)return; // pinça/zoom do touchpad: deixa o navegador lidar
  const unit=e.deltaMode===1?16:(e.deltaMode===2?viewport.clientWidth:1);
  const dx=e.deltaX*unit;
  const dy=e.deltaY*unit;
  if(dx===0&&dy===0)return;
  // Gesto de dois dedos no touchpad: vale o eixo dominante, então o deslize
  // vertical do touchpad também rola o carrossel para o lado, igual à prévia.
  const delta=Math.abs(dx)>=Math.abs(dy)?dx:dy;
  const base=translateFor(carouselIndex);
  const atual=base+wheelOffset;
  // Já no limite nessa direção: não segura o evento e a página rola normal.
  if((delta>0&&atual>=maxTranslate())||(delta<0&&atual<=0))return;
  e.preventDefault();
  wheelOffset+=delta;
  // Trava o trilho dentro dos limites para não "soltar" além do fim.
  wheelOffset=Math.max(-base,Math.min(wheelOffset,maxTranslate()-base));
  applyWheelOffset();
  clearTimeout(wheelSnapTimer);
  wheelSnapTimer=setTimeout(snapAfterWheel,120);
},{passive:false});

// Evita que um arrasto horizontal acione links/botões acidentalmente.
carousel?.addEventListener('click',e=>{
  if(dragMoved){e.preventDefault();e.stopPropagation();dragMoved=false}
},true);

window.addEventListener('resize',()=>renderCarousel(false));
requestAnimationFrame(()=>renderCarousel(false));

document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){closeMobileMenu();cards.forEach(c=>setDetalhe(c,false));}
  if(event.key==='ArrowLeft' && document.activeElement?.closest('[data-carousel]'))goCarousel(carouselIndex-1);
  if(event.key==='ArrowRight' && document.activeElement?.closest('[data-carousel]'))goCarousel(carouselIndex+1);
});

const sectionIds=['inicio','servicos','sobre','contato'];
function updateNavByScroll(){
  if(navBloqueada)return;
  const scroll=window.scrollY;
  if(scroll<=40){setActive(links[0]);return;}
  const marker=scroll+header.offsetHeight+window.innerHeight*.28;
  let current='inicio';
  sectionIds.forEach(id=>{
    const section=document.getElementById(id);
    if(section&&section.offsetTop<=marker)current=id;
  });
  const link=links.find(x=>x.getAttribute('href')===`#${current}`);
  if(link)setActive(link);
}
let ticking=false;
window.addEventListener('scroll',()=>{
  if(!ticking){requestAnimationFrame(()=>{updateNavByScroll();ticking=false});ticking=true;}
},{passive:true});
window.addEventListener('resize',()=>moveIndicator(document.querySelector('.nav-link.ativo')));

const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('show');revealObserver.unobserve(entry.target)}
}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>revealObserver.observe(el));

// Ao carregar diretamente em #inicio, garante que a página começa realmente no topo.
if(location.hash==='#inicio'||!location.hash)window.scrollTo(0,0);
requestAnimationFrame(()=>{moveIndicator(document.querySelector('.nav-link.ativo')); updateNavByScroll();});
