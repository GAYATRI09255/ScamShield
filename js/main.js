/* Core engine: DOM refs, FX, audio, economy/XP, HUD, card rendering */
/* ---------- DOM REFS ---------- */
const grid = document.getElementById('grid');
const toast = document.getElementById('toast');
const toastText = document.getElementById('toastText');

const hudLevel = document.getElementById('hudLevel');
const hudLevelName = document.getElementById('hudLevelName');
const hudCoins = document.getElementById('hudCoins');
const hudXp = document.getElementById('hudXp');
const hudXpBar = document.getElementById('hudXpBar');
const hudIq = document.getElementById('hudIq');
const progressBar = document.getElementById('progressBar');
const progressLabel = document.getElementById('progressLabel');
const progressPct = document.getElementById('progressPct');

function showToast(msg, ms=2600){
  toastText.textContent = msg;
  toast.classList.add('show');
  clearTimeout(window._toastT);
  window._toastT = setTimeout(()=> toast.classList.remove('show'), ms);
}

function openOverlay(id){ document.getElementById(id).classList.add('show'); }
function closeOverlay(id){ document.getElementById(id).classList.remove('show'); }

document.querySelectorAll('[data-close]').forEach(btn=>{
  btn.addEventListener('click', ()=> closeOverlay(btn.getAttribute('data-close')));
});

/* close overlay when clicking the dark backdrop itself (not the panel) */
document.querySelectorAll('.overlay').forEach(ov=>{
  ov.addEventListener('click', (e)=>{
    if(e.target === ov) ov.classList.remove('show');
  });
});

/* ---------- FLOATING GAIN TEXT ---------- */
function floatGain(text, cls, x, y){
  const el = document.createElement('div');
  el.className = 'float-gain ' + cls;
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  document.body.appendChild(el);
  setTimeout(()=> el.remove(), 1200);
}

/* ---------- CONFETTI ---------- */
function fireConfetti(){
  const colors = ['#ff6b35','#3ddc97','#ffc857','#9d6bff','#ff4d5e'];
  const layer = document.getElementById('confettiLayer');
  for(let i=0;i<60;i++){
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    p.style.left = Math.random()*100 + 'vw';
    p.style.background = colors[Math.floor(Math.random()*colors.length)];
    p.style.animationDuration = (1.8 + Math.random()*1.4) + 's';
    p.style.transform = `rotate(${Math.random()*360}deg)`;
    layer.appendChild(p);
    setTimeout(()=> p.remove(), 3500);
  }
}

/* ============================================================
   AUDIO MANAGER — file-based sounds with WebAudio fallback
   ============================================================ */
const AudioManager = (function(){
  let _muted = false;
  const _cache = {};

  function _load(src){
    if(_cache[src]) return _cache[src];
    try{
      const audio = new Audio(src);
      audio.preload = 'auto';
      _cache[src] = audio;
      return audio;
    }catch(e){ return null; }
  }

  function play(src, volume){
    if(_muted) return;
    try{
      const base = _load(src);
      if(!base) return;
      // clone so rapid calls overlap cleanly
      const a = base.cloneNode();
      a.volume = (volume !== undefined) ? Math.min(1, Math.max(0, volume)) : 0.55;
      a.play().catch(()=>{});
    }catch(e){}
  }

  function isMuted(){ return _muted; }

  function toggleMute(){
    _muted = !_muted;
    const btn = document.getElementById('muteBtn');
    if(btn){
      btn.textContent = _muted ? '🔇' : '🔊';
      btn.classList.toggle('muted', _muted);
    }
    return _muted;
  }

  // preload key sounds as soon as possible
  function preload(){
    ['assets/sounds/ui_hover.wav','assets/sounds/ui_click.wav','assets/sounds/click_whoosh.mp3',
     'assets/sounds/success_ding.mp3','assets/sounds/error_buzz.mp3','assets/sounds/coin_collect.mp3',
     'assets/sounds/xp_gain.wav','assets/sounds/level_up_fanfare.mp3','assets/sounds/scanner_hum.mp3',
     'assets/sounds/futuristic_boot.mp3'].forEach(_load);
  }

  return { play, isMuted, toggleMute, preload };
})();

/* ---- visual FX helpers (shake, flash, sparkles) ---- */
function fxShake(el){
  if(!el) return;
  el.classList.remove('shake');
  void el.offsetWidth; // reflow to restart animation
  el.classList.add('shake');
  el.addEventListener('animationend', ()=> el.classList.remove('shake'), {once:true});
}

function fxFlash(color){
  color = color || 'rgba(61,220,151,0.18)';
  const div = document.createElement('div');
  div.className = 'screen-flash';
  div.style.background = color;
  document.body.appendChild(div);
  div.addEventListener('animationend', ()=> div.remove(), {once:true});
}

function fxSparkles(x, y, color){
  color = color || '#ffc857';
  for(let i = 0; i < 8; i++){
    const p = document.createElement('div');
    p.className = 'sparkle-particle';
    p.style.background = color;
    p.style.left = (x - 3) + 'px';
    p.style.top  = (y - 3) + 'px';
    const angle = (i / 8) * Math.PI * 2;
    const dist  = 28 + Math.random() * 30;
    p.style.setProperty('--sx', Math.cos(angle)*dist + 'px');
    p.style.setProperty('--sy', Math.sin(angle)*dist + 'px');
    p.style.animationDelay = (Math.random()*0.12) + 's';
    document.body.appendChild(p);
    p.addEventListener('animationend', ()=> p.remove(), {once:true});
  }
}

