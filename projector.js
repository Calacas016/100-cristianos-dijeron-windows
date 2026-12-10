const $=id=>document.getElementById(id);
const ch=("BroadcastChannel"in window)?new BroadcastChannel("100cd-live"):null;
let last=null;
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(s){
 last=s;
 const q=s.questions[s.qIndex];
 const revealed=Array.isArray(s.projectorRevealed)?s.projectorRevealed:(s.revealed||[]);
 $("roundNo").textContent=s.round;
 $("questionCount").textContent=`PREGUNTA ${s.qIndex+1} / ${s.questions.length}`;
 $("questionText").textContent=q?.q||"¡QUE COMIENCE EL CONCURSO!";
 $("board").innerHTML='<div class="board-center"><span>100</span><b>CRISTIANOS</b><small>DIJERON</small></div>'+(q?q.a.map((a,i)=>`<div class="answer ${revealed.includes(i)?"revealed":"hidden-answer"}"><span class="num">${i+1}</span><span class="ans-text">${esc(a[0])}</span><span class="pts">${a[1]}</span></div>`).join(""):"");
 $("publicStrikes").innerHTML=[0,1,2].map(i=>`<span class="${i<s.strikes?"active":""}">✕</span>`).join("");
 $("publicTeams").innerHTML=s.teams.map((t,i)=>`<div class="public-team ${i===s.active?"active":""}" style="--team:${t.color}"><b>${esc(t.name)}</b><strong>${t.score}</strong></div>`).join("");
}
function lightShow(duration=6500){const stage=document.querySelector(".projector-stage");stage?.classList.remove("lights-show");void stage?.offsetWidth;stage?.classList.add("lights-show");setTimeout(()=>stage?.classList.remove("lights-show"),duration)}
function effect(sym,label){$("fxSymbol").textContent=sym;$("fxText").textContent=label;$("fxOverlay").classList.toggle("success",sym==="✓"||label.toUpperCase().includes("CORRECTA"));$("fxOverlay").classList.add("show");setTimeout(()=>$("fxOverlay").classList.remove("show"),2200)}
if(ch)ch.onmessage=e=>{
 if(e.data.type==="state")render(e.data.state);
 if(e.data.type==="effect")effect(e.data.symbol,e.data.label);
 if(e.data.type==="lights")lightShow(e.data.duration||6500);
 if(e.data.type==="winner"){$("winnerName").textContent=e.data.name;$("winnerScore").textContent=`${e.data.score} PUNTOS`;$("winOverlay").classList.add("show")}
};
try{const s=JSON.parse(localStorage.getItem("100cd-state"));if(s)render(s)}catch{}
window.addEventListener("storage",e=>{if(e.key==="100cd-state")try{render(JSON.parse(e.newValue))}catch{}});
