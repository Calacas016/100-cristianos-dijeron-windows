const $=id=>document.getElementById(id);
const defaultQuestions=[
 {q:"¿Qué personaje de la Biblia construyó un arca?",a:[["Noé",40],["Moisés",20],["David",15],["Abraham",10],["Salomón",6],["Jonás",4],["Pedro",3],["Pablo",2]]},
 {q:"Menciona algo que hizo David antes de ser rey",a:[["Derrotó a Goliat",35],["Cuidaba ovejas",25],["Tocaba el arpa",15],["Escribió salmos",10],["Fue soldado",6],["Sirvió a Saúl",4],["Oró a Dios",3],["Ungido por Samuel",2]]},
 {q:"¿Qué llevarías a un campamento cristiano?",a:[["Biblia",35],["Sleeping bag",20],["Ropa",15],["Linterna",10],["Agua",8],["Alimentos",5],["Libreta",4],["Repelente",3]]}
];
const fresh=()=>({teams:[{name:"LOS VALIENTES",score:0,color:"#20d9ff"},{name:"LOS ELEGIDOS",score:0,color:"#ff3ca6"}],active:0,strikes:0,qIndex:0,round:1,questions:structuredClone(defaultQuestions),revealed:[],projectorRevealed:[],stealEligible:false,roundAwarded:false,multiplier:1,sound:true,volume:.65,target:300,title:"100 CRISTIANOS DIJERON",started:false});
let state;try{state=JSON.parse(localStorage.getItem("100cd-state"))||fresh()}catch{state=fresh()}
state.stealEligible=!!state.stealEligible;state.roundAwarded=!!state.roundAwarded;state.projectorRevealed=Array.isArray(state.projectorRevealed)?state.projectorRevealed:(Array.isArray(state.revealed)?state.revealed.slice():[]);state.multiplier=[1,2,3].includes(Number(state.multiplier))?Number(state.multiplier):1;
let audioCtx;let projector=null;const channel=("BroadcastChannel"in window)?new BroadcastChannel("100cd-live"):null;
function save(){localStorage.setItem("100cd-state",JSON.stringify(state));$("saveState").textContent="● Guardado";sync()}
const LIBRARY_KEY="100cd-saved-games";
function getSavedGames(){try{return JSON.parse(localStorage.getItem(LIBRARY_KEY))||[]}catch{return []}}
function renderSavedGames(){
 const games=getSavedGames();
 $("savedGames").innerHTML=games.length?games.map(g=>`<option value="${esc(g.id)}">${esc(g.name)} · ${new Date(g.updatedAt).toLocaleString("es-MX")}</option>`).join(""):'<option value="">No hay juegos guardados</option>';
 $("savedGames").disabled=!games.length;
 $("loadSavedGame").disabled=!games.length;
 $("deleteSavedGame").disabled=!games.length;
}
function saveNamedGame(){
 const name=$("gameName").value.trim();
 if(!name){alert("Escribe un nombre para guardar el juego.");$("gameName").focus();return}
 const games=getSavedGames();
 const id=(crypto.randomUUID?crypto.randomUUID():String(Date.now()));
 games.unshift({id,name,updatedAt:Date.now(),state:structuredClone(state)});
 localStorage.setItem(LIBRARY_KEY,JSON.stringify(games));
 renderSavedGames();
 $("savedGames").value=id;
 $("savedStateMsg").textContent=`Guardado: ${name}`;
}
function loadNamedGame(){
 const id=$("savedGames").value;const game=getSavedGames().find(g=>g.id===id);
 if(!game)return;
 if(!confirm(`¿Cargar «${game.name}»? Se reemplazará la partida que está abierta.`))return;
 state=game.state;
 state.stealEligible=!!state.stealEligible;state.roundAwarded=!!state.roundAwarded;state.projectorRevealed=Array.isArray(state.projectorRevealed)?state.projectorRevealed:(Array.isArray(state.revealed)?state.revealed.slice():[]);
 state.multiplier=[1,2,3].includes(Number(state.multiplier))?Number(state.multiplier):1;
 save();renderSavedGames();$("savedStateMsg").textContent=`Partida cargada: ${game.name}`;
}
function deleteNamedGame(){
 const id=$("savedGames").value;const game=getSavedGames().find(g=>g.id===id);
 if(!game||!confirm(`¿Eliminar definitivamente «${game.name}»?`))return;
 localStorage.setItem(LIBRARY_KEY,JSON.stringify(getSavedGames().filter(g=>g.id!==id)));
 renderSavedGames();$("savedStateMsg").textContent="Partida eliminada";
}
function sync(){channel?.postMessage({type:"state",state});render()}
function render(){ $("showName").textContent=state.title.replace(/^100\s*/,"");$("titleInput").value=state.title;$("targetInput").value=state.target;$("volumeInput").value=state.volume;
 $("roundNo").textContent=state.round;$("questionCount").textContent=`PREGUNTA ${state.qIndex+1} / ${state.questions.length}`;$("questionText").textContent=state.questions[state.qIndex]?.q||"¡QUE COMIENCE EL CONCURSO!";
 const q=state.questions[state.qIndex];$("board").innerHTML='<div class="board-center"><span>100</span><b>CRISTIANOS</b><small>DIJERON</small></div>'+(q?q.a.map((a,i)=>`<div class="answer presenter-answer ${state.revealed.includes(i)?"presenter-selected":""}" title="Clic para revelar en proyección"><span class="num">${i+1}</span><span class="ans-text">${esc(a[0])}</span><span class="pts">${a[1]}</span></div>`).join(""):"");
 $("publicStrikes").innerHTML=[0,1,2].map(i=>`<span class="${i<state.strikes?"active":""}">✕</span>`).join("");
 $("publicTeams").innerHTML=state.teams.map((t,i)=>`<div class="public-team ${i===state.active?"active":""}" style="--team:${t.color}"><b>${esc(t.name)}</b><strong>${t.score}</strong></div>`).join("");
 $("teamsEditor").innerHTML=state.teams.map((t,i)=>`<div class="team-edit"><input type="text" maxlength="24" value="${esc(t.name)}" data-team="${i}" aria-label="Nombre equipo"><input type="color" value="${t.color}" data-color="${i}"><strong>${t.score}</strong></div>`).join("");
 $("questionSelect").innerHTML=state.questions.map((q,i)=>`<option value="${i}">${i+1}. ${esc(q.q)}</option>`).join("");$("questionSelect").value=state.qIndex;
 $("editQuestion").value=state.questions[state.qIndex]?.q||"";renderAnswersEditor();
 $("soundToggle").textContent=state.sound?"🔊 Audio":"🔇 Silencio";
 const total=roundPoints();
 $("roundPoints").textContent=total;
 $("multiplierSelect").value=String(state.multiplier);
 $("sumRoundPoints").disabled=state.roundAwarded||total===0;
 $("stealPoints").disabled=state.roundAwarded||!state.stealEligible||total===0;
 $("roundStatus").textContent=state.roundAwarded?"PUNTOS DE LA RONDA ENTREGADOS":state.stealEligible?"¡ROBO DISPONIBLE!":"Puntos revelados listos para sumar";
}
function renderAnswersEditor(){const q=state.questions[state.qIndex];$("answersEditor").innerHTML=q?q.a.map((a,i)=>`<div class="answer-edit"><input data-answer="${i}" value="${esc(a[0])}" placeholder="Respuesta ${i+1}"><input data-points="${i}" type="number" min="0" value="${a[1]}"><button data-remove="${i}" title="Eliminar">×</button></div>`).join("")+(q.a.length<8?'<button id="addAnswer">＋ Añadir respuesta</button>':""):""}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function tone(freq,dur=.22,type="triangle",gain=.15,delay=0,endFreq=null){
 if(!state.sound)return;
 try{
  audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==="suspended")audioCtx.resume();
  const now=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type=type;o.frequency.setValueAtTime(freq,now);
  if(endFreq)o.frequency.exponentialRampToValueAtTime(Math.max(1,endFreq),now+dur);
  g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(Math.max(.0002,gain*state.volume),now+.025);
  g.gain.exponentialRampToValueAtTime(.0001,now+dur);
  o.connect(g);g.connect(audioCtx.destination);o.start(now);o.stop(now+dur+.025);
 }catch{}
}
function sound(name){
 const seq=(notes,duration=.25,type="triangle",gain=.16,spacing=.11)=>notes.forEach((n,i)=>tone(n,duration,type,gain,i*spacing));
 const sounds={
  reveal:()=>{seq([392,523,659],.2,"triangle",.14,.075);tone(1046,.18,"sine",.08,.22)},
  error:()=>{tone(180,.62,"sawtooth",.2,0,65);tone(92,.78,"square",.11,.08,48);tone(330,.32,"triangle",.07,.2,130)},
  correct:()=>{seq([523,659,784,1047,1319],.3,"triangle",.19,.105);tone(1568,.62,"sine",.09,.5)},
  start:()=>{seq([330,392,494,587,784,988],.27,"sawtooth",.11,.12);seq([165,196,247],.48,"sine",.08,.2)},
  switch:()=>seq([392,494,587],.17,"triangle",.13,.09),
  win:()=>{seq([523,659,784,1047,1319,1568],.52,"triangle",.2,.17);seq([262,330,392,523],.7,"sine",.08,.22)},
  steal:()=>{seq([196,247,294,392,587,784],.3,"square",.12,.13);tone(988,.65,"triangle",.1,.72)},
  test:()=>seq([440,554,659,880],.24,"sine",.15,.14),
  music:()=>{seq([392,494,587,784,988,784,1175,988,1319],.36,"sawtooth",.075,.19);seq([196,196,247,294,392],.65,"sine",.07,.36)}
 };
 (sounds[name]||(()=>{}))();
}
function effect(symbol="✕",label="¡ERROR!"){const ov=$("fxOverlay");$("fxSymbol").textContent=symbol;$("fxText").textContent=label;ov.classList.toggle("success",symbol==="✓"||label.toUpperCase().includes("CORRECTA"));ov.classList.add("show");setTimeout(()=>ov.classList.remove("show"),2200);channel?.postMessage({type:"effect",symbol,label})}
function roundPoints(){
 const q=state.questions[state.qIndex];
 if(!q)return 0;
 return state.revealed.reduce((sum,i)=>sum+(Number(q.a[i]?.[1])||0),0);
}
function triggerLightShow(){
 const stage=document.querySelector(".stage");
 stage?.classList.remove("lights-show");
 void stage?.offsetWidth;
 stage?.classList.add("lights-show");
 setTimeout(()=>stage?.classList.remove("lights-show"),6500);
 channel?.postMessage({type:"lights",duration:6500});
}
function awardRoundPoints(teamIndex,label){
 if(state.roundAwarded)return;
 const basePoints=roundPoints();
 const points=basePoints*state.multiplier;
 if(points<=0)return;
 state.teams[teamIndex].score+=points;
 triggerLightShow();
 state.roundAwarded=true;
 state.stealEligible=false;
 sound("win");
 sound("music");
 effect("+"+points,label);
 save();
 if(state.teams[teamIndex].score>=state.target){
  state.active=teamIndex;
  setTimeout(showWinner,350);
 }
}
function sumRoundPoints(){
 if(state.roundAwarded)return;
 awardRoundPoints(state.active,"¡PUNTOS SUMADOS!");
}
function stealRoundPoints(){
 if(state.roundAwarded||!state.stealEligible)return;
 awardRoundPoints(1-state.active,"¡ROBO DE PUNTOS!");
}
function revealAt(i){const q=state.questions[state.qIndex];if(!q||i<0||i>=q.a.length||state.revealed.includes(i))return;state.revealed.push(i);state.projectorRevealed=Array.isArray(state.projectorRevealed)?state.projectorRevealed:[];if(!state.projectorRevealed.includes(i))state.projectorRevealed.push(i);sound("reveal");save()}
function reveal(){const q=state.questions[state.qIndex];if(!q)return;const i=q.a.findIndex((_,i)=>!state.revealed.includes(i));if(i<0)return;revealAt(i)}
function markError(){if(state.roundAwarded)return;state.strikes=Math.min(3,state.strikes+1);sound("error");if(state.strikes===3){state.stealEligible=true;effect("✕","¡OPORTUNIDAD DE ROBO!")}else{effect("✕","¡RESPUESTA INCORRECTA!")}save();if(state.strikes===3)setTimeout(()=>alert("¡Tres errores! El equipo contrario puede intentar robar los puntos. Si responde correctamente, pulsa «Robo de puntos»."),650)}
function nextQuestion(){if(!state.questions.length)return;state.qIndex=(state.qIndex+1)%state.questions.length;if(state.qIndex===0)state.round++;state.revealed=[];state.projectorRevealed=[];state.strikes=0;state.stealEligible=false;state.roundAwarded=false;state.multiplier=1;state.started=true;sound("start");save()}
function switchTeam(){state.active=1-state.active;state.strikes=0;sound("switch");save()}
function addScore(n){state.teams[state.active].score=Math.max(0,state.teams[state.active].score+n);if(n>0)triggerLightShow();sound(n>0?"correct":"switch");save();if(state.teams[state.active].score>=state.target)showWinner()}
function showWinner(){const t=state.teams[state.active];$("winnerName").textContent=t.name;$("winnerScore").textContent=`${t.score} PUNTOS`; $("winOverlay").classList.add("show");sound("win");channel?.postMessage({type:"winner",name:t.name,score:t.score})}
function openProjector(){projector=window.open("projector.html","100CD_PUBLIC","popup=yes,width=1280,height=800");if(!projector){alert("El navegador bloqueó la ventana. Permite ventanas emergentes para este sitio.");return}projector.focus();setTimeout(sync,300)}
$("board").addEventListener("click",e=>{const tile=e.target.closest(".answer");if(!tile)return;const tiles=[...$("board").querySelectorAll(".answer")];const i=tiles.indexOf(tile);if(i>=0)revealAt(i)});
$("startBtn").onclick=()=>{state.started=true;sound("start");save()};
$("nextBtn").onclick=nextQuestion;$("revealBtn").onclick=reveal;$("strikeBtn").onclick=markError;$("correctBtn").onclick=()=>{sound("correct");effect("✓","¡RESPUESTA CORRECTA!")};$("switchBtn").onclick=switchTeam;
$("sumRoundPoints").onclick=sumRoundPoints;$("stealPoints").onclick=stealRoundPoints;
$("multiplierSelect").onchange=e=>{state.multiplier=[1,2,3].includes(+e.target.value)?+e.target.value:1;save()};
$("addPoints").onclick=()=>addScore(Math.max(0,Number($("pointsInput").value)||0));$("subtractPoints").onclick=()=>addScore(-Math.max(0,Number($("pointsInput").value)||0));
$("openProjector").onclick=openProjector;$("soundToggle").onclick=()=>{state.sound=!state.sound;save()};$("fullscreenBtn").onclick=()=>document.documentElement.requestFullscreen?.();
$("newGameWin").onclick=()=>{$("winOverlay").classList.remove("show");state.teams.forEach(t=>t.score=0);state.qIndex=0;state.revealed=[];state.projectorRevealed=[];state.strikes=0;state.stealEligible=false;state.roundAwarded=false;state.round=1;save()};
$("teamsEditor").addEventListener("change",e=>{const i=e.target.dataset.team??e.target.dataset.color;if(i===undefined)return;if(e.target.dataset.team!==undefined)state.teams[i].name=e.target.value.toUpperCase();else state.teams[i].color=e.target.value;save()});
$("questionSelect").onchange=e=>{state.qIndex=+e.target.value;state.revealed=[];state.projectorRevealed=[];state.strikes=0;state.stealEligible=false;state.roundAwarded=false;state.multiplier=1;save()};
$("editQuestion").onchange=e=>{if(state.questions[state.qIndex]){state.questions[state.qIndex].q=e.target.value;save()}};
$("answersEditor").addEventListener("change",e=>{const q=state.questions[state.qIndex];if(!q)return;if(e.target.dataset.answer!==undefined)q.a[+e.target.dataset.answer][0]=e.target.value;if(e.target.dataset.points!==undefined)q.a[+e.target.dataset.points][1]=+e.target.value||0;save()});
$("answersEditor").addEventListener("click",e=>{if(e.target.dataset.remove!==undefined){state.questions[state.qIndex].a.splice(+e.target.dataset.remove,1);save()}if(e.target.id==="addAnswer"){state.questions[state.qIndex].a.push(["Nueva respuesta",1]);save()}});
$("newQuestion").onclick=()=>{state.questions.push({q:"Nueva pregunta",a:[["Respuesta 1",10]]});state.qIndex=state.questions.length-1;state.revealed=[];state.projectorRevealed=[];state.strikes=0;state.stealEligible=false;state.roundAwarded=false;save()};
$("saveQuestion").onclick=()=>{if(state.questions[state.qIndex])state.questions[state.qIndex].q=$("editQuestion").value;state.questions[state.qIndex].a=[...$("answersEditor").querySelectorAll(".answer-edit")].map(el=>[el.querySelector("[data-answer]").value,+el.querySelector("[data-points]").value||0]);save();alert("Pregunta guardada.")};
$("duplicateQuestion").onclick=()=>{state.questions.splice(state.qIndex+1,0,structuredClone(state.questions[state.qIndex]));state.qIndex++;save()};
$("deleteQuestion").onclick=()=>{if(state.questions.length<2){alert("Debe quedar al menos una pregunta.");return}if(confirm("¿Eliminar esta pregunta?")){state.questions.splice(state.qIndex,1);state.qIndex=Math.max(0,state.qIndex-1);state.revealed=[];state.projectorRevealed=[];save()}};
$("exportJson").onclick=()=>download(JSON.stringify(state.questions,null,2),"preguntas-100-cristianos.json");
$("importJson").onchange=async e=>{try{const data=JSON.parse(await e.target.files[0].text());if(!Array.isArray(data)||!data.every(q=>q.q&&Array.isArray(q.a)))throw Error();state.questions=data;state.qIndex=0;state.revealed=[];state.projectorRevealed=[];save();alert("Preguntas importadas.")}catch{alert("JSON no válido. Se esperaba una lista de preguntas con respuestas.")}e.target.value=""};
function parseBulkQuestions(raw){
 const lines=raw.replace(/\r/g,'').split('\n');
 const parsed=[];let current=null;let blankAfterAnswers=false;
 const startQuestion=line=>{
  const cleaned=line.replace(/^\s*(?:pregunta\s*)?(?:\d{1,3}[.)\-:]\s*)/i,'').replace(/^pregunta\s*:\s*/i,'').trim();
  if(!cleaned)return false;
  current={q:cleaned,a:[]};parsed.push(current);return true;
 };
 for(const rawLine of lines){
  const line=rawLine.trim();
  if(!line){if(current?.a.length)blankAfterAnswers=true;continue;}
  const isQuestion=/^(?:pregunta\s*:|\d{1,3}[.)\-:]\s*)/i.test(line);
  const tabParts=line.split('\t');
  let answer=null;
  if(tabParts.length>=2 && /^\d+$/.test(tabParts[1].trim())) answer=[tabParts[0].replace(/^[-•*]\s*/,''),Number(tabParts[1])];
  else {let m=line.match(/^[-•*]?\s*(.+?)\s*(?:[-–—:]\s*)(\d{1,3})\s*$/);if(m)answer=[m[1].trim(),Number(m[2])];else{m=line.match(/^[-•*]?\s*(.+?)\s*\((\d{1,3})\)\s*$/);if(m)answer=[m[1].trim(),Number(m[2])];}}
  if(isQuestion || !current || (blankAfterAnswers && !answer)){startQuestion(line);blankAfterAnswers=false;continue;}
  if(answer && answer[0]){if(current.a.length<8)current.a.push(answer);blankAfterAnswers=false;continue;}
  if(current.a.length===0)current.q+=' '+line;else current.a.push([line,0]);
  blankAfterAnswers=false;
 }
 return parsed.filter(q=>q.q&&q.a.length>0).map(q=>({q:q.q,a:q.a}));
}
async function pasteFromClipboard(){
 const box=$('bulkQuestions');
 try{if(!navigator.clipboard?.readText)throw Error('no clipboard');const value=await navigator.clipboard.readText();if(!value.trim())throw Error('empty');box.value=value;$('bulkStatus').textContent='Texto pegado. Ahora pulsa “Procesar y cargar preguntas”.';}
 catch{$('bulkStatus').textContent='No se pudo acceder al portapapeles. Toca el cuadro de texto, mantén presionado y selecciona Pegar; después pulsa “Procesar y cargar preguntas”.';box.focus();}
}
function processBulkQuestions(){
 const parsed=parseBulkQuestions($('bulkQuestions').value);
 if(!parsed.length){$('bulkStatus').textContent='No encontré preguntas completas. Usa una línea para la pregunta y debajo respuestas con puntaje, por ejemplo: Orar - 30.';return;}
 const missing=parsed.filter(q=>!q.a.length).length;
 if(!confirm(`Se cargarán ${parsed.length} preguntas y se reemplazará el banco actual. ¿Continuar?`))return;
 state.questions=parsed;state.qIndex=0;state.revealed=[];state.projectorRevealed=[];state.strikes=0;state.stealEligible=false;state.roundAwarded=false;state.multiplier=1;state.round=1;save();
 $('bulkStatus').textContent=`¡Listo! Se cargaron ${parsed.length} preguntas con sus respuestas y puntajes.`;
}
$('pasteClipboard').onclick=pasteFromClipboard;
$('processBulk').onclick=processBulkQuestions;
function download(content,name){const a=document.createElement("a"),u=URL.createObjectURL(new Blob([content],{type:"application/json"}));a.href=u;a.download=name;a.click();URL.revokeObjectURL(u)}
$("titleInput").onchange=e=>{state.title=e.target.value.toUpperCase();save()};$("targetInput").onchange=e=>{state.target=Math.max(1,+e.target.value||300);save()};$("volumeInput").oninput=e=>{state.volume=+e.target.value;localStorage.setItem("100cd-state",JSON.stringify(state))};$("testSound").onclick=()=>sound("test");
$("resetScores").onclick=()=>{if(confirm("¿Reiniciar los marcadores de ambos equipos?")){state.teams.forEach(t=>t.score=0);save()}};
$("saveNamedGame").onclick=saveNamedGame;
$("loadSavedGame").onclick=loadNamedGame;
$("deleteSavedGame").onclick=deleteNamedGame;
$("backupBtn").onclick=()=>download(JSON.stringify({current:state,savedGames:getSavedGames()},null,2),"respaldo-100-cristianos.json");
$("restoreBtn").onclick=()=>{const inp=document.createElement("input");inp.type="file";inp.accept=".json";inp.onchange=async()=>{try{const backup=JSON.parse(await inp.files[0].text());
if(backup.current){state=backup.current;localStorage.setItem(LIBRARY_KEY,JSON.stringify(backup.savedGames||[]));renderSavedGames()}else{state=backup}
state.projectorRevealed=Array.isArray(state.projectorRevealed)?state.projectorRevealed:(Array.isArray(state.revealed)?state.revealed.slice():[]);
save();alert("Respaldo restaurado.")}catch{alert("Archivo de respaldo no válido.")}};inp.click()};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));$("questionsPanel").classList.toggle("hidden",b.dataset.tab!=="questions");$("settingsPanel").classList.toggle("hidden",b.dataset.tab!=="settings")});
if(channel)channel.onmessage=e=>{if(e.data.type==="state")render();if(e.data.type==="effect")effect(e.data.symbol,e.data.label);if(e.data.type==="winner"){ $("winnerName").textContent=e.data.name;$("winnerScore").textContent=`${e.data.score} PUNTOS`;$("winOverlay").classList.add("show")}};
render();renderSavedGames();if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
