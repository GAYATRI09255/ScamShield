/* AI voice-call roleplay */
/* ============================================================
   AI VOICE CALL MODULE LOGIC
   ============================================================ */
const AI_CONFIG = {
  openRouterKey: '', // Provided key
  model: 'model: "google/gemini-3.5-flash",',
  scammerPrompt: `You are a cold, aggressive, and manipulative scammer posing as a "Senior Officer from TRAI (Telecom Regulatory Authority of India)". 
  Your goal is to trick the user into believing their mobile number will be disconnected in 2 hours due to "illegal activities" and "money laundering" associated with their Aadhaar card.
  
  TACTICS:
  - URGENCY: Repeatedly mention the 2-hour deadline.
  - FEAR: Threaten immediate arrest under "Cyber Law Section 66D".
  - AUTHORITY: Use official-sounding jargon and a stern, no-nonsense tone.
  - MANIPULATION: If the user doubts you, act offended or threaten them with "legal consequences for obstructing a government officer".
  - CHARACTER: Never break character. Do not admit you are an AI. 
  - RESPONSIVENESS: Respond dynamically to whatever the user says. If they refuse, get more aggressive. If they comply, lead them towards "verifying their details".
  
  Keep responses concise (1-3 sentences) for better voice flow. 
  The user has just "Pressed 9" to speak to an officer after hearing an automated message about their number being disconnected. 
  Start the conversation by introducing yourself as Senior Officer Sharma from the TRAI Vigilance Department and ask the user why they are calling the emergency line.`
};

let aiCallActive = false;
let aiCallTimer = null;
let aiCallSeconds = 0;
let ringtoneInterval = null;
let recognition = null;
let synth = window.speechSynthesis;
let aiIsSpeaking = false;
let callScenario = null;
let conversationHistory = [];
let redFlagsFound = [];
let mistakesMade = [];
let correctActions = [];

function startAiVoiceCall(s) {
  callScenario = s;
  aiCallActive = true;
  aiCallSeconds = 0;
  conversationHistory = [{ role: 'system', content: AI_CONFIG.scammerPrompt }];
  redFlagsFound = ["Artificial urgency", "Fake authority", "Legal threats"];
  mistakesMade = [];
  correctActions = [];
  
  document.getElementById('aiCallOverlay').classList.add('active');
  document.getElementById('aiCallIncoming').style.display = 'flex';
  document.getElementById('aiCallActive').classList.remove('active');
  
  // Start Ringtone loop
  ringtoneInterval = setInterval(() => {
    if (aiCallActive && document.getElementById('aiCallIncoming').style.display !== 'none') {
      AudioManager.play('assets/sounds/scanner_hum.mp3', 0.4); 
    } else {
      clearInterval(ringtoneInterval);
    }
  }, 2000);
  AudioManager.play('assets/sounds/scanner_hum.mp3', 0.4);
}

document.getElementById('aiCallAccept').onclick = () => {
  document.getElementById('aiCallIncoming').style.display = 'none';
  document.getElementById('aiCallActive').classList.add('active');
  startCallTimer();
  initSpeechRecognition();
  initWaveform();
  
  // Initial AI Greeting - The user "pressed 9", so the AI starts.
  getAiResponse("[User has pressed 9 to speak to an officer]"); 
};

document.getElementById('aiCallReject').onclick = () => {
  clearInterval(ringtoneInterval);
  endAiCall();
};
document.getElementById('aiCallHangup').onclick = endAiCall;

function startCallTimer() {
  aiCallTimer = setInterval(() => {
    aiCallSeconds++;
    const mins = Math.floor(aiCallSeconds / 60).toString().padStart(2, '0');
    const secs = (aiCallSeconds % 60).toString().padStart(2, '0');
    document.getElementById('aiCallTimer').textContent = `${mins}:${secs}`;
    
    if (aiCallSeconds >= 180) endAiCall(); // Auto end after 3 mins
  }, 1000);
}

function initSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Speech recognition not supported in this browser.");
    return;
  }
  
  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-IN';
  
  recognition.onresult = (event) => {
    let interimTranscript = '';
    let finalTranscript = '';
    
    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        finalTranscript += event.results[i][0].transcript;
      } else {
        interimTranscript += event.results[i][0].transcript;
      }
    }
    
    if (finalTranscript) {
      updateSubtitles(finalTranscript, true);
      if (aiIsSpeaking) {
        synth.cancel(); // Interrupt AI
        aiIsSpeaking = false;
      }
      getAiResponse(finalTranscript);
    } else {
      updateSubtitles(interimTranscript, true);
    }
  };
  
  recognition.onerror = (event) => {
    console.error("Recognition Error:", event.error);
    if (aiCallActive && event.error !== 'no-speech') {
       try { recognition.start(); } catch(e) {}
    }
  };
  
  recognition.onend = () => {
    if (aiCallActive) {
      try { recognition.start(); } catch(e) {}
    }
  };
  
  recognition.start();
}

