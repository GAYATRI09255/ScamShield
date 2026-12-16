/* Learning: WhatsApp sim, chat engine, quizzes, completion, badges, achievements, leaderboard, daily, certificate */
/* ============================================================
   PHASE 1 — FULLSCREEN WHATSAPP SIMULATOR (Chat/SMS Scam shell)
   Infrastructure ONLY: lockscreen -> notification -> unlock -> WhatsApp UI -> close.
   No chat content, quiz, XP, sounds, or analysis logic lives here.
   All new identifiers are prefixed waSim* to avoid touching existing code.
   ============================================================ */
const waSimRootEl   = document.getElementById('waSimRoot');
const waSimLockEl   = document.getElementById('waSimLock');
const waSimAppEl    = document.getElementById('waSimApp');
const waSimNotifEl  = document.getElementById('waSimNotif');
const waSimUnlockIconEl = document.getElementById('waSimUnlockIcon');
const waSimDashboardEl  = document.querySelector('.wrap');

let waSimNotifTimer = null;

function waSimStart(s){
  // Reset to initial lockscreen state every time it opens
  waSimLockEl.classList.add('waSim-visible');
  waSimLockEl.classList.remove('waSim-unlocking');
  waSimAppEl.classList.remove('waSim-visible');
  waSimNotifEl.classList.remove('waSim-shown');
  waSimUnlockIconEl.classList.remove('waSim-bounce');
  waSimUnlockIconEl.style.opacity = 0;

  if(waSimDashboardEl) waSimDashboardEl.style.display = 'none';
  waSimRootEl.classList.add('waSim-active');
  waSimChatReset();
  waSimQuiz4Reset(); // PHASE 4: clear any leftover quiz screen state from a previous run

  // Notification slides down shortly after the lockscreen appears
  clearTimeout(waSimNotifTimer);
  waSimNotifTimer = setTimeout(()=>{
    waSimNotifEl.classList.add('waSim-shown');
  }, 900);

  waSimNotifEl.onclick = waSimUnlock;
}

function waSimUnlock(){
  waSimNotifEl.onclick = null;
  waSimNotifEl.classList.remove('waSim-shown');

  // Wallpaper zoom + blur clears, icon bounces, then WhatsApp opens
  waSimLockEl.classList.add('waSim-unlocking');
  waSimUnlockIconEl.classList.add('waSim-bounce');

  setTimeout(()=>{
    waSimLockEl.classList.remove('waSim-visible');
    waSimAppEl.classList.add('waSim-visible');
    waSimChatStart();
  }, 700);
}

function waSimClose(){
  waSimRootEl.classList.remove('waSim-active');
  if(waSimDashboardEl) waSimDashboardEl.style.display = '';
  clearTimeout(waSimNotifTimer);
  waSimChatReset();
  waSimQuiz4Reset(); // PHASE 4: hide/clear the quiz screen so it doesn't flash on next open
}

document.getElementById('waSimCloseBtn').addEventListener('click', waSimClose);

/* ============================================================
   PHASE 2 — EDUCATIONAL CHAT ENGINE (inside Fullscreen WhatsApp Sim)
   Self-contained. Only touches #waSimChatScroll / waSim-wa-status.
   Does NOT touch XP, coins, badges, leaderboard, achievements,
   quiz, sounds, or confetti.
   ============================================================ */

const waSimChatScrollEl = document.getElementById('waSimChatScroll');
const waSimChatWarnEl   = document.getElementById('waSimChatWarn');
const waSimChatWarnTextEl = document.getElementById('waSimChatWarnText');
const waSimWaStatusEl   = document.querySelector('#waSimApp .waSim-wa-status');

document.getElementById('waSimChatWarnClose').addEventListener('click', ()=>{
  waSimChatWarnEl.classList.remove('waSimChat-show');
});

