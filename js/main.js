
/* main.js — Shared utilities (light theme) */

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.menu-toggle');
  const sidebar = document.querySelector('.sidebar');
  if (toggle && sidebar) {
    toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
    document.addEventListener('click', e => {
      if (!sidebar.contains(e.target) && !toggle.contains(e.target)) sidebar.classList.remove('open');
    });
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.style.animationPlayState = 'running'; observer.unobserve(entry.target); }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.fade-up').forEach(el => { el.style.animationPlayState = 'paused'; observer.observe(el); });
});

function copyCode(btn) {
  const pre = btn.closest('.code-wrap')?.querySelector('pre') || btn.closest('.annotated-block')?.querySelector('pre');
  if (!pre) return;
  navigator.clipboard.writeText(pre.textContent).then(() => {
    btn.classList.add('copied'); btn.textContent = '✓ Copied!';
    setTimeout(() => { btn.classList.remove('copied'); btn.textContent = 'Copy'; }, 2000);
  });
}

/* Light-theme neural network canvas */
function drawNeuralNetwork(canvasId, config) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const { layers=[3,5,5,2], nodeR=14 } = config || {};
  const W = canvas.width, H = canvas.height;
  const marginX = 60, usableW = W - marginX*2;
  const nodes = [];

  layers.forEach((count, li) => {
    const x = marginX + (li / (layers.length-1)) * usableW;
    const usableH = H - 60;
    const startY = 30 + (usableH - (count-1)*(usableH/(Math.max(...layers)+1)))/2;
    const step = count > 1 ? usableH/count : 0;
    for (let n = 0; n < count; n++) nodes.push({ x, y: startY+n*step, layer:li, active:0, id:nodes.length });
  });

  const conns = [];
  for (let i = 0; i < nodes.length; i++)
    for (let j = 0; j < nodes.length; j++)
      if (nodes[j].layer === nodes[i].layer+1) conns.push({from:i,to:j,active:0});

  let t=0, activeLayerIdx=-1, tick=0;
  const layerNames = ['Input',...layers.slice(1,-1).map((_,i)=>`Layer ${i+1}`),'Output'];
  const layerXs = layers.map((_,li) => marginX + (li/(layers.length-1))*usableW);

  function draw() {
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle='rgba(248,250,255,0.5)'; ctx.fillRect(0,0,W,H);

    conns.forEach(conn => {
      const a=nodes[conn.from],b=nodes[conn.to],isActive=conn.active>0;
      ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
      ctx.strokeStyle=isActive?`rgba(79,70,229,${conn.active*0.7})`:'rgba(203,213,225,0.6)';
      ctx.lineWidth=isActive?1.5:0.7; ctx.globalAlpha=1; ctx.stroke();
      if(conn.active>0)conn.active-=0.02;
    });

    nodes.forEach(node => {
      const glow=node.active;
      if(glow>0.2){
        const grad=ctx.createRadialGradient(node.x,node.y,0,node.x,node.y,nodeR*3);
        grad.addColorStop(0,`rgba(79,70,229,${glow*0.2})`); grad.addColorStop(1,'transparent');
        ctx.beginPath(); ctx.arc(node.x,node.y,nodeR*3,0,Math.PI*2); ctx.fillStyle=grad; ctx.fill();
      }
      ctx.beginPath(); ctx.arc(node.x,node.y,nodeR,0,Math.PI*2);
      ctx.fillStyle=glow>0.3?(node.layer%2===0?'#4f46e5':'#0891b2'):'#ffffff';
      ctx.strokeStyle=glow>0.3?(node.layer%2===0?'#4f46e5':'#0891b2'):'#c7d2e8';
      ctx.lineWidth=1.5; ctx.fill(); ctx.stroke();
      if(glow>0)node.active-=0.015;
    });

    layerXs.forEach((x,li)=>{
      ctx.fillStyle=li===activeLayerIdx?'#4f46e5':'#94a3b8';
      ctx.font='11px DM Sans,sans-serif'; ctx.textAlign='center';
      ctx.fillText(layerNames[li]||`L${li}`, x, H-8);
    });

    t+=0.03; tick++;
    if(tick%45===0){
      activeLayerIdx=(activeLayerIdx+1)%layers.length;
      nodes.forEach(node=>{ if(node.layer===activeLayerIdx){ node.active=1; conns.forEach(c=>{if(c.from===node.id)c.active=1;}); } });
    }
    requestAnimationFrame(draw);
  }
  draw();
}

