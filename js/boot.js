/* Init, backgrounds, boot sequence, Groq chat */
/* ============================================================
   INIT
   ============================================================ */
function enableTestingMode(){
  state.coins = 999999;
  state.lifetimeCoins = 999999;
  state.unlocked = scenarios.map(s => s.id);
  saveState();
}

function init(){
  enableTestingMode();
  renderHud();
  renderCards();
  maybeShowNamePrompt();
  injectCertButton();
  AudioManager.preload();
  // play boot sound on first user interaction (browser autoplay policy)
  document.addEventListener('click', function _boot(){
    AudioManager.play('assets/sounds/futuristic_boot.mp3', 0.35);
    document.removeEventListener('click', _boot);
  }, {once: true});
  // wire mute button
  const muteBtn = document.getElementById('muteBtn');
  if(muteBtn){
    muteBtn.addEventListener('click', ()=>{
      const nowMuted = AudioManager.toggleMute();
      if(!nowMuted) AudioManager.play('assets/sounds/ui_click.wav', 0.4);
    });
    // ui_hover on HUD buttons
    document.querySelectorAll('.hud-btn, #muteBtn').forEach(btn=>{
      btn.addEventListener('mouseenter', ()=> AudioManager.play('assets/sounds/ui_hover.wav', 0.2));
    });
  }
}
init();


// const canvas = document.getElementById("matrix");
// const ctx = canvas.getContext("2d");

// function resizeCanvas(){
//     canvas.width = window.innerWidth;
//     canvas.height = window.innerHeight;
// }

// resizeCanvas();
// window.addEventListener("resize", resizeCanvas);

// const letters =
// "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*(){}[]<>/?アイウエオカキクケコ";

// const fontSize = 16;
// let columns = Math.floor(canvas.width / fontSize);

// let drops = [];

// function resetDrops(){
//     columns = Math.floor(canvas.width / fontSize);
//     drops = [];

//     for(let i=0;i<columns;i++){
//         drops[i] = Math.random()*canvas.height/fontSize;
//     }
// }

// resetDrops();

// window.addEventListener("resize", resetDrops);

// function draw(){

//     ctx.fillStyle = "rgba(10,13,18,0.02)";
//     ctx.fillRect(0,0,canvas.width,canvas.height);

//     ctx.fillStyle = "#ff6b35";
//     ctx.font = fontSize + "px monospace";

//     for(let i=0;i<drops.length;i++){

//         const text = letters[Math.floor(Math.random()*letters.length)];

//         ctx.fillText(
//             text,
//             i*fontSize,
//             drops[i]*fontSize
//         );

//         if(
//             drops[i]*fontSize > canvas.height &&
//             Math.random() > 0.975
//         ){
//             drops[i]=0;
//         }

//         drops[i] += 0.25;
//     }

//     requestAnimationFrame(draw);
// }

// draw();

// ==============================
// CYBER NETWORK BACKGROUND
// ==============================

// const canvas = document.getElementById("networkCanvas");
// const ctx = canvas.getContext("2d");

// function resizeCanvas() {
//     canvas.width = window.innerWidth;
//     canvas.height = window.innerHeight;
// }

// resizeCanvas();
// window.addEventListener("resize", resizeCanvas);

// const mouse = {
//     x: null,
//     y: null,
//     radius: 170
// };

// window.addEventListener("mousemove", (e) => {
//     mouse.x = e.clientX;
//     mouse.y = e.clientY;
// });

// window.addEventListener("mouseleave", () => {
//     mouse.x = null;
//     mouse.y = null;
// });

// class Particle {

//     constructor() {

//         this.reset();

//     }

//     reset() {

//         this.x = Math.random() * canvas.width;
//         this.y = Math.random() * canvas.height;

//         this.vx = (Math.random() - 0.5) * 0.20;
//         this.vy = (Math.random() - 0.5) * 0.20;

//         this.size = Math.random() * 2 + 1;

//     }

//     update() {

//         this.x += this.vx;
//         this.y += this.vy;

//         if (this.x <= 0 || this.x >= canvas.width)
//             this.vx *= -1;

//         if (this.y <= 0 || this.y >= canvas.height)
//             this.vy *= -1;

//         if (mouse.x !== null) {

//             let dx = this.x - mouse.x;
//             let dy = this.y - mouse.y;

//             let dist = Math.sqrt(dx * dx + dy * dy);

//             if (dist < mouse.radius) {

//                 let force = (mouse.radius - dist) / mouse.radius;

//                 this.x += (dx / dist) * force * 2;
//                 this.y += (dy / dist) * force * 2;

//             }

//         }

//     }

//     draw() {

//         ctx.beginPath();

//         ctx.arc(
//             this.x,
//             this.y,
//             this.size,
//             0,
//             Math.PI * 2
//         );

//         ctx.fillStyle = "#ff6b35";

//         ctx.shadowColor = "#ff6b35";
//         ctx.shadowBlur = 18;

//         ctx.fill();

//         ctx.shadowBlur = 0;

//     }

// }

// const particles = [];

// const PARTICLE_COUNT = 110;

// for (let i = 0; i < PARTICLE_COUNT; i++) {

//     particles.push(new Particle());

// }

// function connectParticles() {

//     for (let a = 0; a < particles.length; a++) {

//         for (let b = a + 1; b < particles.length; b++) {

//             let dx = particles[a].x - particles[b].x;
//             let dy = particles[a].y - particles[b].y;

//             let distance = Math.sqrt(dx * dx + dy * dy);

//             if (distance < 140) {

//                 ctx.beginPath();

//                 ctx.strokeStyle =
//                     `rgba(255,107,53,${0.35 - distance / 400})`;

//                 ctx.lineWidth = 0.7;

