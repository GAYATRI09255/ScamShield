/* Local heuristic scam analysis: message, URL, email, screenshot (OCR) */
const SSA=(()=>{
 const SHORT=/\b(bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|cutt\.ly|rb\.gy|shorturl\.at)\b/i;
 const BADTLD=/\.(xyz|top|click|loan|work|gq|tk|ml|cf|ga|icu|buzz|rest|zip|mov)(\/|$|:)/i;
 const BRANDS=['paypal','amazon','google','microsoft','apple','netflix','sbi','hdfc','icici','paytm','phonepe','gpay','upi','dhl','fedex','irs','trai','instagram','facebook','whatsapp','binance'];
 const MSG=[
  [/\b(urgent|immediately|within \d+ ?(hours?|hrs?|minutes?)|last warning|final notice|expires? (today|soon)|act now|right away)\b/i,'Urgency / time pressure',20,'Scammers rush you so you do not stop and verify.'],
  [/\b(otp|one[- ]time (password|code)|cvv|pin\b|password|passcode|card number|aadhaar|pan card|ssn|social security)\b/i,'Asks for sensitive credentials',28,'Real banks and services never ask for OTPs, PINs or passwords.'],
  [/\b(account|card|sim|kyc|upi|wallet).{0,30}(block|suspend|clos|deactivat|expire|freez|verify|update)/i,'Account threat / forced verification',22,'Fake "account problem" alerts are a classic phishing hook.'],
  [/\b(you (have )?won|winner|lottery|prize|reward|cashback|free gift|claim (your )?(prize|reward))\b/i,'Prize or reward bait',22,'Unexpected winnings are used to lure you into paying fees or sharing data.'],
  [/\b(gift ?cards?|bitcoin|crypto|usdt|wire transfer|western union|processing fee|advance fee|registration fee)\b/i,'Unusual payment method / fee',22,'Requests for gift cards, crypto or upfront fees are strong scam signals.'],
  [/\b(police|cbi|customs|trai|court|arrest|warrant|legal action|cyber ?crime|narcotics|digital arrest)\b/i,'Authority impersonation / legal threat',22,'Scammers pose as officials and threaten arrest. Real agencies do not demand money by phone or chat.'],
  [/\b(guaranteed (profit|returns?)|double your (money|investment)|risk[- ]free|\d{2,}% (daily|weekly|returns?)|insider tip|vip signal)\b/i,'Unrealistic investment promise',24,'No legitimate investment guarantees profit.'],
  [/\b(work from home|part[- ]time job|earn \$?₹?\s?\d+.{0,12}(day|daily|per hour)|like (and )?subscribe.{0,20}earn)\b/i,'Too-good-to-be-true job offer',16,'Easy-money job offers often lead to task or advance-fee scams.'],
  [/\b(anydesk|teamviewer|quicksupport|remote access|install (this )?(app|apk))\b/i,'Asks to install remote-access / unknown app',26,'Remote-access apps let scammers drain accounts.'],
  [/\b(do not tell|don'?t tell|keep (this )?(secret|confidential)|stay on the (line|call))\b/i,'Secrecy / isolation tactic',18,'Scammers stop you from talking to family or your bank.'],
  [/\b(dear (customer|user|sir|madam|friend)|kindly)\b/i,'Generic greeting / stilted wording',6,'Mass scam messages rarely use your real name.'],
  [/\b(refund|overpaid|wrong (transfer|payment)|collect request|scan (this )?qr)\b/i,'Refund / collect-request trick',14,'Entering your UPI PIN only ever sends money; it never receives it.']];
 const lvl=s=>s>=55?'High':s>=25?'Medium':'Low';
 const urls=t=>(t.match(/\b((https?:\/\/|www\.)[^\s<>"')]+|[a-z0-9-]+(\.[a-z0-9-]+)+\.[a-z]{2,}(\/[^\s]*)?)/gi)||[]).filter(u=>!/^\d+\.\d+$/.test(u));
 function url(raw){const f=[];let u=raw.trim();const full=/^https?:\/\//i.test(u)?u:'http://'+u;let h;
  try{h=new URL(full)}catch(e){return null}
  const host=h.hostname.toLowerCase();
  if(h.protocol==='http:'&&/^http:/i.test(raw.trim()))f.push(['Not using HTTPS',12,'Unencrypted links are risky for logins and payments.']);
  if(/^\d{1,3}(\.\d{1,3}){3}$/.test(host))f.push(['IP address instead of a domain',30,'Legitimate brands use domain names.']);
  if(host.startsWith('xn--')||host.includes('.xn--'))f.push(['Punycode / lookalike characters',28,'May imitate a known site with similar-looking letters.']);
  if(SHORT.test(host))f.push(['URL shortener hides destination',18,'You cannot see where it really leads.']);
  if(BADTLD.test(host+'/'))f.push(['Domain ending often abused',16,'Cheap TLDs are popular with throwaway scam sites.']);
  if(h.username||/@/.test(h.href.split('/')[2]||''))f.push(['Contains "@" credentials trick',26,'Text before @ is ignored by the browser and used to disguise the real host.']);
  if(host.split('.').length>=5)f.push(['Many subdomains',14,'Long chains are used to bury the real domain.']);
  if((host.match(/-/g)||[]).length>=2)f.push(['Multiple hyphens in domain',10,'Common in fake lookalike domains.']);
  const root=host.split('.').slice(-2).join('.');
  BRANDS.forEach(b=>{if(host.includes(b)&&!new RegExp('(^|\\.)'+b+'\\.(com|in|co\\.in|net|org|co\\.uk)$').test(host))f.push(['Brand name "'+b+'" on an unofficial domain',30,'Looks like impersonation of '+b+'.'])});
  if(/(login|verify|secure|update|account|wallet|bonus|claim|kyc)/i.test(h.pathname+h.hostname))f.push(['Credential-related keywords',10,'Pages urging you to "verify" or "login" are common phishing.']);
  if(h.href.length>120)f.push(['Very long URL',8,'Long links can hide suspicious parameters.']);
  return f}
 function msg(t){return MSG.filter(r=>r[0].test(t)).map(r=>[r[1],r[2],r[3]])}
 function email(t){const f=[];const g=k=>(t.match(new RegExp('^'+k+':\\s*(.+)$','im'))||[])[1]||'';
  const from=g('From'),rt=g('Reply-To'),dom=s=>((s.match(/@([a-z0-9.-]+)/i)||[])[1]||'').toLowerCase();
  if(rt&&dom(rt)&&dom(from)&&dom(rt)!==dom(from))f.push(['Reply-To differs from From',24,'Replies go to a different domain than the sender shown.']);
  if(/^(from|return-path):.*(gmail|yahoo|outlook|hotmail)\.com/im.test(t)&&/\b(bank|paypal|amazon|support|security|irs|customs)\b/i.test(from))f.push(['Organisation name sent from free mailbox',20,'Official bodies use their own domains.']);
  if(/\.(exe|scr|zip|rar|js|apk|iso|docm|xlsm|html?)\b/i.test(t.replace(/https?:\S+/g,'')))f.push(['Risky attachment type mentioned',22,'Executables, archives and macro files commonly carry malware.']);
  if(/(spf|dkim|dmarc)=(fail|softfail|none)/i.test(t))f.push(['Email authentication failed',28,'SPF/DKIM/DMARC failure suggests the sender may be spoofed.']);
  return f}
 function run(type,text){let flags=msg(text).concat(type==='email'?email(text):[]);
  const found=type==='url'?[text]:urls(text);
  found.slice(0,5).forEach(u=>{(url(u)||[]).forEach(x=>flags.push([x[0]+' ('+(u.length>40?u.slice(0,37)+'…':u)+')',x[1],x[2]]))});
  const seen=new Set();flags=flags.filter(x=>!seen.has(x[0])&&seen.add(x[0]));
  const sum=flags.reduce((a,x)=>a+x[1],0);const score=Math.min(100,Math.round(sum>0?100*(1-Math.exp(-sum/45)):0));
  const level=lvl(score);
  const advice={High:['Do not click links, open attachments, reply or pay.','Never share OTPs, PINs or passwords. Block and report the sender.','Verify via the official app/website typed in yourself or a number from your card/bank statement.','If you already shared details or paid, call your bank at once and report at cybercrime.gov.in or helpline 1930 (India).'],
   Medium:['Treat as suspicious until verified independently.','Do not use contact details or links inside the message.','Ask a trusted person or the organisation directly via an official channel.'],
   Low:['No strong red flags found, but stay cautious.','Still avoid sharing OTPs/PINs and double-check unexpected requests.']}[level];
  return{id:Date.now()+''+Math.random().toString(36).slice(2,6),type:{message:'Message',url:'URL',email:'Email',screenshot:'Screenshot'}[type]||type,time:Date.now(),score,level,snippet:text.replace(/\s+/g,' ').slice(0,140),flags:flags.map(x=>({name:x[0],why:x[2]})),advice}}
 /* ---- AI + rules combination ---- */
 async function ai(kind,text){return apiPost('/api/analyze',{type:kind,text},35000)}
 const ruleFlags=f=>f.map(x=>({name:x.name,why:x.why,source:'rules'}));
 function merge(base,a,err){
  const r=Object.assign({},base);r.flags=ruleFlags(base.flags);r.rulesScore=base.score;
  if(!a){r.engine='rules';r.aiError=err||'AI unavailable';r.category='Not determined (local rules only)';
   r.explanation='The AI service could not be used, so this result comes only from simple local pattern rules. Treat it as a rough hint.';
   r.confidence='low';r.uncertainty='Local rules cannot understand context and can miss new scam styles or flag genuine messages.';return r}
  const blend=Math.round(0.65*a.score+0.35*base.score);
  r.score=Math.min(100,Math.max(blend,Math.round(0.5*Math.max(a.score,base.score))));  // neither engine can be fully outvoted
  r.aiScore=a.score;r.level=lvl(r.score);r.engine='ai+rules';r.model=a.model;
  r.category=a.category;r.explanation=a.explanation;r.confidence=a.confidence;r.uncertainty=a.uncertainty;
  const names=new Set(r.flags.map(f=>f.name.toLowerCase().slice(0,18)));
  a.indicators.forEach(i=>{if(!names.has(i.name.toLowerCase().slice(0,18)))r.flags.push({name:i.name,why:i.why,source:'ai'})});
  r.advice=[...new Set([...a.actions,...base.advice])].slice(0,8);
  return r}
 return{run,ai,merge}})();
(function(){const form=document.getElementById('analyzeForm');if(!form)return;
 let mode='message';const $=id=>document.getElementById(id);
 const ph={message:'Paste the suspicious SMS / WhatsApp / chat message…',url:'Paste a link, e.g. http://sbi-verify-login.xyz/kyc',email:'Paste the full email, ideally with headers (From:, Reply-To:, Subject:)…'};
 document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');mode=t.dataset.mode;
  $('shotBox').classList.toggle('hidden',mode!=='screenshot');$('inputText').classList.toggle('hidden',mode==='screenshot');
  $('inputText').placeholder=ph[mode]||'';$('inputText').rows=mode==='url'?2:8;$('err').textContent=''});
 const busy=(b,m)=>{$('go').disabled=b;$('status').innerHTML=b?'<span class="spinner"></span>'+m:''};
 function loadOCR(){return window.Tesseract?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=ok;s.onerror=()=>no(new Error('OCR engine could not be loaded (offline?). Paste the text instead.'));document.head.appendChild(s)})}
 form.onsubmit=async e=>{e.preventDefault();$('err').textContent='';$('result').classList.add('hidden');let text='';
  try{
   if(mode==='screenshot'){const f=$('shot').files[0];
    if(!f)throw new Error('Choose a screenshot image first.');
    if(!/^image\/(png|jpe?g|webp|gif|bmp)$/.test(f.type))throw new Error('Unsupported file type. Use PNG, JPG or WebP.');
    if(f.size>8*1024*1024)throw new Error('Image is larger than 8 MB.');
    busy(true,'Loading OCR engine…');await loadOCR();busy(true,'Reading text from image…');
    const r=await Tesseract.recognize(f,'eng');text=(r.data.text||'').trim();
    if(text.length<8)throw new Error('Could not read enough text from the image. Try a clearer screenshot or paste the text.');
    $('inputText').value=text;
   }else{text=$('inputText').value.trim();
    if(text.length<(mode==='url'?4:10))throw new Error(mode==='url'?'Enter a link to check.':'Enter at least a sentence of text to analyze.');
    if(text.length>20000)throw new Error('Text is too long (max 20,000 characters).');
    if(mode==='url'&&/\s/.test(text))throw new Error('Enter a single link without spaces.');
    busy(true,'Analyzing…');await new Promise(r=>setTimeout(r,350))}
   const kind=mode,base=SSA.run(mode==='screenshot'?'message':mode,text);if(mode==='screenshot')base.type='Screenshot';
   busy(true,'Asking AI to analyse (up to 35 s)…');let aiRes=null,aiErr='';
   try{aiRes=await SSA.ai(kind,text)}catch(x){aiErr=x.message||'AI unavailable'}
   const res=SSA.merge(base,aiRes,aiErr);
   SSHistory.add(res);$('result').innerHTML=ssResultHTML(res)+'<p class="mut">Saved to <a href="history.html" style="color:var(--cy)">History</a>.</p>';$('result').classList.remove('hidden');
  }catch(x){$('err').textContent=x.message||'Something went wrong.'}finally{busy(false)}};
 $('clearBtn').onclick=()=>{$('inputText').value='';$('shot').value='';$('result').classList.add('hidden');$('err').textContent=''}})();