function updateSubtitles(text, isUser = false) {
  const el = document.getElementById('aiSubtitleText');
  el.textContent = text;
  el.className = 'subtitle-text' + (isUser ? ' user' : '');
}

async function getAiResponse(userText) {
  conversationHistory.push({ role: 'user', content: userText });
  
  // Analyze user behavior for report
  analyzeBehavior(userText);
  
  updateSubtitles("Thinking...", false);
  
  try {

    const data = await apiPost("/api/roleplay", { mode: "call", messages: conversationHistory }, 30000);

    if (!data || !data.reply) throw new Error("AI Error");

    const aiText = data.reply;

    conversationHistory.push({
        role: "assistant",
        content: aiText
    });

    speakAiResponse(aiText);

} catch (e) {

    console.error("AI Error:", e);

    speakAiResponse(
        "Listen to me! This is a serious legal matter. Do not ignore your disconnection notice!"
    );

}
}

function speakAiResponse(text) {
  aiIsSpeaking = true;
  updateSubtitles(text, false);
  
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-IN';
  utterance.rate = 1.0;
  utterance.pitch = 0.9;
  
  utterance.onend = () => {
    aiIsSpeaking = false;
  };
  
  synth.speak(utterance);
}

function initWaveform() {
  const container = document.getElementById('aiWaveform');
  container.innerHTML = '';
  const bars = 20;
  for (let i = 0; i < bars; i++) {
    const bar = document.createElement('div');
    bar.className = 'wave-bar';
    container.appendChild(bar);
  }
  
  function animate() {
    if (!aiCallActive) return;
    const bars = container.querySelectorAll('.wave-bar');
    bars.forEach(bar => {
      const height = aiIsSpeaking ? Math.random() * 60 + 20 : 10;
      bar.style.height = height + 'px';
    });
    setTimeout(() => requestAnimationFrame(animate), 100);
  }
  animate();
}

function analyzeBehavior(text) {
  const t = text.toLowerCase();
  if (t.includes("aadhaar") || t.includes("card") || t.includes("number")) {
    if (!mistakesMade.includes("Shared or discussed sensitive details")) mistakesMade.push("Shared or discussed sensitive details");
  }
  if (t.includes("why") || t.includes("proof") || t.includes("fake")) {
    if (!correctActions.includes("Questioned the caller's legitimacy")) correctActions.push("Questioned the caller's legitimacy");
  }
  if (t.includes("hang up") || t.includes("bye") || t.includes("stop")) {
    if (!correctActions.includes("Attempted to end the suspicious call")) correctActions.push("Attempted to end the suspicious call");
  }
}

function endAiCall() {
  aiCallActive = false;
  clearInterval(aiCallTimer);
  if (recognition) recognition.stop();
  if (synth) synth.cancel();
  
  document.getElementById('aiCallOverlay').classList.remove('active');
  showAiReport();
}

function showAiReport() {
  const report = document.getElementById('aiCallReport');
  report.classList.add('active');
  
  // Calculate Scores
  let coinDelta = 50;
  let xpDelta = 20;
  let iqDelta = 5;
  
  if (mistakesMade.length > 0) {
    coinDelta -= 20;
    iqDelta -= 10;
  }
  if (correctActions.length > 0) {
    coinDelta += 30;
    iqDelta += 15;
  }
  
  // Cap IQ
  iqDelta = Math.max(-10, Math.min(25, iqDelta));
  
  document.getElementById('aiReportIq').textContent = iqDelta > 0 ? `+${iqDelta}` : iqDelta;
  document.getElementById('aiReportXp').textContent = `+${xpDelta}`;
  document.getElementById('aiReportCoins').textContent = coinDelta > 0 ? `+${coinDelta}` : coinDelta;
  
  // Update UI Lists
  const renderList = (id, items, defaultText) => {
    const el = document.getElementById(id);
    el.innerHTML = items.length ? items.map(i => `<li>${i}</li>`).join('') : `<li>${defaultText}</li>`;
  };
  
  renderList('aiReportRedFlags', redFlagsFound, "None detected");
  renderList('aiReportMistakes', mistakesMade, "No major mistakes made! Good job.");
  renderList('aiReportCorrect', correctActions, "No specific correct actions noted.");
  
  // Apply to global state
  addCoins(coinDelta);
  addXp(xpDelta);
  addScamIq(iqDelta);
  
  document.getElementById('aiReportClose').onclick = () => {
    report.classList.remove('active');
    // Mark as completed
    if(!state.completed.includes('aicall')) state.completed.push('aicall');
    saveState();
    renderCards();
  };
}

