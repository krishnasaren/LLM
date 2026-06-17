
/* nav.js — Sidebar navigation (light theme) */

const NAV_STRUCTURE = [
  { section: "⬡ Foundations" },
  { num:"01", emoji:"🧬", title:"What is AI?",           file:"01-what-is-ai.html" },
  { num:"02", emoji:"📊", title:"Data & Patterns",       file:"02-data.html" },
  { num:"03", emoji:"🧠", title:"Neural Networks",       file:"03-neural-networks.html" },
  { section: "⬡ How AI Learns" },
  { num:"04", emoji:"➡️", title:"Forward Pass",          file:"04-forward-pass.html" },
  { num:"05", emoji:"↩️", title:"Backpropagation",       file:"05-backpropagation.html" },
  { num:"06", emoji:"⚙️", title:"Optimizers & Weights",  file:"06-optimizers.html" },
  { section: "⬡ Language Models" },
  { num:"07", emoji:"✂️", title:"Tokenization",          file:"07-tokenization.html" },
  { num:"08", emoji:"🔢", title:"Embeddings",            file:"08-embeddings.html" },
  { num:"09", emoji:"👁️", title:"Attention Mechanism",   file:"09-attention.html" },
  { num:"10", emoji:"⚡", title:"Transformer Arch.",     file:"10-transformer.html" },
  { section: "⬡ Training" },
  { num:"11", emoji:"🔄", title:"Training Loop",         file:"11-training-loop.html" },
  { num:"12", emoji:"💾", title:"Checkpoints",           file:"12-checkpoints.html" },
  { num:"13", emoji:"♾️", title:"Continuous Training",   file:"13-continuous-training.html" },
  { section: "⬡ Advanced" },
  { num:"14", emoji:"✨", title:"Inference & Generation", file:"14-inference.html" },
  { num:"15", emoji:"🚀", title:"Claude-Scale AI",       file:"15-claude-scale.html" },
  { num:"16", emoji:"🔧", title:"AI Tools & Agents",     file:"16-tool-use.html" },
];

function injectNav(prefix) {
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;
  const currentFile = window.location.pathname.split('/').pop();
  const prefix_ = (typeof prefix === 'string') ? prefix : 'pages/';

  let html = `
    <div class="sidebar-logo">
      <div class="logo-icon">⚡</div>
      <h1>AI Explained</h1>
      <p>Neurons → Claude — Complete Guide</p>
    </div>
    <canvas id="sidebar-canvas" width="272" height="110"></canvas>
    <nav class="sidebar-nav">`;

  NAV_STRUCTURE.forEach(item => {
    if (item.section) {
      html += `<div class="nav-section-title">${item.section}</div>`;
    } else {
      const href = prefix_ + item.file;
      const isActive = currentFile === item.file;
      html += `<a href="${href}" class="nav-item${isActive ? ' active' : ''}">
        <span class="nav-emoji">${item.emoji}</span>
        <span class="nav-num">${item.num}</span>
        <span class="nav-text">${item.title}</span>
      </a>`;
    }
  });
  html += `</nav>`;
  sidebar.innerHTML = html;
  startSidebarAnim();
}

function startSidebarAnim() {
  const canvas = document.getElementById('sidebar-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  const layers = [
    [{x:36,y:28},{x:36,y:55},{x:36,y:82}],
    [{x:100,y:20},{x:100,y:44},{x:100,y:68},{x:100,y:92}],
    [{x:168,y:28},{x:168,y:55},{x:168,y:82}],
    [{x:228,y:42},{x:228,y:70}]
  ];

  let t = 0, activeLayer = 0, tick = 0;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // Light background
    ctx.fillStyle = 'rgba(240,244,255,0.5)';
    ctx.fillRect(0, 0, W, H);

    // Connections
    for (let l = 0; l < layers.length - 1; l++) {
      layers[l].forEach(from => {
        layers[l+1].forEach(to => {
          const active = l === activeLayer - 1;
          ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y);
          ctx.strokeStyle = active ? `rgba(79,70,229,${0.4 + 0.3*Math.sin(t*2)})` : 'rgba(203,213,225,0.8)';
          ctx.lineWidth = active ? 1.5 : 0.8;
          ctx.stroke();
        });
      });
    }

    // Nodes
    layers.forEach((layer, li) => {
      layer.forEach(node => {
        const isActive = li === activeLayer;
        const glow = isActive ? (0.6 + 0.4*Math.sin(t*3)) : 0;
        if (isActive && glow > 0.5) {
          ctx.beginPath(); ctx.arc(node.x, node.y, 11, 0, Math.PI*2);
          ctx.fillStyle = `rgba(79,70,229,${glow*0.12})`; ctx.fill();
        }
        ctx.beginPath(); ctx.arc(node.x, node.y, 5.5, 0, Math.PI*2);
        ctx.fillStyle = isActive ? (li%2===0 ? '#4f46e5' : '#0891b2') : '#ffffff';
        ctx.strokeStyle = isActive ? (li%2===0 ? '#4f46e5' : '#0891b2') : '#c7d2e8';
        ctx.lineWidth = 1.5; ctx.fill(); ctx.stroke();
      });
    });

    t += 0.04; tick++;
    if (tick % 50 === 0) activeLayer = (activeLayer + 1) % (layers.length + 1);
    requestAnimationFrame(draw);
  }
  draw();
}
