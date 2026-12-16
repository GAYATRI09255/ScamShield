/* Analysis history (localStorage) + history page */
const SSHistory={KEY:'scamShieldAnalysisHistory_v1',
 all(){try{return JSON.parse(localStorage.getItem(this.KEY)||'[]')}catch(e){return[]}},
 add(r){const a=this.all();a.unshift(r);try{localStorage.setItem(this.KEY,JSON.stringify(a.slice(0,100)))}catch(e){}},
 remove(id){try{localStorage.setItem(this.KEY,JSON.stringify(this.all().filter(x=>x.id!==id)))}catch(e){}},
 clear(){try{localStorage.removeItem(this.KEY)}catch(e){}}};
function ssEsc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function ssResultHTML(r){
 const eng=r.engine||'rules',ai=eng==='ai+rules';
 const badge=ai?`<p class="engine ai"><b>AI-generated analysis</b> (${ssEsc(r.model||'AI model')}) combined with local rules. AI can be wrong.</p>`
  :`<p class="engine rules"><b>Local rules only</b> — AI analysis was not used${r.aiError?': '+ssEsc(r.aiError):''}.</p>`;
 const url=r.type==='URL'?'<p class="engine rules"><b>Link not verified.</b> The link was not opened or checked against any live reputation service; this is based only on the text of the link.</p>':'';
 const flags=r.flags.length?'<ul class="flags">'+r.flags.map(f=>`<li><b>${ssEsc(f.name)}</b>${f.source?` <span class="tag ${f.source}">${f.source==='ai'?'AI':'Rules'}</span>`:''} — ${ssEsc(f.why)}</li>`).join('')+'</ul>':'<p class="mut">No common scam indicators found. That does not prove it is safe.</p>';
 return `${badge}<div class="score"><span class="num lvl-${r.level.toLowerCase()}">${r.score}</span><div style="flex:1"><span class="pill ${r.level.toLowerCase()}">${r.level.toUpperCase()} RISK</span>${r.category?` <span class="pill cat">${ssEsc(r.category)}</span>`:''}<div class="meter" style="margin-top:8px"><i style="width:${r.score}%"></i></div></div></div>
${r.explanation?`<h3>Explanation</h3><p>${ssEsc(r.explanation)}</p>`:''}${url}
<h3>Indicators</h3>${flags}
<h3>Recommended actions</h3><ul class="flags">${r.advice.map(a=>`<li>${ssEsc(a)}</li>`).join('')}</ul>
${r.confidence?`<p class="mut"><b>AI confidence:</b> ${ssEsc(r.confidence)}${ai&&r.aiScore!=null?` · AI score ${r.aiScore}, rules score ${r.rulesScore}`:''}</p>`:''}
<p class="disclaimer">${r.uncertainty?ssEsc(r.uncertainty)+' ':''}This is an automated estimate, not a guarantee. It can miss scams or flag genuine messages. When in doubt, contact the organisation using an official number you look up yourself.</p>`}
(function(){const list=document.getElementById('historyList');if(!list)return;
 function render(){const a=SSHistory.all();document.getElementById('histCount').textContent=a.length+' saved';
  list.innerHTML=a.length?'':'<div class="card mut">No analyses yet. Run one on the Analyze page.</div>';
  a.forEach(r=>{const d=document.createElement('div');d.className='card';
   d.innerHTML=`<div class="hist-item"><div><span class="pill ${r.level.toLowerCase()}">${r.level.toUpperCase()} · ${r.score}</span> <b>${ssEsc(r.type)}</b> <span class="mut">${new Date(r.time).toLocaleString()}</span><div class="snip">${ssEsc(r.snippet)}</div></div><div class="row"><button class="btn ghost" data-v>View</button><button class="btn ghost" data-d>Delete</button></div></div><div class="hidden" data-r>${ssResultHTML(r)}</div>`;
   d.querySelector('[data-v]').onclick=()=>d.querySelector('[data-r]').classList.toggle('hidden');
   d.querySelector('[data-d]').onclick=()=>{SSHistory.remove(r.id);render()};list.appendChild(d)})}
 document.getElementById('clearHist').onclick=()=>{if(confirm('Delete all saved analyses?')){SSHistory.clear();render()}};render()})();