/* ---------- CONVERSATION SCRIPT ---------- */
/*
  REALISTIC WhatsApp-style Bank KYC Scam — 8 to 12 minute experience
  ─────────────────────────────────────────────────────────────────────
  Stage 1: Introduction (friendly greeting, no alarm)
  Stage 2: Small talk & casual questions
  Stage 3: Trust building (drops names, reference numbers)
  Stage 4: Reason for contacting — framed as helpful
  Stage 5: Minor request (just confirm your name/city)
  Stage 6: Escalation (KYC issue "found")
  Stage 7: Scam attempt (OTP / link / account details)
  Stage 8: Educational summary
*/
const waSimChatScript = [

  /* ── STAGE 1: Introduction ────────────────────────────────── */
  { sender:'scammer', text:'Hello 🙏' },

  { sender:'scammer', text:'Am I speaking with the account holder?' ,
    replies:['Yes, who are you?', 'Maybe. What is this about?', 'Wrong number'],
    correct:['Yes, who are you?', 'Maybe. What is this about?'],
    feedbackBad:'Even "wrong number" can be a risky choice if you then stay in the conversation. The safe habit is to ask who they are \u2014 so you can verify before sharing anything.' },

  { sender:'scammer', text:'Good morning! I am Ramesh Kumar from the SBI Customer Care helpdesk. Ref ID: SBI/CC/2024/04471.' },

  { sender:'scammer', text:'Hope you are doing well today 😊' },

  /* ── STAGE 2: Small Talk ──────────────────────────────────── */
  { sender:'scammer', text:'Before I proceed, just to confirm — are you currently in a good location to speak? This is a routine account update call.' },

  { sender:'scammer', text:'No problem if you are busy, I can call again later. But our system has flagged your account for a periodic check and I just want to make sure everything is fine on your end.' ,
    replies:['I have a few minutes', 'What kind of check?', 'I am not interested'],
    correct:'What kind of check?',
    feedbackBad:'Saying "I have a few minutes" opens the door without asking questions first. Always ask what the call is about before engaging further. "Not interested" is actually safe here too!' },

  { sender:'scammer', text:'Of course! This is just a standard KYC (Know Your Customer) verification that RBI has made mandatory for all account holders. You must have received an SMS from SBIINB about it last week.' },

  { sender:'scammer', text:'Many customers ignored that message so our team is following up personally to help them complete it. We want to make sure your account remains active.' },

  { sender:'scammer', text:'Have you been using your SBI account recently — mobile banking, UPI, or any transfers?' ,
    replies:['Yes, regularly', 'Sometimes', 'I prefer not to say'],
    correct:'I prefer not to say',
    feedbackBad:'Confirming that you use mobile banking or UPI tells the scammer exactly what services to target. Always be cautious about sharing account usage habits with unverified callers.' },

  { sender:'scammer', text:'That is great! Active users are actually less likely to face issues. You seem to be a responsible account holder.' },

  /* ── STAGE 3: Trust Building ──────────────────────────────── */
  { sender:'scammer', text:'Just for your peace of mind \u2014 our helpdesk number is 1800-11-2211. You can call back and verify my employee ID: EMP/SBI/CC/7734 if you wish.' },

  { sender:'scammer', text:'We operate Monday to Saturday, 9 AM to 6 PM. This call is also being recorded for quality purposes.' },

  { sender:'scammer', text:'I will be completely transparent with you. Our system shows your account was opened in 2019, is that correct?',
    replies:['Yes, that sounds right', 'No', 'How do you know that?'],
    correct:'How do you know that?',
    feedbackBad:'Confirming account details — even something as simple as the year — gives scammers validation that they have the right person. The correct instinct is to ask how they obtained this information.' },

  { sender:'scammer', text:'Great. Our records do match. We have your branch listed as one of our Metro branches. That is why you were assigned to the premium helpdesk team.' },

  { sender:'scammer', text:'I will be honest with you — most customers I call today have very outdated KYC. But looking at your profile, it seems like a minor issue which we can resolve in just 2 minutes. Nothing to worry about 😊' },

  /* ── STAGE 4: Reason for Contacting ──────────────────────── */
  { sender:'system', text:'⏱ A few minutes into the conversation…' },

  { sender:'scammer', text:'Okay so here is the situation. As per the new RBI circular from this month, all customers must complete a digital KYC update. Customers who do not update by the end of this month may face a temporary transaction hold.' },

  { sender:'scammer', text:'This is not a block \u2014 just a precautionary freeze on UPI and net banking until the KYC is done. The branch process takes 7-10 working days but I can help you do it digitally right now in 2 minutes.' ,
    replies:['Okay, how does it work?', 'Can I just go to the branch?', 'Why not just send an email?'],
    correct:['Can I just go to the branch?', 'Why not just send an email?'],
    feedbackBad:'Asking "how does it work?" without first questioning why a phone agent needs to do this is a risk. Real KYC updates happen through the official SBI YONO app or a branch visit \u2014 never through a WhatsApp chat agent.' },

  { sender:'scammer', text:'You can absolutely go to the branch! But honestly the queue right now is 7-10 working days minimum. Digitally it takes 2 minutes and I am right here to guide you.' },

  { sender:'scammer', text:'Your choice completely. I just want to make things convenient for you 🙏' },

  /* ── STAGE 5: Minor Request ───────────────────────────────── */
  { sender:'scammer', text:'Alright, shall we begin? First I just need to confirm your full name as per your Aadhaar. Just your name \u2014 nothing else at this step.' ,
    replies:['Sure, my name is…', 'Why do you need my name?', 'I would rather not'],
    correct:['Why do you need my name?', 'I would rather not'],
    feedbackBad:'Never confirm personal information \u2014 even just your name \u2014 to an unverified caller. Scammers use small confirmations to build a profile and then request bigger details one step at a time.' },

  { sender:'scammer', text:'That is perfectly fine! I understand data privacy concerns. It is just to match what is on our system. But we can skip that and go directly to verification.' },

  { sender:'scammer', text:'Actually I can see your name on my screen anyway since your account is linked. I just needed your verbal confirmation as per our audit protocol. No issue at all.' },

  /* ── STAGE 6: Escalation ──────────────────────────────────── */
  { sender:'system', text:'⚠️ Notice how the conversation is becoming more urgent…' },

  { sender:'scammer', text:'Okay so I have just run the backend check on your account. There is a small discrepancy in the Aadhaar-PAN linkage that needs to be resolved.' },

  { sender:'scammer', text:'This is very common. About 40% of customers have this issue. If it is not resolved before midnight tonight the system will automatically flag your account and UPI payments will be on hold for 72 hours.' },

  { sender:'scammer', text:'I do not want that to happen to you, especially on a working day. I can resolve this right now.' ,
    replies:['Okay, what do I need to do?', 'This sounds fake', 'I will check with my bank directly'],
    correct:['This sounds fake', 'I will check with my bank directly'],
    feedbackBad:'Notice the tactics used: fake deadline ("tonight"), fake statistics ("40% of customers"), and a manufactured sense of urgency. These are classic scammer pressure techniques designed to make you stop thinking and start acting.' },

  { sender:'scammer', text:'I understand your concern! That is the smart thing to think. But sir, I assure you this is legitimate. I gave you my employee ID at the beginning. And the RBI circular is public \u2014 you can Google "RBI KYC circular 2024".' },

  { sender:'scammer', text:'I just need you to open your SBI YONO app right now and I will guide you step by step. It will take 90 seconds maximum.' ,
    replies:['Okay, app is open', 'I do not have the app', 'I will call SBI myself first'],
    correct:'I will call SBI myself first',
    feedbackBad:'Opening your banking app while being guided by an unverified stranger on the phone is extremely dangerous. They can instruct you to navigate to screens that transfer money or share OTPs. Always hang up and call the bank yourself using the number on the back of your card.' },

  /* ── STAGE 7: Scam Attempt ────────────────────────────────── */
  { sender:'system', text:'🚨 This is where the scam goes live. Pay close attention.' },

  { sender:'scammer', text:'Perfect. Now on the YONO app home screen, please tap on "Profile" and then "Security Settings". Can you see that?' },

  { sender:'scammer', text:'Now the system will send an OTP to your registered mobile number for authentication. This is the standard bank verification process. Please read me the OTP once you receive it.' ,
    replies:['Okay, I got the OTP, it is…', 'I will NEVER share my OTP with anyone', 'Why does a bank agent need my OTP?'],
    correct:['I will NEVER share my OTP with anyone', 'Why does a bank agent need my OTP?'],
    feedbackBad:'🚨 This is the moment of the scam! The OTP that just arrived on your phone is NOT for KYC verification \u2014 it is authorising a real transaction. Sharing it gives the scammer full control to transfer money from your account, change your password, or register a new device. NEVER share an OTP with anyone, even someone who sounds official.' },

  { sender:'scammer', text:'Sir, the OTP is just to authenticate that I am speaking with the real account holder. It is standard protocol. Without it I cannot proceed and your account will get flagged.' },

  { sender:'scammer', text:'I am a bank employee. I cannot misuse this. It is just a verification code. Please share it quickly before it expires.' ,
    replies:['Fine, here it is…', 'No. I am hanging up and calling SBI directly', 'This is a scam!'],
    correct:['No. I am hanging up and calling SBI directly', 'This is a scam!'],
    feedbackBad:'Any caller who pressures you to share an OTP quickly "before it expires" is 100% a scammer. Real bank employees are trained to NEVER ask for OTPs. Hanging up and calling the official SBI helpline (1800-11-2211 or the number on your card) is always the right move.' },

  /* ── STAGE 8: Educational Summary ────────────────────────── */
  { sender:'system', text:'🔍 Simulation complete. Here is what just happened.' },

  { sender:'summary', title:'🚩 Red Flags In This Conversation', items:[
      'Unsolicited contact claiming to be from your bank',
      'Fake employee ID and reference numbers to sound credible',
      'Manufactured urgency — "midnight deadline", "72-hour freeze"',
      'Fake RBI circular to add false authority',
      'Gradual escalation from small questions to sensitive requests',
      'Asking you to open your banking app while on the call',
      'Requesting an OTP — NO real bank ever does this',
      'Pressure to act quickly "before the OTP expires"'
    ] }
];

let waSimChatIndex = 0;
let waSimChatTimer = null;
let waSimChatActive = false;

function waSimChatReset(){
  clearTimeout(waSimChatTimer);
  waSimChatActive = false;
  waSimChatIndex = 0;
  if(waSimChatScrollEl) waSimChatScrollEl.innerHTML = '';
  if(waSimChatWarnEl) waSimChatWarnEl.classList.remove('waSimChat-show');
  if(waSimWaStatusEl) waSimWaStatusEl.textContent = 'online';
}

