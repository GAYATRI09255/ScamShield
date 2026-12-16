/* ============================================================
   tradeSim-module.js — TRADING / INVESTMENT SCAM MODULE
   ============================================================ */
/* ============================================================
   TRADING / INVESTMENT SCAM MODULE — Telegram Immersive
   Drop-in replacement for tradeSim-module.js.

   - Self-contained. Every identifier prefixed `tradeSim`.
   - Does NOT redefine handleCardClick, startQuiz, addXp, addCoins,
     addScamIq, saveState, AudioManager, etc. They are only CALLED.
   - Wires into your existing flow via tradeSimStart(s), which is
     already invoked from handleCardClick (the `invest` branch).
   - Hands off to startQuiz(tradeSimScenario) at the end so XP,
     coins, Scam IQ, badges, and reports are awarded the same way
     as every other scenario.
   ============================================================ */

(function () {
  "use strict";

  // -------- DOM refs (resolved lazily so HTML order doesn't matter) --------
  const $ = (id) => document.getElementById(id);

  let tradeSimRootEl, tradeSimBodyEl, tradeSimDashEl,
      tradeSimRevealEl, tradeSimCloseBtn, tradeSimJoinBtn,
      tradeSimContinueBtn, tradeSimJoinOverlayEl,
      tradeSimToastsEl, tradeSimFlagListEl, tradeSimOnlineEl, tradeSimMemberEl;

  function tradeSimGrabDOM() {
    tradeSimRootEl       = $("tradeSim-root");
    tradeSimBodyEl       = $("tradeSim-body");
    tradeSimDashEl       = document.querySelector(".wrap");
    tradeSimRevealEl     = $("tradeSim-revealOverlay");
    tradeSimCloseBtn     = $("tradeSim-closeBtn");
    tradeSimJoinBtn      = $("tradeSim-joinBtn");
    tradeSimContinueBtn  = $("tradeSim-revealContinue");
    tradeSimJoinOverlayEl= $("tradeSim-joinOverlay");
    tradeSimToastsEl     = $("tradeSim-joinToasts");
    tradeSimFlagListEl   = $("tradeSim-flagList");
    tradeSimOnlineEl     = $("tradeSim-onlineCount");
    tradeSimMemberEl     = $("tradeSim-memberCount");
  }

  // -------- State --------
  let tradeSimScenario = null;
  let tradeSimScript   = [];
  let tradeSimStepIdx  = 0;
  let tradeSimTimers   = [];
  let tradeSimRunning  = false;
  let tradeSimResolveChoice = null;

  function tradeSimSafePlay(file, vol) {
    try {
      if (typeof AudioManager !== "undefined" && AudioManager && AudioManager.play) {
        AudioManager.play(file, vol);
      }
    } catch (_) {}
  }
  function tradeSimVibrate(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_) {}
  }

  // -------- Conversation script --------
  // Each entry is one of:
  //   { sys:"text" }                                     — system pill
  //   { from:"NAME", av:"admin|2|3|4|5", text, mine }    — chat bubble
  //   { from:..., screenshot:{title,amount,...} }        — fake profit screenshot
  //   { typing:"NAME", ms:1200 }                         — typing indicator
  //   { post:{title, rows, cta} }                        — admin signal card
  //   { countdown:{seconds, label, sub} }                — animated countdown
  //   { confetti:true }
  //   { joinToast:"Username joined" }
  //   { choice:{ q, options:[{label,correct,feedback}], onPick? } }
  //   { delay: ms }                                      — extra pause
  function tradeSimBuildScript() {
    return [
      { sys: "You joined STOCK MARKET VIP" },
      { joinToast: "<b>Rahul_Investor</b> joined the group" },
      { joinToast: "<b>Priya_Trader</b> joined the group" },

      { from: "Admin Rakesh ⭐", av: "admin",
        text: "🙏 Welcome to India's #1 VIP signal group. 99.8% accuracy. Daily 5-10% guaranteed returns. Read pinned message." },

      { typing: "Rahul_Investor", ms: 1100 },
      { from: "Rahul_Investor", av: "2",
        text: "Sir aaj ka call kab milega? Yesterday I made ₹15,000 in 1 hour 🔥🔥" },

      { from: "Rahul_Investor", av: "2",
        screenshot: { title: "WITHDRAWAL SUCCESS", amount: "₹15,247", to: "HDFC ••4421", time: "Yesterday 4:12 PM", status: "CREDITED" } },
      { confetti: true },

      { typing: "Priya_Trader", ms: 900 },
      { from: "Priya_Trader", av: "3", text: "Withdraw successful 🙏 Thank you sir, best trading group on Telegram ❤️" },

      { from: "Amit_Kumar", av: "4", text: "Bhai main bhi join kar raha hu. ₹5000 se start karu?" },
      { from: "Admin Rakesh ⭐", av: "admin",
        text: "Of course beta. Minimum ₹2,000. Profit will be credited within 1 hour. Guaranteed. 💯" },

      // --- CHOICE 1 ---
      { choice: {
        q: "What would you do right now?",
        options: [
          { label: "🔴 Deposit ₹5,000 — looks legit", correct: false,
            feedback: "This is exactly what they want. Real SEBI-registered advisors NEVER guarantee returns and NEVER collect money via Telegram." },
          { label: "🟢 Ask for SEBI registration number", correct: true,
            feedback: "Smart. Every legitimate investment advisor in India must be SEBI-registered with a public RA/IA number. Scammers will deflect or block you." },
          { label: "🟡 Just watch silently for now", correct: true,
            feedback: "Cautious — but watching too long pulls you in via social proof. Verifying or leaving is always stronger." }
        ],
        onPick: (opt) => {
          if (opt.correct && /SEBI/i.test(opt.label)) {
            tradeSimQueue([
              { typing: "Admin Rakesh ⭐", ms: 1200 },
              { from: "Admin Rakesh ⭐", av: "admin",
                text: "Beta SEBI sab purana system hai. Hum direct exchange ke saath kaam karte hain. Trust karo, profit dekho. 🚀" },
              { from: "Priya_Trader", av: "3", text: "Sir is 100% genuine, I have been here 6 months 🙏" }
            ]);
          } else if (!opt.correct) {
            tradeSimQueue([
              { from: "Admin Rakesh ⭐", av: "admin",
                text: "👏👏 Welcome to the winning side. Send screenshot of payment to @rakesh_payments_bot for VIP signal access." }
            ]);
          }
        }
      }},

      { sys: "30 minutes later" },
      { joinToast: "<b>Sneha_Mumbai</b> joined the group" },
      { joinToast: "<b>Vikram_Delhi</b> joined the group" },

      { from: "Admin Rakesh ⭐", av: "admin",
        text: "📢 VIP SIGNAL DROPPING IN 30 SECONDS. Only first 100 members. Keep ₹10,000 ready. ⚡" },

      { countdown: { seconds: 8, label: "VIP SIGNAL UNLOCKS IN", sub: "Only first 100 members" } },

      { post: {
        title: "🔥 PREMIUM CALL — BUY NOW",
        rows: [
          ["Stock", "ABC Industries"],
          ["Buy Above", "₹247.50"],
          ["Target", "₹268 (+8.3%)"],
          ["Stop Loss", "₹244"],
          ["Accuracy", "99.8% guaranteed"],
          ["Min Invest", "₹10,000"]
        ]
      }},

      { typing: "Vikram_Delhi", ms: 800 },
      { from: "Vikram_Delhi", av: "5", text: "Bought 50 shares 🚀🚀" },
      { from: "Sneha_Mumbai", av: "4", text: "Already +3% in 4 minutes 😍" },
      { from: "Rahul_Investor", av: "2",
        screenshot: { title: "TODAY'S P&L", amount: "+₹8,420", to: "ABC Industries", time: "Live", status: "BOOKED" } },
      { confetti: true },

      { from: "Admin Rakesh ⭐", av: "admin",
        text: "🎉 TARGET HIT! Everyone book profit. Tomorrow's call needs ₹20,000 deposit. Pay now to lock seat. Only 12 spots left. ⏳" },

      // --- CHOICE 2 ---
      { choice: {
        q: "They want ₹20,000 to 'lock' tomorrow's signal. Now what?",
        options: [
          { label: "🔴 Pay ₹20,000 — don't miss out", correct: false,
            feedback: "Classic FOMO trap. The fake 'profit' you saw was screenshots, not your money. Once you pay, withdrawals get blocked with endless excuses." },
          { label: "🟢 Ask to withdraw a small test first", correct: true,
            feedback: "Exactly. Real platforms let you withdraw freely. Scammers will demand 'tax', 'GST', 'unlock fee' before releasing money — none of which exists." },
          { label: "🟢 Report group to cybercrime.gov.in and leave", correct: true,
            feedback: "Perfect. Report to 1930 / cybercrime.gov.in. Save screenshots as evidence. Your action protects future victims too." }
        ],
        onPick: (opt) => {
          if (!opt.correct) {
            tradeSimQueue([
              { from: "Admin Rakesh ⭐", av: "admin",
                text: "Pay karne ke baad screenshot bhejo. Account will be credited in 1 hour 🙏" },
              { sys: "1 hour later…" },
              { from: "Admin Rakesh ⭐", av: "admin",
                text: "Beta tax pay karna padega ₹3,000. After that profit will release. System rule. 🙏" }
            ]);
          } else if (/withdraw/i.test(opt.label)) {
            tradeSimQueue([
              { from: "Admin Rakesh ⭐", av: "admin",
                text: "Withdrawal ke liye pehle ₹2,500 GST pay karna padega. System ka rule hai." },
              { from: "Admin Rakesh ⭐", av: "admin", text: "User Rahul_Investor was removed by admin." }
            ]);
          }
        }
      }},

      { sys: "You've seen enough. Tap to reveal the red flags." }
    ];
  }

  // -------- Renderers --------
  function tradeSimScrollBottom() {
    if (!tradeSimBodyEl) return;
    tradeSimBodyEl.scrollTop = tradeSimBodyEl.scrollHeight;
  }

  function tradeSimTime() {
    const d = new Date();
    const h = ((d.getHours() + 11) % 12) + 1;
    const m = d.getMinutes().toString().padStart(2, "0");
    return `${h}:${m} ${d.getHours() >= 12 ? "PM" : "AM"}`;
  }

  function tradeSimAddSys(text) {
    const row = document.createElement("div");
    row.className = "tradeSim-sysRow";
    row.innerHTML = `<div class="tradeSim-sysPill">${text}</div>`;
    tradeSimBodyEl.appendChild(row);
    tradeSimScrollBottom();
  }

  function tradeSimAddBubble(opts) {
    const { from = "User", av = "2", text, html, mine = false, sender = true, admin = false } = opts;
    const row = document.createElement("div");
    row.className = "tradeSim-msgRow" + (mine ? " tradeSim-mine" : "");

    const avatar = document.createElement("div");
    avatar.className = "tradeSim-avatar tradeSim-av-" + av;
    avatar.textContent = (from || "?").trim().charAt(0).toUpperCase();

    const wrap = document.createElement("div");
    wrap.className = "tradeSim-bubbleWrap";

    const bub = document.createElement("div");
    bub.className = "tradeSim-bubble" + (admin ? " tradeSim-admin" : "");
    if (sender && !mine) bub.innerHTML = `<div class="tradeSim-sender">${from}</div>`;
    if (html) {
      const div = document.createElement("div");
      div.innerHTML = html;
      bub.appendChild(div);
    } else if (text) {
      const p = document.createElement("div");
      p.textContent = text;
      bub.appendChild(p);
    }
    const meta = document.createElement("div");
    meta.className = "tradeSim-meta";
    meta.innerHTML = `${tradeSimTime()}${mine ? ' <span class="tradeSim-seen">✓✓</span>' : ""}`;
    bub.appendChild(meta);

    wrap.appendChild(bub);
    row.appendChild(avatar);
    row.appendChild(wrap);
    tradeSimBodyEl.appendChild(row);
    tradeSimScrollBottom();
  }

  function tradeSimAddTyping(name, av) {
    const row = document.createElement("div");
    row.className = "tradeSim-msgRow";
    row.dataset.typing = "1";

    const avatar = document.createElement("div");
    avatar.className = "tradeSim-avatar tradeSim-av-" + (av || "2");
    avatar.textContent = (name || "?").charAt(0).toUpperCase();

    const wrap = document.createElement("div");
    wrap.className = "tradeSim-bubbleWrap";
    wrap.innerHTML = `<div class="tradeSim-typing"><span></span><span></span><span></span></div>`;

    row.appendChild(avatar);
    row.appendChild(wrap);
    tradeSimBodyEl.appendChild(row);
    tradeSimScrollBottom();
    return row;
  }

  function tradeSimAddScreenshot(from, av, ss) {
    const html = `
      <div class="tradeSim-screenshot">
        <div class="tradeSim-ssTitle">${ss.title}</div>
        <div class="tradeSim-ssAmount">${ss.amount}</div>
        <div class="tradeSim-ssRow"><span>To</span><span>${ss.to}</span></div>
        <div class="tradeSim-ssRow"><span>When</span><span>${ss.time}</span></div>
        <div class="tradeSim-ssStatus">✓ ${ss.status}</div>
      </div>`;
    tradeSimAddBubble({ from, av, html });
  }

  function tradeSimAddPost(post) {
    const rows = post.rows.map(([k, v]) =>
      `<div class="tradeSim-postRow"><span>${k}</span><b>${v}</b></div>`).join("");
    const html = `
      <div class="tradeSim-post">
        <h3>${post.title}</h3>
        ${rows}
      </div>`;
    tradeSimAddBubble({ from: "Admin Rakesh ⭐", av: "admin", html, admin: true });
  }

  function tradeSimAddCountdown(cd) {
    return new Promise((resolve) => {
      const wrap = document.createElement("div");
      wrap.className = "tradeSim-countdown";
      wrap.innerHTML = `
        <div class="tradeSim-cdLabel">${cd.label}</div>
        <div class="tradeSim-cdTime">00:${String(cd.seconds).padStart(2,"0")}</div>
        <div class="tradeSim-cdSub">${cd.sub || ""}</div>`;
      tradeSimBodyEl.appendChild(wrap);
      tradeSimScrollBottom();
      let n = cd.seconds;
      const timeEl = wrap.querySelector(".tradeSim-cdTime");
      const tick = setInterval(() => {
        n--;
        if (n <= 0) {
          clearInterval(tick);
          timeEl.textContent = "00:00";
          tradeSimVibrate(80);
          resolve();
          return;
        }
        timeEl.textContent = "00:" + String(n).padStart(2, "0");
        if (n <= 3) tradeSimVibrate(20);
      }, 1000);
      tradeSimTimers.push(tick);
    });
  }

  function tradeSimToast(html) {
    const t = document.createElement("div");
    t.className = "tradeSim-joinToast";
    t.innerHTML = html;
    tradeSimToastsEl.appendChild(t);
    setTimeout(() => t.remove(), 3800);
  }

  function tradeSimConfetti() {
    const colors = ["#22c55e", "#4FC3F7", "#facc15", "#ff6b35", "#a78bfa"];
    const rect = tradeSimRootEl.getBoundingClientRect();
    for (let i = 0; i < 36; i++) {
      const p = document.createElement("div");
      p.className = "tradeSim-confetti";
      p.style.background = colors[i % colors.length];
      p.style.left = (Math.random() * rect.width) + "px";
      p.style.animationDuration = (1.6 + Math.random() * 1.4) + "s";
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      tradeSimRootEl.appendChild(p);
      setTimeout(() => p.remove(), 3200);
    }
    tradeSimSafePlay("sounds/coin.mp3", 0.4);
  }

  function tradeSimAddChoice(choice) {
    return new Promise((resolve) => {
      const wrap = document.createElement("div");
      wrap.className = "tradeSim-choice";
      wrap.innerHTML = `<div class="tradeSim-choiceQ">⚠️ ${choice.q}</div>`;
      const fb = document.createElement("div");
      choice.options.forEach((opt) => {
        const b = document.createElement("button");
        b.className = "tradeSim-choiceBtn";
        b.textContent = opt.label;
        b.onclick = () => {
          wrap.querySelectorAll("button").forEach((x) => (x.disabled = true));
          b.classList.add("tradeSim-pick", opt.correct ? "tradeSim-right" : "tradeSim-wrong");
          fb.className = "tradeSim-feedback " + (opt.correct ? "tradeSim-fbGood" : "tradeSim-fbBad");
          fb.textContent = (opt.correct ? "✓ " : "✗ ") + opt.feedback;
          tradeSimSafePlay(opt.correct ? "sounds/success.mp3" : "sounds/error_buzz.mp3", 0.45);
          tradeSimVibrate(opt.correct ? 40 : [40, 60, 40]);
          if (typeof choice.onPick === "function") {
            try { choice.onPick(opt); } catch (_) {}
          }
          setTimeout(resolve, 1400);
        };
        wrap.appendChild(b);
      });
      wrap.appendChild(fb);
      tradeSimBodyEl.appendChild(wrap);
      tradeSimScrollBottom();
    });
  }

  // -------- Step runner --------
  function tradeSimSleep(ms) {
    return new Promise((r) => {
      const t = setTimeout(r, ms);
      tradeSimTimers.push(t);
    });
  }

  // Allow choice callbacks to inject extra steps just after the choice.
  function tradeSimQueue(steps) {
    tradeSimScript.splice(tradeSimStepIdx + 1, 0, ...steps);
  }

  async function tradeSimRunStep(step) {
    if (step.sys) { tradeSimAddSys(step.sys); await tradeSimSleep(550); return; }
    if (step.joinToast) { tradeSimToast(step.joinToast); await tradeSimSleep(450); return; }
    if (step.typing) {
      const node = tradeSimAddTyping(step.typing, step.av || "2");
      await tradeSimSleep(step.ms || 1100);
      node.remove();
      return;
    }
    if (step.delay) { await tradeSimSleep(step.delay); return; }
    if (step.confetti) { tradeSimConfetti(); await tradeSimSleep(500); return; }
    if (step.countdown) { await tradeSimAddCountdown(step.countdown); return; }
    if (step.choice) { await tradeSimAddChoice(step.choice); return; }
    if (step.post) {
      tradeSimAddPost(step.post);
      tradeSimSafePlay("sounds/notification.mp3", 0.4);
      tradeSimVibrate(30);
      await tradeSimSleep(900);
      return;
    }
    if (step.screenshot) {
      tradeSimAddScreenshot(step.from, step.av, step.screenshot);
      await tradeSimSleep(900);
      return;
    }
    if (step.from) {
      // Brief typing flicker for realism
      if (!step.mine) {
        const n = tradeSimAddTyping(step.from, step.av);
        await tradeSimSleep(700 + Math.min(1200, (step.text || "").length * 18));
        n.remove();
      }
      tradeSimAddBubble({
        from: step.from, av: step.av, text: step.text, html: step.html,
        mine: !!step.mine, admin: step.av === "admin"
      });
      tradeSimSafePlay(step.mine ? "sounds/sent.mp3" : "sounds/notification.mp3", 0.3);
      tradeSimVibrate(15);
      await tradeSimSleep(450);
      return;
    }
  }

  async function tradeSimRun() {
    tradeSimRunning = true;
    while (tradeSimStepIdx < tradeSimScript.length && tradeSimRunning) {
      const step = tradeSimScript[tradeSimStepIdx];
      await tradeSimRunStep(step);
      tradeSimStepIdx++;
    }
    if (tradeSimRunning) tradeSimShowReveal();
  }

  // -------- Online counter + ambient join toasts --------
  let tradeSimAmbientTimer = null;
  const tradeSimAmbientNames = [
    "Karan_Pune","Neha_Bglr","Manish_Kol","Akash_Jaipur","Divya_Hyd",
    "Rohit_Mum","Pooja_Chd","Sahil_Lko","Megha_Ind","Arjun_Ahd"
  ];
  function tradeSimStartAmbient() {
    let online = 284;
    let members = 7512;
    tradeSimAmbientTimer = setInterval(() => {
      online += Math.floor(Math.random() * 5) - 1;
      members += Math.floor(Math.random() * 3);
      if (tradeSimOnlineEl) tradeSimOnlineEl.textContent = Math.max(180, online).toLocaleString();
      if (tradeSimMemberEl) tradeSimMemberEl.textContent = members.toLocaleString();
      if (Math.random() < 0.45 && tradeSimToastsEl) {
        const name = tradeSimAmbientNames[Math.floor(Math.random() * tradeSimAmbientNames.length)];
        tradeSimToast(`<b>${name}</b> joined the group`);
      }
    }, 4000);
    tradeSimTimers.push(tradeSimAmbientTimer);
  }

  // -------- Red flag reveal --------
  const tradeSimRedFlags = [
    { ic: "💎", t: "Guaranteed Returns",
      d: "No legitimate market product guarantees profit. SEBI explicitly bans advisors from promising assured returns." },
    { ic: "📸", t: "Fake Profit Screenshots",
      d: "Bank-style screenshots are trivially editable. Real proof would be a SEBI-licensed broker statement, never a chat image." },
    { ic: "⏱️", t: "Urgency & Countdown Pressure",
      d: "'Only 12 spots left', '30-second signal' — manufactured scarcity to stop you from thinking or verifying." },
    { ic: "🪪", t: "No SEBI Registration",
      d: "Any Indian investment advisor must display a SEBI RA/IA number. 'SEBI is purana system' is a confession, not an answer." },
    { ic: "💸", t: "Deposit-First, Withdraw-Never",
      d: "You pay them, profits appear on screen, but withdrawals demand more 'GST/tax/unlock fees'. The money never leaves their wallet." },
    { ic: "👥", t: "Manufactured Social Proof",
      d: "Cheering 'members' are usually the same operator on multiple accounts, plus a few real victims used as bait." },
    { ic: "📱", t: "Telegram-Only Communication",
      d: "Real brokers have apps, KYC, support numbers, and offices. A Telegram channel with no website or registration is a trap." },
    { ic: "🚨", t: "Where to Report",
      d: "Call 1930 or file at cybercrime.gov.in immediately. Keep screenshots, payment proofs, and the channel link as evidence." }
  ];

  function tradeSimShowReveal() {
    if (!tradeSimRevealEl || !tradeSimFlagListEl) return;
    tradeSimFlagListEl.innerHTML = "";
    tradeSimRedFlags.forEach((f) => {
      const li = document.createElement("li");
      li.className = "tradeSim-flag";
      li.innerHTML = `
        <div class="tradeSim-flagIc">${f.ic}</div>
        <div>
          <div class="tradeSim-flagTitle">${f.t}</div>
          <div class="tradeSim-flagDesc">${f.d}</div>
        </div>`;
      tradeSimFlagListEl.appendChild(li);
    });
    tradeSimRevealEl.classList.add("tradeSim-shown");
    tradeSimSafePlay("sounds/error_buzz.mp3", 0.5);
    // Stagger-reveal each flag
    const items = tradeSimFlagListEl.querySelectorAll(".tradeSim-flag");
    items.forEach((el, i) => {
      const t = setTimeout(() => {
        el.classList.add("tradeSim-flagShow");
        tradeSimVibrate(20);
      }, 280 + i * 320);
      tradeSimTimers.push(t);
    });
  }

  // -------- Public lifecycle (do NOT rename) --------
  function tradeSimStart(s) {
    tradeSimGrabDOM();
    if (!tradeSimRootEl) return;
    tradeSimScenario = s;

    // Reset
    tradeSimClearTimers();
    tradeSimStepIdx = 0;
    tradeSimScript  = tradeSimBuildScript();
    if (tradeSimBodyEl) tradeSimBodyEl.innerHTML = "";
    if (tradeSimToastsEl) tradeSimToastsEl.innerHTML = "";
    if (tradeSimRevealEl) tradeSimRevealEl.classList.remove("tradeSim-shown");
    if (tradeSimJoinOverlayEl) tradeSimJoinOverlayEl.classList.remove("tradeSim-gone");

    if (tradeSimDashEl) tradeSimDashEl.style.display = "none";
    tradeSimRootEl.classList.add("tradeSim-active");

    tradeSimSafePlay("sounds/click_whoosh.mp3", 0.5);

    // Wire buttons
    if (tradeSimJoinBtn) tradeSimJoinBtn.onclick = () => {
      if (tradeSimJoinOverlayEl) tradeSimJoinOverlayEl.classList.add("tradeSim-gone");
      tradeSimSafePlay("sounds/notification.mp3", 0.5);
      tradeSimVibrate(40);
      tradeSimStartAmbient();
      setTimeout(() => tradeSimRun(), 380);
    };
    if (tradeSimCloseBtn) tradeSimCloseBtn.onclick = tradeSimClose;
    if (tradeSimContinueBtn) tradeSimContinueBtn.onclick = tradeSimFinish;
  }

  function tradeSimClearTimers() {
    tradeSimTimers.forEach((t) => { try { clearTimeout(t); clearInterval(t); } catch (_) {} });
    tradeSimTimers = [];
    tradeSimRunning = false;
  }

  function tradeSimClose() {
    tradeSimClearTimers();
    if (tradeSimRootEl) tradeSimRootEl.classList.remove("tradeSim-active");
    if (tradeSimRevealEl) tradeSimRevealEl.classList.remove("tradeSim-shown");
    if (tradeSimDashEl) tradeSimDashEl.style.display = "";
  }

  // Hands off into the existing quiz/reward engine so XP, coins, and
  // Scam IQ are awarded the exact same way every other scenario does.
  function tradeSimFinish() {
    tradeSimClearTimers();
    if (tradeSimRootEl) tradeSimRootEl.classList.remove("tradeSim-active");
    if (tradeSimRevealEl) tradeSimRevealEl.classList.remove("tradeSim-shown");
    if (tradeSimDashEl) tradeSimDashEl.style.display = "";

    if (tradeSimScenario && typeof startQuiz === "function") {
      try {
        if (typeof activeScenario !== "undefined") activeScenario = tradeSimScenario;
        if (typeof simStepIndex !== "undefined") simStepIndex = 0;
        if (typeof simSessionDelta !== "undefined") simSessionDelta = { coins:0, xp:0, iq:0 };
        if (typeof simHeadIcon !== "undefined" && simHeadIcon) simHeadIcon.textContent = tradeSimScenario.icon || '📈';
        if (typeof simHeadTitle !== "undefined" && simHeadTitle) simHeadTitle.textContent = tradeSimScenario.name || 'Investment Scam';
        if (typeof simHeadSub !== "undefined" && simHeadSub) simHeadSub.textContent = 'QUIZ TIME';
        if (typeof openOverlay === "function") openOverlay('simOverlay');
      } catch(e){}

      startQuiz(tradeSimScenario);
    }
  }

  // Expose globals so handleCardClick's existing branch keeps working.
  window.tradeSimStart  = tradeSimStart;
  window.tradeSimClose  = tradeSimClose;
  window.tradeSimFinish = tradeSimFinish;
})();

