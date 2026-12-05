import { createEngine, VARIABLES } from './sim/engine.js';

const engine = createEngine();
const $ = (s) => document.querySelector(s);

function renderControls() {
  $('#controls').innerHTML = VARIABLES.map((v) =>
    `<div class="ctl"><label for="${v.id}">${v.label}</label>
     <select id="${v.id}">${v.options.map((o, i) => `<option value="${i}">${o}</option>`).join('')}</select></div>`).join('');
  VARIABLES.forEach((v) => $('#' + v.id).addEventListener('change', (e) => engine.setVar(v.id, +e.target.value)));
}
function renderScores() {
  $('#scores').innerHTML = engine.scores().map((s) =>
    `<li><span>${s.label}</span><span>${s.value ?? 'not scored yet'}</span></li>`).join('');
}
function addEvent() {
  const e = engine.step();
  const li = document.createElement('li');
  li.textContent = `[${e.ts}] ${e.type} · ${e.zone} · ${e.subject} (simulated)`;
  $('#feed').prepend(li);
  renderScores();
}
let timer = null;
function toggleRun() {
  const btn = $('#btn-run');
  if (timer) { clearInterval(timer); timer = null; btn.setAttribute('aria-pressed', 'false'); btn.textContent = 'Run'; }
  else { timer = setInterval(addEvent, 1000); btn.setAttribute('aria-pressed', 'true'); btn.textContent = 'Pause'; }
}
$('#btn-step').addEventListener('click', addEvent);
$('#btn-run').addEventListener('click', toggleRun);
$('#btn-reset').addEventListener('click', () => { engine.reset(); $('#feed').innerHTML = ''; renderScores(); });
renderControls();
renderScores();