function waSimChatStart(){
  if(waSimChatActive) return; // avoid double-start
  waSimChatActive = true;
  const stamp = document.createElement('div');
  stamp.className = 'waSimChat-daystamp';
  stamp.textContent = 'TODAY';
  waSimChatScrollEl.appendChild(stamp);
  waSimChatTimer = setTimeout(waSimChatStep, 600);
}

function waSimChatScrollToBottom(){
  // PHASE 3: defer to next frame so layout (typewriter text growth, reply
  // buttons fading in) has settled before measuring scrollHeight.
  requestAnimationFrame(()=>{
    waSimChatScrollEl.scrollTop = waSimChatScrollEl.scrollHeight;
  });
}

function waSimChatStep(){
  if(waSimChatIndex >= waSimChatScript.length) return;
  const entry = waSimChatScript[waSimChatIndex];

  if(entry.sender === 'scammer'){
    waSimChatShowTyping(entry);
  } else if(entry.sender === 'system'){
    waSimChatRenderSystem(entry.text);
    waSimChatIndex++;
    waSimChatTimer = setTimeout(waSimChatStep, 500);
  } else if(entry.sender === 'summary'){
    waSimChatRenderSummary(entry);
    waSimChatIndex++;
    if(waSimWaStatusEl) waSimWaStatusEl.textContent = 'last seen today at 09:42 AM';
  }
}

function waSimChatShowTyping(entry){
  if(waSimWaStatusEl) waSimWaStatusEl.textContent = 'typing...';
  const row = document.createElement('div');
  row.className = 'waSimChat-row waSimChat-in';
  // PHASE 3: wrap the dot bubble with an "SBI Support is typing" label.
  row.innerHTML = `
    <div class="waSimChat3-typingrow">
      <span class="waSimChat3-typinglabel">SBI Support is typing</span>
      <div class="waSimChat-typingbubble"><span></span><span></span><span></span></div>
    </div>`;
  waSimChatScrollEl.appendChild(row);
  waSimChatScrollToBottom();

  // Realistic typing delay: short messages ~1.2s, long messages up to ~3.5s
  const msgLen = (entry.text || '').length;
  const typingDelay = Math.min(3500, Math.max(1200, msgLen * 18));

  waSimChatTimer = setTimeout(()=>{
    row.remove();
    if(waSimWaStatusEl) waSimWaStatusEl.textContent = 'online';
    waSimChatRenderScammerMessage(entry);
  }, typingDelay);
}

function waSimChatRenderScammerMessage(entry){
  const row = document.createElement('div');
  row.className = 'waSimChat-row waSimChat-in';
  row.innerHTML = `<div class="waSimChat-bubble"><span class="waSimChat-text"></span><span class="waSimChat-cursor"></span></div>`;
  waSimChatScrollEl.appendChild(row);
  waSimChatScrollToBottom();

  const textEl = row.querySelector('.waSimChat-text');
  const cursorEl = row.querySelector('.waSimChat-cursor');
  const full = entry.text;
  let i = 0;

  function typeChar(){
    if(i < full.length){
      textEl.textContent += full.charAt(i);
      i++;
      waSimChatScrollToBottom();
      waSimChatTimer = setTimeout(typeChar, 20);
    } else {
      cursorEl.remove();
      waSimChatIndex++;
      if(entry.replies){
        waSimChatRenderReplies(entry);
      } else {
        waSimChatTimer = setTimeout(waSimChatStep, 500);
      }
    }
  }
  typeChar();
}

function waSimChatRenderSystem(text){
  const row = document.createElement('div');
  row.className = 'waSimChat-daystamp';
  row.style.margin = '10px 0';
  row.textContent = text;
  waSimChatScrollEl.appendChild(row);
  waSimChatScrollToBottom();
}

function waSimChatRenderReplies(entry){
  const wrap = document.createElement('div');
  wrap.className = 'waSimChat-replies';
  entry.replies.forEach((label, idx)=>{
    const btn = document.createElement('button');
    btn.className = 'waSimChat-replybtn';
    btn.textContent = label;
    btn.style.animationDelay = (idx * 0.06) + 's';
    btn.addEventListener('click', ()=> waSimChatHandleReply(entry, label, wrap));
    wrap.appendChild(btn);
  });
  waSimChatScrollEl.appendChild(wrap);
  waSimChatScrollToBottom();
}

function waSimChatHandleReply(entry, label, wrap){
  // disable all buttons in this reply group
  wrap.querySelectorAll('.waSimChat-replybtn').forEach(b => b.disabled = true);

  // render the user's chosen reply as an outgoing bubble
  waSimChatRenderUserMessage(label);

  // evaluate correctness if this question has a graded answer;
  // incorrect choices show a warning popup but still continue the conversation
  if(entry.correct){
    const correctSet = Array.isArray(entry.correct) ? entry.correct : [entry.correct];
    const isCorrect = correctSet.includes(label);
    if(!isCorrect){
      waSimChatShowWarning(entry.feedbackBad || 'That choice carries some risk \u2014 take another look at the red flags above.');
    }
  }

  waSimChatTimer = setTimeout(waSimChatStep, 1100);
}

function waSimChatRenderUserMessage(text){
  const row = document.createElement('div');
  row.className = 'waSimChat-row waSimChat-out';
  row.innerHTML = `
    <div class="waSimChat-bubble">
      <span class="waSimChat-text">${text}</span>
      <div class="waSimChat-meta">
        <span class="waSimChat-time">09:42</span>
        <span class="waSimChat-ticks">\u2713\u2713</span>
      </div>
    </div>`;
  waSimChatScrollEl.appendChild(row);
  waSimChatScrollToBottom();

  const ticksEl = row.querySelector('.waSimChat-ticks');
  setTimeout(()=> ticksEl.classList.add('waSimChat-read'), 2000);
}

function waSimChatShowWarning(msg){
  waSimChatWarnTextEl.innerHTML = `<b>\u26a0\ufe0f Heads up:</b> ${msg}`;
  waSimChatWarnEl.classList.add('waSimChat-show');
}

function waSimChatRenderSummary(entry){
  const card = document.createElement('div');
  card.className = 'waSimChat-summary';
  card.innerHTML = `
    <h4>${entry.title}</h4>
    <ul>${entry.items.map(it => `<li><b>\u2713</b>${it}</li>`).join('')}</ul>
  `;
  waSimChatScrollEl.appendChild(card);
  waSimChatScrollToBottom();

  // PHASE 4: once the conversation truly ends (summary card shown),
  // give the user a moment to read it, then launch the Cyber IQ test.
  setTimeout(()=> waSimQuiz4Start(), 1600);
}

/* ============================================================
   PHASE 4 — POST-CONVERSATION CYBER IQ TEST
   Self-contained. Only touches #waSimQuiz4 / #waSimQuiz4Wrap and the
   waSim screen-visibility classes already used by Phase 1. Rewards are
   applied through the existing addXp/addCoins/addScamIq/saveState
   helpers — no new state shape, no changes to Phase 1/2/3 code.
   ============================================================ */
const waSimQuiz4ScreenEl = document.getElementById('waSimQuiz4');
const waSimQuiz4WrapEl   = document.getElementById('waSimQuiz4Wrap');