/* ---------- SOUND (tiny WebAudio beeps, no external files) ---------- */
let audioCtx = null;
function beep(freq=440, dur=0.12, type='sine', vol=0.05){
  try{
    if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.value = vol;
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.stop(audioCtx.currentTime + dur);
  }catch(e){}
}
function sfxCorrect(){ beep(740,0.12,'sine',0.06); setTimeout(()=>beep(980,0.14,'sine',0.06),90); }
function sfxWrong(){ beep(180,0.22,'sawtooth',0.05); }
function sfxCoin(){ beep(1200,0.08,'square',0.04); }
function sfxLevelUp(){ beep(523,0.15,'sine',0.07); setTimeout(()=>beep(659,0.15,'sine',0.07),130); setTimeout(()=>beep(784,0.22,'sine',0.08),260); }

/* ---------- ECONOMY / XP / IQ MUTATIONS ---------- */
function addCoins(delta, evt){

    state.coins = 999999;
    state.lifetimeCoins = 999999;

    if(evt){
        const rect = evt.target.getBoundingClientRect
            ? evt.target.getBoundingClientRect()
            : {left:window.innerWidth/2, top:window.innerHeight/2};

        floatGain(
            (delta>0?'+':'') + delta + ' 🪙',
            delta>0?'pos':'neg',
            rect.left,
            rect.top
        );
    }

    renderHud();
}
function addXp(delta){
  const prevLevel = levelForXp(state.xp).level;
  state.xp = Math.max(0, state.xp + delta);
  if(delta > 0) AudioManager.play('assets/sounds/xp_gain.wav', 0.4);
  const newLevelInfo = levelForXp(state.xp);
  state.level = newLevelInfo.level;
  renderHud();
  if(newLevelInfo.level > prevLevel){
    setTimeout(()=> triggerLevelUp(newLevelInfo), 500);
  }
}
function addScamIq(delta){
  state.scamIq = Math.min(100, Math.max(0, state.scamIq + delta));
  renderHud();
}

function triggerLevelUp(levelInfo){
  document.getElementById('levelUpIcon').textContent = levelInfo.icon;
  document.getElementById('levelUpTitle').textContent = `Level ${levelInfo.level} — ${levelInfo.name}`;
  document.getElementById('levelUpDesc').textContent = `You're getting sharper at spotting scams. Keep playing to unlock more scenarios.`;
  openOverlay('levelOverlay');
  fireConfetti();
  sfxLevelUp();
  AudioManager.play('assets/sounds/level_up_fanfare.mp3', 0.7);
  fxFlash('rgba(255,107,53,0.18)');
  saveState();
  checkAchievements();
}

/* ---------- HUD RENDER ---------- */
function renderHud(){
  const lvl = levelForXp(state.xp);
  const next = nextLevelInfo(state.xp);
  hudLevel.textContent = lvl.level;
  hudLevelName.textContent = lvl.name;
  hudCoins.textContent = state.coins;
  hudXp.textContent = state.xp;
  hudIq.textContent = state.scamIq;
  if(next){
    const span = next.xpNeeded - lvl.xpNeeded;
    const prog = Math.min(100, Math.max(0, ((state.xp - lvl.xpNeeded) / span) * 100));
    hudXpBar.style.width = prog + '%';
  } else {
    hudXpBar.style.width = '100%';
  }
  saveState();
}

/* ---------- UNLOCK COST LOOKUP ---------- */
function isUnlocked(id){ return state.unlocked.includes(id); }
function isCompleted(id){ return state.completed.includes(id); }

/* ---------- PROGRESS STRIP ---------- */
function renderProgress(){
  const total = scenarios.length;
  const done = state.completed.length;
  const pct = Math.round((done/total)*100);
  progressBar.style.width = pct + '%';
  progressLabel.textContent = `${done} / ${total} scenarios completed`;
  progressPct.textContent = pct + '%';
}

/* ---------- CARD RENDER ---------- */
function renderCards(){
  grid.innerHTML = '';
  scenarios.forEach((s, i) => {
    const unlocked = isUnlocked(s.id);
    const done = isCompleted(s.id);
    const card = document.createElement('div');
    card.className = 'card' + (unlocked ? '' : ' locked');
    card.style.animationDelay = (i * 0.05) + 's';

    const footHtml = unlocked
      ? `<div class="card-foot"><span>${done ? 'Replay simulation' : 'Start simulation'}</span><span class="arrow">→</span></div>`
      : `<div class="lock-badge"><span class="ic">🔒</span> ${s.cost > 0 ? s.cost + ' 🪙 to unlock' : 'Locked'}</div>`;

    card.innerHTML = `
      ${done ? '<div class="done-badge">✓ Done</div>' : ''}
      <div class="card-top">
        <div class="icon-box">${s.icon}</div>
        <div class="risk ${s.risk}">${riskLabel[s.risk]}</div>
      </div>
      <h3>${s.name}</h3>
      <p>${s.desc}</p>
      ${footHtml}
    `;
    card.addEventListener('click', () => handleCardClick(s));
    grid.appendChild(card);
  });
  renderProgress();
}
let currentScenario = null;

function handleCardClick(s){

    // Save current scenario
    currentScenario = s.id;

    console.log("Current Scenario:", currentScenario);

    if(isUnlocked(s.id)){

        if(s.id === "chat"){

            waSimStart(s);

        }else if(s.id === "aicall"){

            startAiVoiceCall(s);

        }else if(s.id === "invest"){

            tradeSimStart(s);

        }else{

            openSimulation(s);

        }

    }else{

        promptUnlock(s);

    }

}

