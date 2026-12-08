(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const smallScreen = matchMedia('(max-width: 800px)');
  const random = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
  const axes = (node,entropy,weight) => {node.style.fontVariationSettings = '"ENTP" '+entropy+', "wght" '+weight;};

  // Título e marca usam os mesmos desenhos e mudam em sincronia.
  const marks = all('.name').map(mark => {
    const letters=[];
    for (const line of mark.children) {
      const word=line.textContent;
      line.replaceChildren();
      for(const character of word) {
        const glyph=document.createElement('b');
        glyph.setAttribute('aria-hidden','true');glyph.textContent=character;line.append(glyph);letters.push(glyph);
      }
    }
    return letters;
  });
  function changeName(initial=false){
    for(let i=0;i<marks[0].length;i++){
      if(!initial && Math.random()>.34) continue;
      const entropy = reduced.matches ? 0 : random(0,initial ? 32 : 95);
      const weight = reduced.matches ? 140 : random(initial ? 123 : 100,153);
      marks.forEach(letters=>axes(letters[i],entropy,weight));
    }
  }
  let nameTimer;
  function refreshMotion(){
    clearInterval(nameTimer);
    changeName(true);
    if(!reduced.matches && !document.hidden)nameTimer=setInterval(() => changeName(), 1050);
  }
  refreshMotion();document.addEventListener('visibilitychange',refreshMotion);
  reduced.addEventListener('change', refreshMotion);

  const header = $('#site-header');
  let previousScroll = Math.max(0, window.scrollY);
  let pendingScroll = 0;
  const scrollThreshold = 6;
  document.documentElement.classList.add('has-scroll-nav');

  function updateHeader() {
    pendingScroll = 0;
    const currentScroll = Math.max(0, window.scrollY);
    const delta = currentScroll - previousScroll;
    if (Math.abs(delta) < scrollThreshold && currentScroll !== 0) return;
    if (currentScroll === 0 || delta !== 0) {
      header.classList.toggle('is-hidden', currentScroll > 0 && delta > 0);
    }
    previousScroll = currentScroll;
  }
  window.addEventListener('scroll', () => {
    if (!pendingScroll) pendingScroll = requestAnimationFrame(updateHeader);
  }, { passive: true });

  const field=$('#letters');
  function scatter(){
    field.replaceChildren();
    const positions = smallScreen.matches
      ? [[13,12],[36,8],[65,12],[86,8],[22,25],[51,23],[82,29],
         [12,36],[89,37],[13,63],[38,68],[65,64],[85,72],[24,79],[73,91],[90,88]]
      : [[9,13],[23,8],[37,17],[52,10],[66,16],[81,8],[91,17],
         [14,34],[27,30],[75,28],[88,37],[7,51],[20,51],[80,50],[94,55],
         [15,70],[31,67],[50,69],[68,66],[86,70],[8,89],[28,86],[71,86],[92,88]];
    const pool=Array.from('abcdefghijklmnopqrstuvwxyz');
    positions.forEach(([x,y])=>{
      const node=document.createElement('button'), char=pool.splice(random(0,pool.length-1),1)[0];
      node.type='button';node.className='loose';node.textContent=char;
      node.setAttribute('aria-label','Variar a letra '+char+'. Use as setas para mover.');
      let left=x+random(-3,3),top=y+random(-3,3),drag;
      function position(){left=Math.min(95,Math.max(5,left));top=Math.min(95,Math.max(5,top));node.style.left=left+'%';node.style.top=top+'%';}
      function change(){axes(node,random(18,100),random(80,151));node.style.setProperty('--angle',random(-55,55)+'deg');}
      node.style.setProperty('--size',random(23,49)/10+'vw');
      node.onpointerdown=e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,left,top,id:e.pointerId};node.setPointerCapture(e.pointerId);};
      node.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;left=drag.left+100*(e.clientX-drag.x)/field.clientWidth;top=drag.top+100*(e.clientY-drag.y)/field.clientHeight;position();};
      node.onlostpointercapture=()=>{drag=null};node.onclick=change;
      node.onkeydown=e=>{const d={ArrowUp:[0,-3],ArrowDown:[0,3],ArrowLeft:[-3,0],ArrowRight:[3,0]}[e.key];if(d){e.preventDefault();left+=d[0];top+=d[1];position();}};
      change();position();field.append(node);
    });
  }
  scatter();smallScreen.addEventListener('change',scatter);

  const sample=$('#sample'),select=$('#style'),size=$('#size'),leading=$('#leading');
  let customizedSize=false;
  for(const entropy of [0,100]){
    ['Regular','Medium','SemiBold','Bold','ExtraBold'].forEach((name,i)=>{
      const option=new Option((entropy?'Caos ':'')+name,entropy+','+(80+i*20));select.add(option);
    });
  }
  function fit(){
    sample.style.height='auto'; sample.style.height=sample.scrollHeight+2+'px';
  }
  function updateSample(){
    const [ent,weight]=select.value.split(',').map(Number);
    axes(sample,ent,weight);
    sample.style.fontSize=size.value+'px';sample.style.lineHeight=leading.value/100;
    size.setAttribute('aria-valuetext',size.value+' pixels');leading.setAttribute('aria-valuetext',leading.value+' por cento');
    fit();
  }
  function responsiveSample(){
    if(!customizedSize)size.value=Math.round(innerWidth*(smallScreen.matches ? .079 : .078));
    updateSample();
  }
  size.oninput=()=>{customizedSize=true;updateSample()};leading.oninput=updateSample;
  select.onchange=updateSample;sample.oninput=fit;
  responsiveSample();document.fonts.ready.then(fit);addEventListener('resize',responsiveSample);
  for(const button of all('[data-align]')){
    button.onclick=()=>{sample.style.textAlign=button.dataset.align;all('[data-align]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))};
  }
  for(const button of all('.papers button')){
    button.onclick=()=>{$('.tester').dataset.paper=button.dataset.paper;all('.papers button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))};
  }

  const data=window.ENTROPIA_GLYPHS;
  const catalog=[
    ['Maiúsculas',data.uppercase],['Minúsculas',data.lowercase],['Números',data.numbers],
    ['Maiúsculas acentuadas',data.accents.filter(g=>g.char!==g.char.toLowerCase())],
    ['Minúsculas e modificadores',data.accents.filter(g=>g.char===g.char.toLowerCase())],
    ['Pontuação',data.punctuation],['Marcas e espaços',[...data.marks,...data.spaces]]
  ];
  const grid=$('#grid'),viewer=$('#glyph'),ent=$('#entropy'),wght=$('#weight');
  let selected=data.uppercase[0],hover=null,pinnedButton;
  function representation(g){
    if(g.cp===32)return 'SP';if(g.cp===160)return 'NBSP';
    if(g.cp>=0x300&&g.cp<=0x36f)return '◌'+g.char;
    return g.char;
  }
  function paint(g,e,w){
    viewer.textContent=representation(g);
    viewer.classList.toggle('special',g.cp===32||g.cp===160);
    axes(viewer,e,w);
    $('#decimal').textContent=g.cp;$('#hex').textContent=g.code.slice(2);$('#entity').textContent='&#x'+g.cp.toString(16).toUpperCase()+';';
    ent.value=e;wght.value=w;
    $('output[for=entropy]').textContent=e;$('output[for=weight]').textContent=w;
  }
  let activeEntropy=0,activeWeight=80;
  for(const [label,glyphs] of catalog){
    const group=document.createElement('div');group.className='glyph-set';group.setAttribute('role','group');group.setAttribute('aria-label',label);
    for(const g of glyphs){
      const button=document.createElement('button');button.className='tile';button.type='button';
      button.textContent=representation(g);button.classList.toggle('space',g.cp===32||g.cp===160);
      button.setAttribute('aria-label',g.name+' '+g.code);button.setAttribute('aria-pressed',String(g===selected));if(g===selected)pinnedButton=button;
      button.onpointerenter=ev=>{if(ev.pointerType!=='mouse'||g===selected)return;hover=g;paint(g,random(0,100),random(80,160));};
      button.onpointerleave=()=>{if(hover===g){hover=null;paint(selected,activeEntropy,activeWeight);}};
      button.onclick=()=>{
        if(hover===g){activeEntropy=Number(ent.value);activeWeight=Number(wght.value);}
        selected=g;hover=null;pinnedButton.setAttribute('aria-pressed','false');pinnedButton=button;button.setAttribute('aria-pressed','true');paint(g,activeEntropy,activeWeight);
      };
      group.append(button);
    }
    grid.append(group);
  }
  function adjust(){hover=null;activeEntropy=Number(ent.value);activeWeight=Number(wght.value);paint(selected,activeEntropy,activeWeight);}
  ent.oninput=adjust;wght.oninput=adjust;paint(selected,0,80);
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){if(!reduced.matches)entry.target.classList.add('enter');observer.unobserve(entry.target);}}},{threshold:.06});
    all('.project h2,.columns>div,.glyphs h2,.info').forEach(node=>observer.observe(node));
  }
})();