const waSimQuiz4Questions = [
  { q:'The scammer said "40% of customers have this KYC issue." Why did he say that?',
    options:['It was a genuine RBI statistic', 'To make the problem sound normal and non-threatening', 'To prove he had access to bank records', 'To comply with RBI disclosure rules'],
    correct:'To make the problem sound normal and non-threatening',
    explainGood:'Exactly right. Fake statistics like "40% of customers" are used to normalise the scam and lower your guard \u2014 if it happens to nearly everyone, it seems less suspicious.',
    explainBad:'That figure was invented. Scammers use fake statistics to make their story sound routine and credible, reducing your instinct to question them.' },

  { q:'The caller gave an employee ID (EMP/SBI/CC/7734) and a helpdesk number. What does this prove?',
    options:['He is a genuine SBI employee', 'Nothing \u2014 anyone can invent these details', 'His identity has been verified', 'The call is being recorded for compliance'],
    correct:'Nothing \u2014 anyone can invent these details',
    explainGood:'Correct. Employee IDs, reference numbers, and even helpdesk numbers are trivially easy to fake. The only verification that matters is one you initiate yourself \u2014 by calling the official number on the back of your card.',
    explainBad:'Those details are meaningless as proof. Any scammer can invent an employee ID or give you a number that connects to their own team. Always call the official number yourself.' },

  { q:'At what stage of the conversation did the scammer ask for the OTP?',
    options:['Right at the beginning', 'Only after building trust over many messages', 'When you asked him to', 'He never asked for the OTP'],
    correct:'Only after building trust over many messages',
    explainGood:'Exactly. The scammer spent many messages building rapport, creating fake urgency, and gaining your cooperation \u2014 then asked for the OTP only when you were most likely to comply. This gradual build-up is the hallmark of a sophisticated scam.',
    explainBad:'The OTP request came very late, after the scammer had spent many messages building trust, creating urgency, and making the request feel like a natural next step.' },

  { q:'The scammer asked you to open your YONO banking app while still on the call. Why is this dangerous?',
    options:['The app might crash', 'He can instruct you through screens that transfer money or share OTPs', 'It violates RBI rules to use apps during calls', 'It uses too much mobile data'],
    correct:'He can instruct you through screens that transfer money or share OTPs',
    explainGood:'Right. Once you open your banking app on instruction, the scammer directs you step-by-step toward screens that generate OTPs for actual money transfers \u2014 you end up authorising real transactions thinking it is KYC.',
    explainBad:'The real danger is that he can guide you toward transaction screens. The OTP you receive is not for KYC \u2014 it authorises a real money transfer from your account.' },

  { q:'What is the single safest action when an unknown caller asks for banking details?',
    options:['Ask for more proof before sharing', 'Hang up and call the official bank number yourself', 'Share only non-sensitive details like your name', 'Continue the conversation but say no to OTP'],
    correct:'Hang up and call the official bank number yourself',
    explainGood:'Perfect. Hanging up ends all risk immediately. Calling the official number (printed on your card or the bank website) lets you verify the claim independently without any influence from the suspicious caller.',
    explainBad:'Hanging up and calling the bank yourself is always the safest move. Continuing any part of the conversation while the caller has your attention keeps you vulnerable to further manipulation.' },
];

let waSimQuiz4Index = 0;
let waSimQuiz4Correct = 0;

function waSimQuiz4Reset(){
  waSimQuiz4Index = 0;
  waSimQuiz4Correct = 0;
  if(waSimQuiz4ScreenEl) waSimQuiz4ScreenEl.classList.remove('waSim-visible');
  if(waSimQuiz4WrapEl) waSimQuiz4WrapEl.innerHTML = '';
}

function waSimQuiz4Start(){
  waSimQuiz4Index = 0;
  waSimQuiz4Correct = 0;
  waSimAppEl.classList.remove('waSim-visible');
  waSimQuiz4ScreenEl.classList.add('waSim-visible');
  waSimQuiz4RenderQuestion();
}

function waSimQuiz4RenderQuestion(){
  const q = waSimQuiz4Questions[waSimQuiz4Index];
  const dots = waSimQuiz4Questions.map((_, i)=>{
    let cls = 'qp4-dot';
    if(i < waSimQuiz4Index) cls += ' done';
    else if(i === waSimQuiz4Index) cls += ' active';
    return `<div class="${cls}"></div>`;
  }).join('');

  waSimQuiz4WrapEl.innerHTML = `
    <div class="waSimQuiz4-head">
      <div class="icon">🧪</div>
      <h2>Cyber IQ Test</h2>
      <p>Question ${waSimQuiz4Index + 1} of ${waSimQuiz4Questions.length} \u2014 reflect on the conversation you just had.</p>
    </div>
    <div class="waSimQuiz4-progress">${dots}</div>
    <div class="waSimQuiz4-card">
      <div class="waSimQuiz4-q">${q.q}</div>
      <div class="waSimQuiz4-opts" id="waSimQuiz4Opts"></div>
    </div>
  `;

  const optsWrap = document.getElementById('waSimQuiz4Opts');
  q.options.forEach(label=>{
    const btn = document.createElement('button');
    btn.className = 'waSimQuiz4-optbtn';
    btn.textContent = label;
    btn.addEventListener('click', ()=> waSimQuiz4Answer(label, btn, optsWrap));
    optsWrap.appendChild(btn);
  });
}

function waSimQuiz4Answer(label, btnEl, optsWrap){
  const q = waSimQuiz4Questions[waSimQuiz4Index];
  const isCorrect = label === q.correct;
  if(isCorrect) waSimQuiz4Correct++;

  optsWrap.querySelectorAll('.waSimQuiz4-optbtn').forEach(b=>{
    b.disabled = true;
    if(b.textContent === q.correct) b.classList.add('correct');
    else if(b === btnEl) b.classList.add('wrong');
  });

  const fb = document.createElement('div');
  fb.className = 'waSimQuiz4-fb ' + (isCorrect ? 'good' : 'bad');
  fb.innerHTML = `<b>${isCorrect ? '✅ Correct.' : '❌ Not quite.'}</b> ${isCorrect ? q.explainGood : q.explainBad}`;
  optsWrap.parentNode.appendChild(fb);

  const nextBtn = document.createElement('button');
  nextBtn.className = 'waSimQuiz4-nextbtn';
  nextBtn.textContent = waSimQuiz4Index < waSimQuiz4Questions.length - 1 ? 'Next question' : 'See my Cyber IQ score';
  nextBtn.addEventListener('click', ()=>{
    waSimQuiz4Index++;
    if(waSimQuiz4Index < waSimQuiz4Questions.length){
      waSimQuiz4RenderQuestion();
    } else {
      waSimQuiz4Finish();
    }
  });
  fb.parentNode.appendChild(nextBtn);
}