/* Light-theme loss curve */
function drawLossCurve(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W=canvas.width, H=canvas.height;
  const pad={top:20,right:20,bottom:40,left:50};
  const plotW=W-pad.left-pad.right, plotH=H-pad.top-pad.bottom;
  const epochs=100; const losses=[];
  let l=2.4;
  for(let i=0;i<epochs;i++){ l*=(0.96+Math.random()*0.03); l=Math.max(0.15,l); losses.push(l); }
  let progress=0;

  function draw(){
    ctx.clearRect(0,0,W,H);
    const plotCount=Math.floor(progress*epochs);
    // Grid
    ctx.strokeStyle='rgba(226,232,240,0.8)'; ctx.lineWidth=1;
    for(let i=0;i<=5;i++){const y=pad.top+(plotH/5)*i; ctx.beginPath();ctx.moveTo(pad.left,y);ctx.lineTo(pad.left+plotW,y);ctx.stroke();}
    // Y labels
    ctx.fillStyle='#94a3b8'; ctx.font='11px JetBrains Mono,monospace'; ctx.textAlign='right';
    for(let i=0;i<=5;i++){const val=2.5-(2.5/5)*i; ctx.fillText(val.toFixed(1),pad.left-8,pad.top+(plotH/5)*i+4);}
    ctx.fillStyle='#64748b'; ctx.textAlign='center'; ctx.font='11px DM Sans,sans-serif';
    ctx.fillText('Training Steps',pad.left+plotW/2,H-4);
    if(plotCount>1){
      // Val loss (dashed)
      ctx.beginPath(); ctx.setLineDash([4,4]);
      losses.slice(0,plotCount).forEach((loss,i)=>{
        const x=pad.left+(i/(epochs-1))*plotW;
        const y=pad.top+plotH-(Math.min(loss*1.15,2.5)/2.5)*plotH;
        i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
      });
      ctx.strokeStyle='rgba(234,88,12,0.6)'; ctx.lineWidth=1.5; ctx.stroke(); ctx.setLineDash([]);
      // Train loss
      ctx.beginPath();
      losses.slice(0,plotCount).forEach((loss,i)=>{
        const x=pad.left+(i/(epochs-1))*plotW;
        const y=pad.top+plotH-(Math.min(loss,2.5)/2.5)*plotH;
        i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
      });
      ctx.strokeStyle='#4f46e5'; ctx.lineWidth=2.5; ctx.stroke();
      // Current point
      const li=plotCount-1;
      const lx=pad.left+(li/(epochs-1))*plotW;
      const ly=pad.top+plotH-(Math.min(losses[li],2.5)/2.5)*plotH;
      ctx.beginPath(); ctx.arc(lx,ly,5,0,Math.PI*2); ctx.fillStyle='#4f46e5'; ctx.fill();
    }
    // Legend
    ctx.fillStyle='#4f46e5'; ctx.fillRect(W-120,10,20,2);
    ctx.fillStyle='#0f172a'; ctx.font='11px DM Sans'; ctx.textAlign='left';
    ctx.fillText('Train Loss',W-96,14);
    ctx.strokeStyle='rgba(234,88,12,0.6)'; ctx.setLineDash([4,4]);
    ctx.beginPath();ctx.moveTo(W-120,28);ctx.lineTo(W-100,28);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#0f172a'; ctx.fillText('Val Loss',W-96,32);
    if(progress<1){progress+=0.008;requestAnimationFrame(draw);}
  }
  draw();
}

/* Light-theme attention heatmap */
function drawAttentionHeatmap(canvasId, tokens, weights) {
  const canvas = document.getElementById(canvasId);
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  const W=canvas.width,H=canvas.height,n=tokens.length;
  const cellW=(W-80)/n,cellH=(H-80)/n;
  ctx.clearRect(0,0,W,H);
  for(let i=0;i<n;i++){
    for(let j=0;j<n;j++){
      const w=weights[i][j];
      const x=70+j*cellW,y=30+i*cellH;
      ctx.fillStyle=`rgba(79,70,229,${w*0.85})`;
      ctx.fillRect(x+1,y+1,cellW-2,cellH-2);
      if(cellW>30){
        ctx.fillStyle=w>0.5?'rgba(255,255,255,0.95)':'rgba(15,23,42,0.7)';
        ctx.font=`${Math.min(cellW*0.28,11)}px JetBrains Mono`;
        ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(w.toFixed(2),x+cellW/2,y+cellH/2);
      }
    }
  }
  ctx.fillStyle='#475569'; ctx.font='11px DM Sans,sans-serif'; ctx.textAlign='center';
  tokens.forEach((tok,j)=>ctx.fillText(tok,70+j*cellW+cellW/2,22));
  ctx.textAlign='right';
  tokens.forEach((tok,i)=>ctx.fillText(tok,62,30+i*cellH+cellH/2+4));
  ctx.strokeStyle='rgba(226,232,240,0.9)'; ctx.lineWidth=0.5;
  for(let i=0;i<=n;i++){
    ctx.beginPath();ctx.moveTo(70+i*cellW,30);ctx.lineTo(70+i*cellW,30+n*cellH);ctx.stroke();
    ctx.beginPath();ctx.moveTo(70,30+i*cellH);ctx.lineTo(70+n*cellW,30+i*cellH);ctx.stroke();
  }
}