//                 ctx.moveTo(
//                     particles[a].x,
//                     particles[a].y
//                 );

//                 ctx.lineTo(
//                     particles[b].x,
//                     particles[b].y
//                 );

//                 ctx.stroke();

//             }

//         }

//     }

// }

// function animateNetwork() {

//     ctx.clearRect(
//         0,
//         0,
//         canvas.width,
//         canvas.height
//     );

//     particles.forEach((particle) => {

//         particle.update();

//         particle.draw();

//     });

//     connectParticles();

//     requestAnimationFrame(
//         animateNetwork
//     );

// }

// animateNetwork();


/* ==========================================
   CYBER DATA PACKETS
========================================== */

const packetLayer = document.getElementById("packetLayer");

function createPacket(){

    const packet = document.createElement("div");
    packet.className = "packet";

    const top = Math.random() * window.innerHeight;
    const duration = 6000 + Math.random() * 4000;

    packet.style.top = top + "px";
    packet.style.left = "-80px";

    packetLayer.appendChild(packet);

    packet.animate(
        [
            { transform: "translateX(0px)" },
            { transform: `translateX(${window.innerWidth + 160}px)` }
        ],
        {
            duration: duration,
            easing: "linear"
        }
    );

    setTimeout(()=>{
        packet.remove();
    },duration);

}

setInterval(createPacket,1200);


/* ===================================================
   SCAM SHIELD BOOT SEQUENCE
=================================================== */

window.enterSystemNow = function(){

    if(window.__systemEntering) return;

    const userNameInput = document.getElementById("userName");
    const loginScreen = document.getElementById("loginScreen");
    const bootScreen = document.getElementById("bootScreen");
    const mainWrap = document.querySelector(".wrap");
    const hudBar = document.querySelector(".hud");

    const name = userNameInput ? userNameInput.value.trim() : "";

    if(name === ""){
        alert("Please enter your name");
        return;
    }

    window.__systemEntering = true;

    try{ localStorage.setItem("playerName", name); }catch(e){}

    /* Sync with existing app state */
    try{
        if(typeof state !== "undefined"){
            state.name = name;
            if(typeof saveState === "function") saveState();
            if(typeof renderHud === "function") renderHud();
        }
    }catch(e){}

    try{
        if(typeof closeOverlay === "function") closeOverlay("nameOverlay");
    }catch(e){}

    /* Force the main UI visible */
    if(mainWrap) mainWrap.style.display = "block";
    if(hudBar) hudBar.style.display = "flex";

    if(bootScreen){
        bootScreen.style.display = "none";
        bootScreen.style.opacity = "0";
        bootScreen.style.pointerEvents = "none";
    }

    if(loginScreen){
        loginScreen.style.transition = "opacity .35s ease";
        loginScreen.style.opacity = "0";
        loginScreen.style.pointerEvents = "none";
        setTimeout(()=>{
            loginScreen.style.display = "none";
            loginScreen.classList.add("hidden");
            if(typeof showToast === "function"){
                showToast("Welcome " + name + " 🛡️");
            }
            window.__systemEntering = false;
        }, 360);
    } else {
        window.__systemEntering = false;
    }
};

document.addEventListener("DOMContentLoaded", () => {

    const bootScreen = document.getElementById("bootScreen");
    const loginScreen = document.getElementById("loginScreen");

    const bootLog = document.getElementById("bootLog");
    const progress = document.getElementById("bootProgress");
    const percent = document.getElementById("bootPercent");

    const logs = [
        "Initializing AI Engine...",
        "Loading Scam Intelligence Database...",
        "Connecting Secure Server...",
        "Checking Firewall...",
        "Loading Threat Detection...",
        "Scanning Device...",
        "Identity Verification Ready...",
        "System Ready ✓"
    ];

    let i = 0;

    function nextLog() {

        if (i >= logs.length) {

            setTimeout(() => {

                bootScreen.style.transition = "all .8s ease";
                bootScreen.style.opacity = "0";

                setTimeout(() => {

                    bootScreen.style.display = "none";

                    loginScreen.classList.remove("hidden");
                    loginScreen.style.display = "flex";
                    loginScreen.style.opacity = "1";
                    loginScreen.style.pointerEvents = "auto";

                    const nameInput = document.getElementById("userName");
                    if(nameInput) nameInput.focus();

                },800);

            },500);

            return;
        }

        const row = document.createElement("div");

        row.innerHTML = "➜ " + logs[i];

        row.style.opacity = "0";
        row.style.marginBottom = "8px";
        row.style.transition = ".35s";

        bootLog.appendChild(row);

        requestAnimationFrame(()=>{
            row.style.opacity="1";
        });

        bootLog.scrollTop = bootLog.scrollHeight;

        const p = Math.round(((i+1)/logs.length)*100);

        progress.style.width = p + "%";
        percent.innerHTML = p + "%";

        i++;

        setTimeout(nextLog,700);

    }

    nextLog();

    const enterBtn = document.getElementById("enterSystem");
    if(enterBtn){
        enterBtn.onclick = window.enterSystemNow;
    }

    const nameInput = document.getElementById("userName");
    if(nameInput){
        nameInput.addEventListener("keydown", (e) => {
            if(e.key === "Enter"){
                e.preventDefault();
                window.enterSystemNow();
            }
        });
    }

});


// =====================================
// GROQ CHAT FUNCTION
// =====================================

async function askGemini(userMessage, history = []) {

    const messages = [
        ...history.map(msg => ({ role: msg.role, content: msg.text })),
        { role: "user", content: userMessage }
    ];

    try {
        const data = await apiPost("/api/roleplay", { mode: "chat", messages }, 30000);
        return data.reply || "I cannot respond right now.";
    } catch (e) {
        console.error("AI chat error:", e.message);
        return "I cannot respond right now.";
    }

}