function waSimQuiz4Finish(){
  const total = waSimQuiz4Questions.length;
  const pct = waSimQuiz4Correct / total;

  // Reward: XP scales with correct answers, small Scam IQ nudge either way,
  // and a one-time completion bonus the first time this scenario finishes.
  const xpReward = waSimQuiz4Correct * 15;
  const coinReward = waSimQuiz4Correct * 8;
  const iqDelta = Math.round((pct - 0.5) * 20); // -10..+10 depending on score

  const wasAlreadyDone = state.completed.includes('chat');
  if(!wasAlreadyDone) state.completed.push('chat');

  addXp(xpReward);
  addCoins(coinReward);
  addScamIq(iqDelta);
  state.quizScores['chat'] = waSimQuiz4Correct + '/' + total;
  saveState();
  renderCards();
  if(typeof checkBadges === 'function') checkBadges();
  if(typeof checkAchievements === 'function') checkAchievements();
  if(typeof fireConfetti === 'function' && pct >= 0.6) fireConfetti();

  const cyberIq = Math.round(pct * 100);
  const tier = pct >= 0.8 ? { label:'Scam-Proof', color:'#3ddc97' }
    : pct >= 0.5 ? { label:'Alert & Aware', color:'#ffc857' }
    : { label:'Needs Practice', color:'#ff4d5e' };

  const r = 65, circ = 2 * Math.PI * r;

  waSimQuiz4WrapEl.innerHTML = `
    <div class="waSimQuiz4-results">
      <div class="icon">🎯</div>
      <h2>Conversation Analysis Complete</h2>
      <div class="waSimQuiz4-ringwrap">
        <svg width="150" height="150" viewBox="0 0 150 150">
          <circle class="waSimQuiz4-ring-bg" cx="75" cy="75" r="${r}"></circle>
          <circle class="waSimQuiz4-ring-fg" id="waSimQuiz4Ring" cx="75" cy="75" r="${r}"
            stroke="${tier.color}" stroke-dasharray="${circ}" stroke-dashoffset="${circ}"></circle>
        </svg>
        <div class="waSimQuiz4-ring-center"><b>${cyberIq}</b><span>CYBER IQ</span></div>
      </div>
      <div class="waSimQuiz4-statgrid">
        <div class="waSimQuiz4-stat"><b>${waSimQuiz4Correct}/${total}</b><span>CORRECT</span></div>
        <div class="waSimQuiz4-stat"><b>+${xpReward}</b><span>XP EARNED</span></div>
        <div class="waSimQuiz4-stat"><b>+${coinReward} 🪙</b><span>COINS</span></div>
      </div>
      <p style="color:${tier.color}; font-size:13px; font-weight:700; margin-bottom:22px;">${tier.label}</p>
      <button class="waSimQuiz4-donebtn" id="waSimQuiz4DoneBtn">Done</button>
    </div>
  `;

  requestAnimationFrame(()=>{
    setTimeout(()=>{
      const ring = document.getElementById('waSimQuiz4Ring');
      if(ring) ring.style.strokeDashoffset = circ - (circ * pct);
    }, 80);
  });

  document.getElementById('waSimQuiz4DoneBtn').addEventListener('click', waSimClose);
}


/* ---------- UNLOCK FLOW ---------- */
let pendingUnlock = null;
function promptUnlock(s){
  pendingUnlock = s;
  document.getElementById('unlockIcon').textContent = s.icon;
  document.getElementById('unlockName').textContent = s.name;
  document.getElementById('unlockDesc').textContent = `Unlock ${s.name} to play this simulation and quiz.`;
  document.getElementById('unlockCost').textContent = s.cost;
  const buyBtn = document.getElementById('unlockBuyBtn');
  buyBtn.disabled = state.coins < s.cost;
  buyBtn.innerHTML = state.coins < s.cost
    ? `Not enough coins (need ${s.cost})`
    : `Unlock for ${s.cost} 🪙`;
  openOverlay('unlockOverlay');
}
document.getElementById('unlockBuyBtn').addEventListener('click', ()=>{
  if(!pendingUnlock) return;
  if(state.coins < pendingUnlock.cost) return;
  AudioManager.play('assets/sounds/click_whoosh.mp3', 0.5);
  addCoins(-pendingUnlock.cost);
  state.unlocked.push(pendingUnlock.id);
  saveState();
  closeOverlay('unlockOverlay');
  showToast(`Unlocked "${pendingUnlock.name}"! 🎉`);
  renderCards();
  const opened = pendingUnlock;
  pendingUnlock = null;
  setTimeout(()=> {
    if(opened.id === 'chat'){
      waSimStart(opened);
    } else if(opened.id === 'aicall'){
      startAiVoiceCall(opened);
    } else {
      openSimulation(opened);
    }
  }, 350);
});

/* ============================================================
   SIMULATION RUNNER
   ============================================================ */
const simBody = document.getElementById('simBody');
const simHeadIcon = document.getElementById('simHeadIcon');
const simHeadTitle = document.getElementById('simHeadTitle');
const simHeadSub = document.getElementById('simHeadSub');
document.getElementById('simClose').addEventListener('click', ()=> closeOverlay('simOverlay'));

let activeScenario = null;
let simStepIndex = 0;
let simSessionDelta = { coins:0, xp:0, iq:0 };

function openSimulation(s){
  activeScenario = s;
  simStepIndex = 0;
  simSessionDelta = { coins:0, xp:0, iq:0 };
  simHeadIcon.textContent = s.icon;
  simHeadTitle.textContent = s.name;
  simHeadSub.textContent = 'SIMULATION MODE — STEP 1 / ' + s.convo.filter(c=>c.type==='choice').length;
  simBody.innerHTML = '<div class="chat-thread" id="chatThread"></div>';
  AudioManager.play('assets/sounds/click_whoosh.mp3', 0.5);
  AudioManager.play('assets/sounds/scanner_hum.mp3', 0.3);
  openOverlay('simOverlay');
  advanceSim();
}

function advanceSim(){
  const thread = document.getElementById('chatThread');
  if(!thread) return;
  if(simStepIndex >= activeScenario.convo.length){
    return startQuiz(activeScenario);
  }
  const step = activeScenario.convo[simStepIndex];

  if(step.type === 'choice'){
    renderChoiceStep(step, thread);
    return;
  }

  // message step — show typing indicator first for scammer messages
  if(step.from === 'scammer'){
    const typingRow = document.createElement('div');
    typingRow.className = 'typing-row';
    typingRow.innerHTML = `<div class="msg-avatar">🎭</div><div class="typing-bubble"><span></span><span></span><span></span></div>`;
    thread.appendChild(typingRow);
    thread.scrollTop = thread.scrollHeight;
    setTimeout(()=>{
      typingRow.remove();
      renderMessageStep(step, thread);
      simStepIndex++;
      setTimeout(advanceSim, 450);
    }, 700);
  } else {
    renderMessageStep(step, thread);
    simStepIndex++;
    setTimeout(advanceSim, step.from==='system' ? 350 : 450);
  }
}

function renderMessageStep(step, thread){
  const row = document.createElement('div');
  if(step.from === 'system'){
    row.className = 'msg-row system';
    row.innerHTML = `<div class="msg-bubble">${step.text}</div>`;
  } else if(step.from === 'scammer'){
    row.className = 'msg-row scammer';
    row.innerHTML = `<div class="msg-avatar">🎭</div><div><div class="msg-sender">${step.sender||'Unknown'}</div><div class="msg-bubble">${step.text}</div></div>`;
  } else {
    row.className = 'msg-row user';
    row.innerHTML = `<div class="msg-avatar">🙂</div><div><div class="msg-bubble">${step.text}</div></div>`;
  }
  thread.appendChild(row);
  thread.scrollTop = thread.scrollHeight;
}

