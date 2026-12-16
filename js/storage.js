/* State persistence (localStorage) */
/* ---------- DEFAULT STATE ---------- */
function defaultState(){
  return {
    name: '',
    coins: 999999,
    lifetimeCoins: 999999,
    xp: 0,
    level: 1,
    scamIq: 50,
    unlocked: scenarios.map(s => s.id),
    completed: [],
    badges: [],
    achievements: [],
    dailyStreak: 0,
    lastDailyClaim: null,
    quizScores: {},
  };
}

const STORAGE_KEY = 'scamShieldState_v1';
let state = loadState();

function loadState(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return Object.assign(defaultState(), parsed);
  }catch(e){ return defaultState(); }
}
function saveState(){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }catch(e){}
  saveLeaderboardEntry();
}

function saveLeaderboardEntry(){
  try{
    const lb = JSON.parse(localStorage.getItem('scamShieldLeaderboard_v1') || '[]');
    const meIdx = lb.findIndex(e => e.id === 'me');
    const entry = { id:'me', name: state.name || 'You', coins: state.coins, xp: state.xp, level: state.level, scamIq: state.scamIq };
    if(meIdx >= 0) lb[meIdx] = entry; else lb.push(entry);
    localStorage.setItem('scamShieldLeaderboard_v1', JSON.stringify(lb));
  }catch(e){}
}

/* seed a few fictional comparison rows once, so leaderboard isn't empty on first run */
function ensureLeaderboardSeed(){
  try{
    let lb = JSON.parse(localStorage.getItem('scamShieldLeaderboard_v1') || '[]');
    const hasSeed = lb.some(e => e.id && e.id.indexOf('bot') === 0);
    if(!hasSeed){
      lb.push(
        { id:'bot1', name:'Aarav', coins:340, xp:210, level:3, scamIq:68 },
        { id:'bot2', name:'Diya',  coins:520, xp:340, level:4, scamIq:74 },
        { id:'bot3', name:'Rohan', coins:150, xp:80,  level:2, scamIq:55 }
      );
      localStorage.setItem('scamShieldLeaderboard_v1', JSON.stringify(lb));
    }
  }catch(e){}
}

