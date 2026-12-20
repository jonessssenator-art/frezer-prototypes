(() => {
  const dialog = document.querySelector('.plan-dialog');
  const view = dialog.querySelector('.drawing-viewport');
  const image = view.querySelector('img');
  const choices = [...dialog.querySelectorAll('[data-file]')];
  const controls = [...dialog.querySelectorAll('[data-step]')];
  const key = dialog.querySelector('.plan-key');
  let level = 0, drag;
  function zoom(next, x = view.clientWidth/2, y = view.clientHeight/2) {
    if (!image.naturalWidth || !dialog.open) return;
    level = Math.max(0, Math.min(5, next));
    const fit = Math.min(view.clientWidth/image.naturalWidth, view.clientHeight/image.naturalHeight);
    const scale = fit * 1.65 ** level;
    const rect = image.getBoundingClientRect(), box = view.getBoundingClientRect();
    image.style.width = Math.floor(image.naturalWidth * scale) + 'px';
    image.style.height = Math.floor(image.naturalHeight * scale) + 'px';
    view.scrollLeft = level ? (box.left+x-rect.left)/rect.width*image.width-x : 0;
    view.scrollTop = level ? (box.top+y-rect.top)/rect.height*image.height-y : 0;
    view.classList.toggle('zoomed',level>0);
    controls[0].disabled = level===0;
    controls[2].disabled = level===5;
  }
  function select(button) {
    choices.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    key.replaceChildren(...button.dataset.info.split('|').map(line=>{
      const [name,number] = line.split(' · ');
      const row=document.createElement('p');
      row.textContent=name;
      if(number) {
        const label=document.createElement('b');
        label.textContent=number;
        row.append(label);
      }
      return row;
    }));
    image.alt='Фрезер, '+button.textContent;
    image.src='shared/plans/'+button.dataset.file;
    view.style.background=button.dataset.file.endsWith('.png')?'white':'#242420';
    if(image.complete) zoom(0);
  }
  image.onload=()=>zoom(0);
  choices.forEach(button=>button.onclick=()=>select(button));
  controls.forEach(button=>button.onclick=()=>zoom(+button.dataset.step ? level+Number(button.dataset.step) : 0));
  document.querySelector('[data-open-plan]').addEventListener('click',()=>select(choices[0]));
  new ResizeObserver(()=>zoom(0)).observe(view);
  image.onpointerdown=e=>{
    if(e.pointerType!=='mouse'||e.button!==0) return;
    image.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,left:view.scrollLeft,top:view.scrollTop};
  };
  image.onpointermove=e=>{
    if(!drag||!level) return;
    view.scrollLeft=drag.left+drag.x-e.clientX;
    view.scrollTop=drag.top+drag.y-e.clientY;
  };
  image.onpointerup=image.onpointercancel=()=>{drag=null};
  image.onclick=e=>{
    if(level) return;
    const box=view.getBoundingClientRect();
    zoom(2,e.clientX-box.left,e.clientY-box.top);
  };
  if (location.hash === '#plan') document.querySelector('[data-open-plan]').click();
})();