function renderChoiceStep(step, thread){
  const wrap = document.createElement('div');
  wrap.className = 'msg-row system';
  wrap.style.marginTop = '6px';
  wrap.innerHTML = `<div class="msg-bubble" style="border-style:solid; color:var(--text); font-family:'Archivo',sans-serif; font-size:13.5px; text-align:left;"><b>${step.prompt}</b></div>`;
  thread.appendChild(wrap);

  const stack = document.createElement('div');
  stack.className = 'choice-stack';
  const letters = ['A','B','C','D'];
  step.options.forEach((opt, idx)=>{
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.style.animationDelay = (idx*0.08)+'s';
    btn.innerHTML = `<span class="opt-letter">${letters[idx]}</span><span>${opt.label}</span>`;
    btn.addEventListener('click', (e)=> resolveChoice(opt, step, stack, e));
    stack.appendChild(btn);
  });
  thread.appendChild(stack);
  thread.scrollTop = thread.scrollHeight;
}

function resolveChoice(opt, step, stack, evt){
  // disable all buttons, mark correctness
  const buttons = stack.querySelectorAll('.choice-btn');
  buttons.forEach((b, idx)=>{
    b.disabled = true;
    const thisOpt = step.options[idx];
    if(thisOpt.id === opt.id){
      b.classList.add(thisOpt.correct ? 'correct' : 'wrong');
    } else if(thisOpt.correct){
      b.classList.add('correct'); // reveal the correct one too
    }
  });

  let coinDelta, xpDelta, iqDelta;
  if(opt.correct){
    coinDelta = 20; xpDelta = 10; iqDelta = 4;
    sfxCorrect();
    AudioManager.play('assets/sounds/success_ding.mp3', 0.6);
    fxFlash('rgba(61,220,151,0.15)');
    if(evt && evt.clientX) fxSparkles(evt.clientX, evt.clientY, '#3ddc97');
  } else {
    coinDelta = -10; xpDelta = 0; iqDelta = -6;
    sfxWrong();
    AudioManager.play('assets/sounds/error_buzz.mp3', 0.5);
    fxFlash('rgba(255,77,94,0.13)');
    if(evt && evt.target) fxShake(evt.target);
  }
  addCoins(coinDelta, evt);
  addXp(xpDelta);
  addScamIq(iqDelta);
  simSessionDelta.coins += coinDelta;
  simSessionDelta.xp += xpDelta;
  simSessionDelta.iq += iqDelta;

  const fb = document.createElement('div');
  fb.className = 'feedback-box ' + (opt.correct ? 'good' : 'bad');
  fb.innerHTML = `
    <div class="fb-head">${opt.correct ? '✅ Good call' : '⚠️ Risky move'}</div>
    <div>${opt.feedback}</div>
    <div class="fb-delta">
      <span style="color:${coinDelta>=0?'var(--green)':'var(--red)'}">${coinDelta>=0?'+':''}${coinDelta} coins</span>
      <span style="color:#b794ff">${xpDelta>0?'+':''}${xpDelta} XP</span>
      <span style="color:${iqDelta>=0?'var(--green)':'var(--red)'}">${iqDelta>=0?'+':''}${iqDelta} Scam IQ</span>
    </div>
  `;
  stack.parentNode.appendChild(fb);

  const nextBtn = document.createElement('button');
  nextBtn.className = 'sim-next-btn';
  nextBtn.textContent = 'Continue';
  nextBtn.addEventListener('click', ()=>{
    nextBtn.remove();
    simStepIndex++;
    const total = activeScenario.convo.filter(c=>c.type==='choice').length;
    const doneSoFar = activeScenario.convo.slice(0, simStepIndex).filter(c=>c.type==='choice').length;
    simHeadSub.textContent = `SIMULATION MODE — STEP ${Math.min(doneSoFar+1,total)} / ${total}`;
    advanceSim();
  });
  fb.parentNode.appendChild(nextBtn);
  const thread = document.getElementById('chatThread');
  thread.scrollTop = thread.scrollHeight;
}

/* ============================================================
   QUIZ ENGINE
   ============================================================ */
let quizIndex = 0;
let quizScenario = null;
let quizCorrectCount = 0;

function startQuiz(s){
  quizScenario = s;
  quizIndex = 0;
  quizCorrectCount = 0;
  simHeadSub.textContent = 'QUIZ TIME';
  renderQuizQuestion();
}

function renderQuizQuestion(){
  const q = quizScenario.quiz[quizIndex];
  const dots = quizScenario.quiz.map((_,i)=>{
    let cls = 'qp-dot';
    if(i < quizIndex) cls += ' done';
    else if(i === quizIndex) cls += ' active';
    return `<div class="${cls}"></div>`;
  }).join('');

  simBody.innerHTML = `
    <div class="quiz-progress">${dots}</div>
    <div class="quiz-q">Q${quizIndex+1}. ${q.q}</div>
    <div class="quiz-opts" id="quizOpts"></div>
  `;
  const optsWrap = document.getElementById('quizOpts');
  q.options.forEach((opt, idx)=>{
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.style.animationDelay = (idx*0.08)+'s';
    btn.innerHTML = `<span class="opt-letter">${['A','B','C'][idx]}</span><span>${opt.t}</span>`;
    btn.addEventListener('click', (e)=> resolveQuizAnswer(opt, q, optsWrap, e));
    optsWrap.appendChild(btn);
  });
}

function resolveQuizAnswer(opt, q, optsWrap, evt){
  const buttons = optsWrap.querySelectorAll('.choice-btn');
  buttons.forEach((b, idx)=>{
    b.disabled = true;
    const thisOpt = q.options[idx];
    if(thisOpt === opt){ b.classList.add(thisOpt.correct ? 'correct' : 'wrong'); }
    else if(thisOpt.correct){ b.classList.add('correct'); }
  });

  let coinDelta = 0;
  if(opt.correct){ coinDelta = 10; quizCorrectCount++; sfxCorrect(); addScamIq(2); AudioManager.play('assets/sounds/success_ding.mp3', 0.55); fxFlash('rgba(61,220,151,0.13)'); if(evt && evt.clientX) fxSparkles(evt.clientX, evt.clientY, '#3ddc97'); }
  else { sfxWrong(); addScamIq(-2); AudioManager.play('assets/sounds/error_buzz.mp3', 0.45); fxFlash('rgba(255,77,94,0.11)'); if(evt && evt.target) fxShake(evt.target); }
  if(coinDelta) addCoins(coinDelta, evt);

  const fb = document.createElement('div');
  fb.className = 'feedback-box ' + (opt.correct ? 'good' : 'bad');
  fb.innerHTML = `
    <div class="fb-head">${opt.correct ? '✅ Correct' : '❌ Not quite'}</div>
    <div>${q.explain}</div>
    <div class="fb-delta"><span style="color:${coinDelta>0?'var(--green)':'var(--muted)'}">${coinDelta>0?'+'+coinDelta+' coins':'+0 coins'}</span></div>
  `;
  optsWrap.parentNode.appendChild(fb);

  const nextBtn = document.createElement('button');
  nextBtn.className = 'sim-next-btn';
  nextBtn.textContent = quizIndex < quizScenario.quiz.length - 1 ? 'Next question' : 'See your results';
  nextBtn.addEventListener('click', ()=>{
    quizIndex++;
    if(quizIndex < quizScenario.quiz.length){
      renderQuizQuestion();
    } else {
      finishScenario();
    }
  });
  fb.parentNode.appendChild(nextBtn);
}

