// ===== PixelForge Creative Studio - Main App =====

// --- Navigation ---
function navigateTo(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn[data-page]').forEach(b => b.classList.remove('active'));
  const page = document.getElementById('page-' + pageId);
  if (page) page.classList.add('active');
  const btn = document.querySelector(`.nav-btn[data-page="${pageId}"]`);
  if (btn) btn.classList.add('active');
  // Update topbar title
  const titles = { dashboard: 'Dashboard', design: 'Design Editor', video: 'Video Editor', ai: 'AI Image Studio', voice: 'Voice Lab', prompt: 'Prompt Studio', about: 'About Me', pro: 'Get Canva Pro' };
  const tb = document.getElementById('topbar-title');
  if (tb) tb.textContent = titles[pageId] || 'PixelForge';
  if (pageId === 'design') initCanvas();
}

// --- Toast Notifications ---
function showToast(type, message) {
  const c = document.getElementById('toast-container');
  const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<i class="fas ${icons[type]}"></i><span>${message}</span><button class="toast-close" onclick="this.parentElement.remove()">×</button>`;
  c.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 3500);
}

// --- Auth Modal ---
function openAuth(mode) {
  document.getElementById('auth-modal').classList.add('show');
  document.getElementById('auth-title').textContent = mode === 'login' ? 'Welcome Back' : 'Create Account';
  document.getElementById('auth-subtitle').textContent = mode === 'login' ? 'Sign in to your studio' : 'Join PixelForge today';
  document.getElementById('auth-name-group').style.display = mode === 'register' ? 'block' : 'none';
  document.getElementById('auth-submit-btn').textContent = mode === 'login' ? 'Sign In' : 'Create Account';
  document.getElementById('auth-toggle').innerHTML = mode === 'login'
    ? 'No account? <a onclick="openAuth(\'register\')">Sign up</a>'
    : 'Have an account? <a onclick="openAuth(\'login\')">Sign in</a>';
  document.getElementById('auth-modal').dataset.mode = mode;
}
function closeAuth() { document.getElementById('auth-modal').classList.remove('show'); }
function submitAuth(e) {
  e.preventDefault();
  const mode = document.getElementById('auth-modal').dataset.mode;
  showToast('success', mode === 'login' ? 'Signed in successfully!' : 'Account created!');
  closeAuth();
  document.getElementById('avatar-btn').textContent = 'U';
}

// --- Canvas (Fabric.js) ---
let fabricCanvas = null;
function initCanvas() {
  if (fabricCanvas) return;
  const el = document.getElementById('design-canvas');
  if (!el) return;
  if (typeof fabric === 'undefined') { setTimeout(initCanvas, 200); return; }
  fabricCanvas = new fabric.Canvas('design-canvas', { width: 800, height: 600, backgroundColor: '#ffffff' });
  fabricCanvas.renderAll();
}

function addText() {
  if (!fabricCanvas) return;
  const t = new fabric.IText('Double-click to edit', {
    left: 100, top: 100, fontSize: 32, fontFamily: 'Outfit',
    fill: '#1a1a2e', fontWeight: '600'
  });
  fabricCanvas.add(t).setActiveObject(t);
  showToast('info', 'Text added to canvas');
}

function addShape(type) {
  if (!fabricCanvas) return;
  let shape;
  if (type === 'rect') shape = new fabric.Rect({ left: 150, top: 150, width: 150, height: 100, fill: '#7c3aed', rx: 8, ry: 8 });
  else if (type === 'circle') shape = new fabric.Circle({ left: 200, top: 200, radius: 60, fill: '#06b6d4' });
  else if (type === 'triangle') shape = new fabric.Triangle({ left: 250, top: 150, width: 120, height: 100, fill: '#ec4899' });
  else if (type === 'star') {
    const points = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 50 : 25;
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      points.push({ x: Math.cos(angle) * r + 50, y: Math.sin(angle) * r + 50 });
    }
    shape = new fabric.Polygon(points, { left: 200, top: 200, fill: '#f59e0b' });
  }
  if (shape) { fabricCanvas.add(shape).setActiveObject(shape); showToast('info', 'Shape added'); }
}

function addImage() {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = 'image/*';
  input.onchange = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      fabric.Image.fromURL(ev.target.result, (img) => {
        img.scaleToWidth(300);
        fabricCanvas.add(img).setActiveObject(img);
        showToast('success', 'Image added to canvas');
      });
    };
    reader.readAsDataURL(file);
  };
  input.click();
}

function deleteSelected() {
  if (!fabricCanvas) return;
  const obj = fabricCanvas.getActiveObject();
  if (obj) { fabricCanvas.remove(obj); showToast('info', 'Object deleted'); }
}

function exportCanvas(format) {
  if (!fabricCanvas) return;
  let dataURL;
  if (format === 'png') dataURL = fabricCanvas.toDataURL({ format: 'png', quality: 1 });
  else dataURL = fabricCanvas.toDataURL({ format: 'jpeg', quality: 0.9 });
  const link = document.createElement('a');
  link.download = `pixelforge-design.${format}`;
  link.href = dataURL;
  link.click();
  showToast('success', `Exported as ${format.toUpperCase()}`);
}

function clearCanvas() {
  if (!fabricCanvas) return;
  fabricCanvas.clear();
  fabricCanvas.setBackgroundColor('#ffffff', fabricCanvas.renderAll.bind(fabricCanvas));
  showToast('info', 'Canvas cleared');
}

// --- AI Image Generator (Mock) ---
function generateAIImage() {
  const prompt = document.getElementById('ai-prompt').value.trim();
  if (!prompt) { showToast('error', 'Please enter a prompt'); return; }
  const btn = document.getElementById('btn-gen-img');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
  const grid = document.getElementById('ai-results');

  setTimeout(() => {
    // Mock: create colorful gradient placeholders
    const colors = [
      ['#7c3aed', '#06b6d4'], ['#ec4899', '#f59e0b'], ['#10b981', '#06b6d4'], ['#ef4444', '#7c3aed']
    ];
    let html = '';
    for (let i = 0; i < 4; i++) {
      html += `<div class="result-card">
        <div class="result-img" style="background:linear-gradient(135deg,${colors[i][0]},${colors[i][1]});display:flex;align-items:center;justify-content:center;aspect-ratio:1">
          <i class="fas fa-image" style="font-size:2.5rem;color:rgba(255,255,255,.3)"></i>
        </div>
        <div class="result-actions">
          <button onclick="showToast('success','Downloaded!')"><i class="fas fa-download"></i> Save</button>
          <button onclick="showToast('info','Added to canvas')"><i class="fas fa-plus"></i> Use</button>
        </div>
      </div>`;
    }
    grid.innerHTML = html;
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-wand-magic-sparkles"></i> Generate';
    showToast('success', '4 images generated!');
  }, 2500);
}

// --- Voice Lab (Mock TTS) ---
let selectedVoice = 'male-1';
function selectVoice(id) {
  selectedVoice = id;
  document.querySelectorAll('.voice-card').forEach(c => c.classList.remove('active'));
  document.querySelector(`.voice-card[data-voice="${id}"]`)?.classList.add('active');
}

function generateVoice() {
  const text = document.getElementById('voice-text').value.trim();
  if (!text) { showToast('error', 'Please enter text'); return; }
  const btn = document.getElementById('btn-gen-voice');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';

  setTimeout(() => {
    // Show mock waveform
    const player = document.getElementById('audio-player');
    player.style.display = 'flex';
    const waveform = document.getElementById('waveform');
    waveform.innerHTML = '';
    for (let i = 0; i < 60; i++) {
      const bar = document.createElement('div');
      bar.className = 'waveform-bar';
      bar.style.left = (i * 5) + 'px';
      bar.style.height = (Math.random() * 30 + 5) + 'px';
      waveform.appendChild(bar);
    }
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-microphone"></i> Generate Voice';
    showToast('success', 'Voice generated!');
  }, 2000);
}

let isPlaying = false;
function togglePlay() {
  isPlaying = !isPlaying;
  const btn = document.getElementById('play-btn');
  btn.innerHTML = isPlaying ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
  if (isPlaying) animateWaveform();
}

function animateWaveform() {
  if (!isPlaying) return;
  document.querySelectorAll('.waveform-bar').forEach(bar => {
    bar.style.height = (Math.random() * 30 + 5) + 'px';
  });
  requestAnimationFrame(() => setTimeout(animateWaveform, 100));
}

// --- Video Editor (Mock Timeline) ---
function addVideoClip() { showToast('info', 'Video clip added to timeline'); }
function addTextOverlay() { showToast('info', 'Text overlay added'); }
function exportVideo() { showToast('success', 'Video export started (mock)'); }

// --- Prompt Studio ---
const promptHistory = [];
function submitPrompt() {
  const prompt = document.getElementById('studio-prompt').value.trim();
  const target = document.querySelector('.style-chip.active')?.dataset.target || 'image';
  if (!prompt) { showToast('error', 'Enter a prompt first'); return; }
  promptHistory.unshift({ prompt, target, time: new Date().toLocaleTimeString() });
  renderPromptHistory();
  showToast('success', `Sent to ${target} generator!`);
  if (target === 'image') { document.getElementById('ai-prompt').value = prompt; navigateTo('ai'); generateAIImage(); }
  else if (target === 'voice') { document.getElementById('voice-text').value = prompt; navigateTo('voice'); }
}

function renderPromptHistory() {
  const list = document.getElementById('prompt-history');
  if (!list) return;
  list.innerHTML = promptHistory.map(p => `
    <div class="dash-card" style="padding:14px;margin-bottom:8px;cursor:default">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span style="font-size:.88rem">${p.prompt}</span>
        <span style="font-size:.75rem;color:var(--text-3)">${p.target} · ${p.time}</span>
      </div>
    </div>
  `).join('');
}

// --- Style chip selection ---
function selectStyle(el) {
  el.parentElement.querySelectorAll('.style-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
}

// --- Prompt suggestions ---
const suggestions = [
  'A futuristic city at sunset with neon lights',
  'A magical forest with glowing mushrooms',
  'Cyberpunk samurai in rain, digital art',
  'Cute robot chef making pasta, 3D render',
  'Ocean waves crashing on crystal cliffs',
  'Portrait of an astronaut in space, cinematic'
];
function fillSuggestion(idx) {
  const target = document.querySelector('.prompt-textarea:visible, .prompt-textarea');
  if (document.getElementById('studio-prompt')) document.getElementById('studio-prompt').value = suggestions[idx];
  else if (document.getElementById('ai-prompt')) document.getElementById('ai-prompt').value = suggestions[idx];
}

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
  // Hide loader
  setTimeout(() => { document.getElementById('loader')?.classList.add('hide'); setTimeout(() => document.getElementById('loader')?.remove(), 500); }, 1200);
  // Nav buttons
  document.querySelectorAll('.nav-btn[data-page]').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.page));
  });
  // Default page
  navigateTo('dashboard');
});
