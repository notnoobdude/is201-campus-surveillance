// Simulator UI. Everything shown is generated from SIM_DATA through SIM_ENGINE.
(function () {
  const D = window.SIM_DATA, E = window.SIM_ENGINE, M = D.MODEL;
  const $ = s => document.querySelector(s);
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const short = v => v.label.replace(/ \(default.*$/, "");
  let state = Object.assign({}, D.PRESETS[0].state);
  let prev = null, lastVar = null, activePreset = "default";
  let shown = {};

  // ---- controls
  function buildControls() {
    $("#controls").innerHTML = D.VARIABLES.map((v, i) => '<fieldset><legend><span class="n">V' + (i + 1) + '</span>' + esc(v.label) + '</legend>' +
      v.options.map((o, k) => '<label class="opt"><input type="radio" name="' + v.id + '" value="' + k + '"' + (state[v.id] === k ? " checked" : "") + '><span class="t"><span class="k">' + o.key + '</span>' + esc(o.label) + '</span></label>').join("") + '</fieldset>').join("");
    $("#presets").innerHTML = D.PRESETS.map(p => '<button type="button" data-p="' + p.id + '" aria-pressed="' + (p.id === activePreset) + '">' + esc(p.label) + '</button>').join("");
    $("#controls").addEventListener("change", e => {
      const t = e.target; if (t.type !== "radio") return;
      prev = Object.assign({}, state); state[t.name] = +t.value; lastVar = t.name; activePreset = null; update();
    });
    $("#presets").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      const p = D.PRESETS.find(x => x.id === b.dataset.p);
      prev = Object.assign({}, state); state = Object.assign({}, p.state); lastVar = null; activePreset = p.id;
      D.VARIABLES.forEach(v => { const r = document.querySelector('input[name="' + v.id + '"][value="' + state[v.id] + '"]'); if (r) r.checked = true; });
      $("#presetnote").textContent = p.note; update();
    });
    $("#presetnote").textContent = D.PRESETS[0].note;
  }

  // ---- indicators
  function buildIndicators() {
    $("#indicators").innerHTML = D.INDICATORS.map(i => '<div class="ind" id="ind-' + i.id + '"><div class="code" aria-hidden="true">' + i.id + '</div>' +
      '<div class="name">' + esc(i.name) + '<small>' + esc(i.area) + '</small></div>' +
      '<div class="val"><span class="dl" id="dl-' + i.id + '"></span><span id="v-' + i.id + '" aria-live="polite">50</span></div>' +
      '<div class="track" role="img" aria-label="' + esc(i.name) + ' score"><i id="b-' + i.id + '" style="width:50%"></i></div>' +
      '<div class="meta" id="m-' + i.id + '"></div>' +
      '<details><summary>Calculation</summary><p class="calc" id="c-' + i.id + '"></p></details></div>').join("");
  }
  function tickNumber(id, from, to) {
    const el = $("#v-" + id);
    if (reduce || from === to) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 450;
    (function f(t) { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(from + (to - from) * k); if (k < 1) requestAnimationFrame(f); })(t0);
  }
  function renderIndicators(now) {
    D.INDICATORS.forEach(i => {
      const o = now[i.id], was = shown[i.id];
      tickNumber(i.id, was === undefined ? M.baseline : was, o.score);
      $("#b-" + i.id).style.width = o.score + "%";
      $("#ind-" + i.id).classList.toggle("low", o.score < M.baseline);
      const dl = $("#dl-" + i.id);
      if (was !== undefined && was !== o.score) {
        const d = o.score - was; dl.textContent = (d > 0 ? "\u25b2 +" : "\u25bc \u2212") + Math.abs(d); dl.className = "dl show " + (d > 0 ? "up" : "down");
        clearTimeout(dl._t); dl._t = setTimeout(() => dl.className = "dl", 3000);
      }
      shown[i.id] = o.score;
      $("#m-" + i.id).innerHTML = (i.docScored ? '<span class="docv">doc sample scores</span> ' : '<span class="hyp">hypothetical values</span> ') + o.firingCount + " rules moving this score" + (o.hypCount ? ", " + o.hypCount + " hypothetical" : "") + (o.clamped ? " \u00b7 capped at " + o.score : "");
      const parts = o.parts.filter(p => p.effect !== 0);
      $("#c-" + i.id).innerHTML = M.baseline + " baseline" + parts.map(p => ' <span class="' + (p.effect > 0 ? "pos" : "neg") + '" title="' + esc(p.key + " " + E.ifText(p)) + '">' + E.sign(p.effect) + "<sup>" + p.key + "</sup></span>").join("") + " = " + o.raw + (o.clamped ? " \u2192 capped to " + o.score : "") + '<br><span class="legend">Superscripts are rule IDs; see the rules table below and the Model page.</span>';
    });
  }

  // ---- findings
  function renderWhy(w, now) {
    let html = "";
    if (w.first) {
      const all = Object.values(now).flatMap(o => o.parts.filter(p => p.effect !== 0).map(p => ({ o, p }))).sort((a, b) => Math.abs(b.p.effect) - Math.abs(a.p.effect)).slice(0, 4);
      html = "<p>Starting state: every indicator begins at " + M.baseline + " and the rules for the chosen options are added. The largest effects right now:</p><ul class='plain'>" +
        all.map(({ o, p }) => '<li class="' + (p.effect > 0 ? "up" : "down") + '"><b>' + esc(E.indById[o.id].name) + "</b> " + E.sign(p.effect) + " (" + p.key + ") \u2014 " + esc(E.ifText(p)) + '<span class="because">Because: ' + esc(partBecause(p)) + "</span></li>").join("") + "</ul>";
    } else if (!w.items.length) {
      html = "<p>No indicator changed with the last choice.</p>";
    } else {
      html = "<ul class='plain'>" + w.items.map(it => {
        const head = '<b>' + esc(it.ind.name) + "</b> " + (it.delta === 0 ? "unchanged at " + it.to + " (rules shifted but cancelled out or hit the cap)" : (it.delta > 0 ? "\u25b2 +" : "\u25bc \u2212") + Math.abs(it.delta) + " (" + it.from + " \u2192 " + it.to + ")");
        const causes = it.causes.sort((a, b) => Math.abs(b.to - b.from) - Math.abs(a.to - a.from)).slice(0, 4).map(c =>
          '<span class="because"><span class="pill' + (c.part.kind === "interaction" ? " lit" : "") + '">' + c.part.key + "</span>" + esc(E.ifText(c.part)) + ": " + E.sign(c.from) + " \u2192 " + E.sign(c.to) + (c.part.hyp ? ' <span class="hyp">hypothetical value</span>' : "") + ". Because: " + esc(partBecause(c.part)) + "</span>").join("");
        return '<li class="' + (it.delta >= 0 ? "up" : "down") + '">' + head + causes + "</li>";
      }).join("") + "</ul>";
    }
    $("#why").innerHTML = html;
  }
  function partBecause(p) { return p.kind === "rule" ? p.rule.because : p.ix.justification; }

  function renderWho(now) {
    const gains = [], loses = [];
    D.VARIABLES.forEach(v => {
      const o = v.options[state[v.id]], lit = lastVar === v.id ? " lit" : "";
      gains.push('<li><span class="pill' + lit + '">' + esc(short(v).split(" ")[0]) + " " + o.key + "</span>" + esc(o.gain) + "</li>");
      loses.push('<li><span class="pill' + lit + '">' + esc(short(v).split(" ")[0]) + " " + o.key + "</span>" + esc(o.lose) + "</li>");
    });
    const hi = D.INDICATORS.filter(i => now[i.id].score >= 65).map(i => i.people.split(",")[0].toLowerCase() + " (" + i.name + " " + now[i.id].score + ")");
    const lo = D.INDICATORS.filter(i => now[i.id].score <= 35).map(i => i.people.split(",")[0].toLowerCase() + " (" + i.name + " " + now[i.id].score + ")");
    $("#who").innerHTML = '<div class="gl"><div><p class="label">Gains</p><ul class="plain">' + gains.join("") + '</ul></div><div><p class="label">Loses</p><ul class="plain">' + loses.join("") + "</ul></div></div>" +
      "<p><b>By indicator:</b> " + (hi.length ? "protected on " + esc(hi.join("; ")) + ". " : "No indicator is above 65. ") + (lo.length ? "At risk: " + esc(lo.join("; ")) + "." : "No indicator is below 35.") + "</p>";
  }

  function renderTrade(now) {
    const scores = D.INDICATORS.map(i => ({ i, s: now[i.id].score })).sort((a, b) => b.s - a.s);
    const hi = scores[0], lo = scores[scores.length - 1];
    let html = "<p>This setup is strongest on <b>" + esc(hi.i.name) + "</b> (" + hi.s + ") and weakest on <b>" + esc(lo.i.name) + "</b> (" + lo.s + "). " +
      (scores.filter(x => x.s < M.baseline).length ? "Below the " + M.baseline + " baseline: " + esc(scores.filter(x => x.s < M.baseline).map(x => x.i.name).join(", ")) + "." : "No indicator is below the " + M.baseline + " baseline, but the security-reach indicator shows what the setup gives up.") + "</p>";
    let vars = lastVar ? [lastVar] : D.VARIABLES.map(v => v.id);
    const rows = [];
    vars.forEach(vid => E.tradeoff(state, vid).forEach(t => {
      if (t.ups.length && t.downs.length) rows.push({ vid, t });
    }));
    const take = lastVar ? rows : rows.sort((a, b) => Math.min(b.t.ups.length, b.t.downs.length) - Math.min(a.t.ups.length, a.t.downs.length)).slice(0, 3);
    if (take.length) {
      html += "<p class='label'>" + (lastVar ? "Alternatives to the choice you just made" : "Examples of choices that trade one value for another") + "</p><ul class='plain'>" + take.map(({ vid, t }) =>
        "<li class='up'>Switching <b>" + esc(short(E.varById[vid])) + "</b> to <b>" + esc(t.option.label) + "</b> would raise " + esc(t.ups.map(u => u.ind.name + " +" + u.d).join(", ")) + " but lower " + esc(t.downs.map(u => u.ind.name + " \u2212" + Math.abs(u.d)).join(", ")) + ".</li>").join("") + "</ul>";
    } else if (lastVar) html += "<p>Every alternative for that variable moves the indicators the same way, so no trade-off arises from it in this combination.</p>";
    html += "<p class='legend'>No single combination is best on every indicator: try the recommended setup, then switch analytics to facial recognition and watch security reach rise while privacy, equity and cybersecurity fall.</p>";
    $("#trade").innerHTML = html;
  }

  // ---- rules firing table
  let prevKeys = {};
  function renderRules(now) {
    const rows = [];
    D.INDICATORS.forEach(i => now[i.id].parts.filter(p => p.effect !== 0).forEach(p => rows.push({ i, p })));
    const cur = {};
    $("#rules tbody").innerHTML = rows.map(({ i, p }) => {
      const k = i.id + p.key, changed = prev && prevKeys[k] !== p.effect;
      cur[k] = p.effect;
      return '<tr class="' + (changed ? "changed" : "") + '"><td class="mono">' + p.key + (p.kind === "interaction" ? ' <span class="pill lit">INT</span>' : "") + '</td><td>IF ' + esc(E.ifText(p)) + '</td><td class="mono">' + i.id.toUpperCase() + " " + esc(i.name.split(" and ")[0]) + " <b>" + E.sign(p.effect) + "</b>" + (p.hyp ? ' <span class="hyp">hypothetical value</span>' : ' <span class="docv">doc</span>') + "</td><td>" + esc(partBecause(p)) + "</td></tr>";
    }).join("");
    $("#rulecount").textContent = rows.length + " rules moving scores";
    prevKeys = cur;
  }

  let feed;
  function update() {
    const now = E.compute(state);
    const w = E.why(prev, state);
    renderIndicators(now); renderWhy(w, now); renderWho(now); renderTrade(now); renderRules(now);
    if (feed && prev) feed.configChanged(prev, state);
    $("#presets").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.p === activePreset));
  }

  buildControls(); buildIndicators();
  feed = window.SIM_FEED.create(document.querySelector("#feedroot"), () => state);
  feed.configChanged(null, state);
  update();
})();