/* ============================================================
   SCENARIO COMPLETION + REPORT CARD
   ============================================================ */
function finishScenario(){
  const wasAlreadyDone = state.completed.includes(quizScenario.id);
  if(!wasAlreadyDone){
    state.completed.push(quizScenario.id);
  }
  state.quizScores[quizScenario.id] = quizCorrectCount + '/' + quizScenario.quiz.length;
  saveState();
  renderReportCard();
  renderCards();
  checkBadges();
  checkAchievements();
}

function tierForIq(iq){
  if(iq <= 30) return { label:'High Risk User', color:'var(--red)' };
  if(iq <= 60) return { label:'Average User', color:'var(--yellow)' };
  if(iq <= 80) return { label:'Safe User', color:'var(--green)' };
  return { label:'Scam Expert', color:'#9d6bff' };
}

function renderReportCard(){
  simHeadSub.textContent = 'SCENARIO COMPLETE';
  const tier = tierForIq(state.scamIq);
  const r = 70, circ = 2*Math.PI*r;
  const pct = state.scamIq/100;
  simBody.innerHTML = `
    <div class="report-card">
      <div class="report-ring-wrap">
        <svg width="160" height="160" viewBox="0 0 160 160">
          <circle class="ring-bg" cx="80" cy="80" r="${r}"></circle>
          <circle class="ring-fg" id="reportRing" cx="80" cy="80" r="${r}"
            stroke-dasharray="${circ}" stroke-dashoffset="${circ}" style="stroke:${tier.color}"></circle>
        </svg>
        <div class="report-ring-center"><b>${state.scamIq}</b><span>Scam IQ</span></div>
      </div>
      <div class="report-tier" style="color:${tier.color}; border:1px solid ${tier.color}66; background:${tier.color}14;">${tier.label}</div>
      <h3 style="margin-bottom:14px;">Scenario complete: ${activeScenario.name} 🎉</h3>
      <div class="report-grid">
        <div class="rg-item"><b>${simSessionDelta.coins>=0?'+':''}${simSessionDelta.coins}</b><span>Coins this run</span></div>
        <div class="rg-item"><b>+${simSessionDelta.xp}</b><span>XP earned</span></div>
        <div class="rg-item"><b>${quizCorrectCount}/${quizScenario.quiz.length}</b><span>Quiz correct</span></div>
      </div>
      <button class="sim-next-btn" id="reportContinueBtn">Back to scenarios</button>
    </div>
  `;
  setTimeout(()=>{
    const ring = document.getElementById('reportRing');
    if(ring) ring.style.strokeDashoffset = circ - (circ*pct);
  }, 80);
  document.getElementById('reportContinueBtn').addEventListener('click', ()=>{
    closeOverlay('simOverlay');
    maybeShowCertificatePrompt();
  });
  fireConfetti();
}

function maybeShowCertificatePrompt(){
  if(state.completed.length === scenarios.length){
    setTimeout(()=> { showToast('All scenarios complete! Your certificate is ready 🎓', 4000); }, 300);
  }
}

/* ============================================================
   BADGES
   ============================================================ */
function checkBadges(){
  let newlyEarned = [];
  BADGES.forEach(b=>{
    if(!state.badges.includes(b.id) && b.cond(state)){
      state.badges.push(b.id);
      newlyEarned.push(b);
    }
  });
  if(newlyEarned.length){
    saveState();
    newlyEarned.forEach((b,i)=> setTimeout(()=> showToast(`🏅 Badge earned: ${b.name}!`, 3200), i*600));
  }
}
function renderBadges(){
  const wrap = document.getElementById('badgeGrid');
  wrap.innerHTML = BADGES.map(b=>{
    const earned = state.badges.includes(b.id);
    return `<div class="badge-item ${earned?'earned':''}">
      <div class="bi-icon">${b.icon}</div>
      <div class="bi-name">${b.name}</div>
    </div>`;
  }).join('');
}

/* ============================================================
   ACHIEVEMENTS
   ============================================================ */
function checkAchievements(){
  let newlyEarned = [];
  ACHIEVEMENTS.forEach(a=>{
    if(!state.achievements.includes(a.id) && a.cond(state)){
      state.achievements.push(a.id);
      if(a.reward.coins) addCoins(a.reward.coins);
      if(a.reward.xp) addXp(a.reward.xp);
      newlyEarned.push(a);
    }
  });
  if(newlyEarned.length){
    saveState();
    newlyEarned.forEach((a,i)=> setTimeout(()=> showToast(`🏆 Achievement unlocked: ${a.name}!`, 3200), i*600));
  }
}
function renderAchievements(){
  const wrap = document.getElementById('achList');
  wrap.innerHTML = ACHIEVEMENTS.map(a=>{
    const done = state.achievements.includes(a.id);
    return `<div class="ach-row ${done?'done':''}">
      <div class="ach-icon">${a.icon}</div>
      <div class="ach-text"><b>${a.name}</b><span>${a.desc}</span></div>
      ${done ? '<div class="ach-check">✓</div>' : ''}
    </div>`;
  }).join('');
}

/* ============================================================
   LEADERBOARD
   ============================================================ */
function renderLeaderboard(){
  ensureLeaderboardSeed();
  saveLeaderboardEntry();
  let lb = [];
  try{ lb = JSON.parse(localStorage.getItem('scamShieldLeaderboard_v1') || '[]'); }catch(e){}
  lb.sort((a,b)=> b.xp - a.xp);
  const wrap = document.getElementById('lbList');
  wrap.innerHTML = lb.map((e, i)=>{
    const isMe = e.id === 'me';
    return `<div class="lb-row ${isMe?'me':''}">
      <div class="lb-rank">#${i+1}</div>
      <div class="lb-name">${e.name}${isMe?' (You)':''}</div>
      <div class="lb-stats">
        <span>🪙 ${e.coins}</span>
        <span>✨ ${e.xp} XP</span>
        <span>Lv ${e.level}</span>
        <span>IQ ${e.scamIq}</span>
      </div>
    </div>`;
  }).join('');
}

/* ============================================================
   DAILY REWARDS
   ============================================================ */
const DAILY_REWARDS = [20, 30, 50, 60, 75, 90, 120];
function dailyKey(d){ return d.toISOString().slice(0,10); }

function canClaimToday(){
  const today = dailyKey(new Date());
  return state.lastDailyClaim !== today;
}
function renderDaily(){
  const wrap = document.getElementById('dailyGrid');
  const claimBtn = document.getElementById('claimBtn');
  const dayInCycle = (state.dailyStreak % DAILY_REWARDS.length);
  wrap.innerHTML = DAILY_REWARDS.map((amt, i)=>{
    let cls = 'daily-day';
    if(i < dayInCycle) cls += ' claimed';
    if(i === dayInCycle) cls += ' today';
    return `<div class="${cls}">
      <div class="dd-coin">🪙</div>
      <b>+${amt}</b>
      <span>Day ${i+1}</span>
    </div>`;
  }).join('');
  const claimable = canClaimToday();
  claimBtn.disabled = !claimable;
  claimBtn.textContent = claimable ? `Claim today's reward (+${DAILY_REWARDS[dayInCycle]} 🪙)` : 'Already claimed today — come back tomorrow';
}
document.getElementById('claimBtn').addEventListener('click', ()=>{
  if(!canClaimToday()) return;
  const dayInCycle = (state.dailyStreak % DAILY_REWARDS.length);
  const amt = DAILY_REWARDS[dayInCycle];
  addCoins(amt);
  state.dailyStreak += 1;
  state.lastDailyClaim = dailyKey(new Date());
  saveState();
  AudioManager.play('assets/sounds/coin_collect.mp3', 0.65);
  fxFlash('rgba(255,200,87,0.15)');
  fxSparkles(window.innerWidth/2, window.innerHeight/2, '#ffc857');
  showToast(`Daily reward claimed: +${amt} coins! 🎁`);
  fireConfetti();
  renderDaily();
  checkAchievements();
});

/* ============================================================
   CERTIFICATE
   ============================================================ */
function renderCertificate(){
  const wrap = document.getElementById('certBody');
  const allDone = state.completed.length === scenarios.length;
  if(!allDone){
    wrap.innerHTML = `<p class="small-muted">Complete all ${scenarios.length} scam scenarios to unlock your "Certified Scam Awareness Champion" certificate. Progress: ${state.completed.length}/${scenarios.length}.</p>`;
    return;
  }
  const dateStr = new Date().toLocaleDateString('en-IN', { year:'numeric', month:'long', day:'numeric' });
  const lvl = levelForXp(state.xp);
  wrap.innerHTML = `
    <div class="cert">
      <div class="cert-seal">🛡️🎓</div>
      <div class="cert-title">Certified</div>
      <div class="cert-name">Scam Awareness Champion</div>
      <div class="cert-role">${state.name || 'Anonymous Agent'}</div>
      <div class="cert-stats">
        <div><b>${state.scamIq}</b><span>Scam IQ</span></div>
        <div><b>Lv ${lvl.level}</b><span>${lvl.name}</span></div>
        <div><b>${state.coins}</b><span>Coins</span></div>
      </div>
      <div class="cert-date">Completed on ${dateStr}</div>
    </div>
    <button class="cert-download" id="certDownloadBtn">Download as image</button>
  `;
  document.getElementById('certDownloadBtn').addEventListener('click', downloadCertificate);
}

function downloadCertificate(){
  // simple text-based fallback download (no external libs) — generates an SVG snapshot
  const lvl = levelForXp(state.xp);
  const dateStr = new Date().toLocaleDateString('en-IN', { year:'numeric', month:'long', day:'numeric' });
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="800" height="500">
    <rect width="800" height="500" fill="#0c0f15"/>
    <rect x="20" y="20" width="760" height="460" rx="18" fill="#11151c" stroke="#ff6b35" stroke-width="2"/>
    <text x="400" y="140" font-size="34" fill="#ffffff" text-anchor="middle" font-family="Georgia, serif">🛡️ Certified</text>
    <text x="400" y="190" font-size="40" fill="#ff6b35" text-anchor="middle" font-family="Georgia, serif" font-weight="bold">Scam Awareness Champion</text>
    <text x="400" y="230" font-size="22" fill="#8a93a3" text-anchor="middle" font-family="Georgia, serif">${(state.name || 'Anonymous Agent').replace(/[<>&]/g,'')}</text>
    <text x="220" y="320" font-size="26" fill="#3ddc97" text-anchor="middle" font-family="monospace">Scam IQ: ${state.scamIq}</text>
    <text x="400" y="320" font-size="26" fill="#ffc857" text-anchor="middle" font-family="monospace">Level: ${lvl.level}</text>
    <text x="580" y="320" font-size="26" fill="#9d6bff" text-anchor="middle" font-family="monospace">Coins: ${state.coins}</text>
    <text x="400" y="420" font-size="16" fill="#8a93a3" text-anchor="middle" font-family="monospace">Completed on ${dateStr}</text>
  </svg>`;
  const blob = new Blob([svg], {type:'image/svg+xml'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'scam-awareness-certificate.svg';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=> URL.revokeObjectURL(url), 1000);
}

/* ============================================================
   HUD BUTTON WIRING
   ============================================================ */
document.getElementById('btnDaily').addEventListener('click', ()=>{ AudioManager.play('assets/sounds/ui_click.wav', 0.4); renderDaily(); openOverlay('dailyOverlay'); });
document.getElementById('btnBadges').addEventListener('click', ()=>{ AudioManager.play('assets/sounds/ui_click.wav', 0.4); renderBadges(); openOverlay('badgesOverlay'); });
document.getElementById('btnAch').addEventListener('click', ()=>{ AudioManager.play('assets/sounds/ui_click.wav', 0.4); renderAchievements(); openOverlay('achOverlay'); });
document.getElementById('btnLeaderboard').addEventListener('click', ()=>{ AudioManager.play('assets/sounds/ui_click.wav', 0.4); renderLeaderboard(); openOverlay('lbOverlay'); });
document.getElementById('btnReset').addEventListener('click', ()=>{
  AudioManager.play('assets/sounds/ui_click.wav', 0.4);
  if(confirm('Reset all progress? Coins, XP, level, Scam IQ, unlocked scenarios, badges and achievements will be cleared.')){
    localStorage.removeItem(STORAGE_KEY);
    state = defaultState();
    saveState();
    renderHud();
    renderCards();
    showToast('Progress reset. Starting fresh!');
  }
});

/* ============================================================
   NAME ONBOARDING
   ============================================================ */
function maybeShowNamePrompt(){
  try {
    const legacyName = (localStorage.getItem('playerName') || '').trim();
    if(!state.name && legacyName){
      state.name = legacyName;
      saveState();
      return;
    }
  } catch(e){}

  /*
    This project already has a dedicated boot + login flow.
    Do not interrupt that flow with the secondary name overlay.
  */
  const loginScreenEl = document.getElementById('loginScreen');
  if(loginScreenEl) return;

  if(!state.name){
    openOverlay('nameOverlay');
  }
}
document.getElementById('nameSaveBtn').addEventListener('click', ()=>{
  AudioManager.play('assets/sounds/ui_click.wav', 0.45);
  const val = document.getElementById('nameInput').value.trim();
  state.name = val || 'Anonymous Agent';
  saveState();
  closeOverlay('nameOverlay');
  showToast(`Welcome, ${state.name}! Your training begins now.`);
});
document.getElementById('nameInput').addEventListener('keydown', (e)=>{
  if(e.key === 'Enter') document.getElementById('nameSaveBtn').click();
});

/* ============================================================
   CERTIFICATE ACCESS — add a footer button into existing footnote area
   ============================================================ */
function injectCertButton(){
  const footnote = document.querySelector('.footnote');
  if(!footnote) return;
  const btn = document.createElement('button');
  btn.className = 'hud-btn';
  btn.style.marginLeft = 'auto';
  btn.style.flexShrink = '0';
  btn.textContent = '🎓 Certificate';
  btn.addEventListener('click', ()=>{ renderCertificate(); openOverlay('certOverlay'); });
  footnote.appendChild(btn);
  footnote.style.flexWrap = 'wrap';
}

