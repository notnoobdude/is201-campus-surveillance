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
  let pin = null; // snapshot of settings A, or null
  let shownCompare = {};
  let openTrace = null;

  function setRadios() {
    D.VARIABLES.forEach(v => {
      const r = document.querySelector('input[name="' + v.id + '"][value="' + state[v.id] + '"]');
      if (r) r.checked = true;
    });
    markDiffFromA();
  }

  function markDiffFromA() {
    D.VARIABLES.forEach(v => {
      const fs = document.querySelector('fieldset[data-v="' + v.id + '"]');
      if (!fs) return;
      const differs = pin && pin[v.id] !== state[v.id];
      fs.classList.toggle("differs", !!differs);
      const tag = fs.querySelector(".diff-a");
      if (tag) tag.hidden = !differs;
    });
  }

  // ---- controls
  function buildControls() {
    $("#controls").innerHTML = D.VARIABLES.map((v, i) =>
      '<fieldset data-v="' + v.id + '"><legend><span class="n">V' + (i + 1) + '</span>' + esc(v.label) +
      ' <span class="diff-a" hidden>≠ A</span></legend>' +
      v.options.map((o, k) => '<label class="opt"><input type="radio" name="' + v.id + '" value="' + k + '"' +
        (state[v.id] === k ? " checked" : "") + '><span class="t"><span class="k">' + o.key + '</span>' +
        esc(o.label) + "</span></label>").join("") + "</fieldset>").join("");
    $("#presets").innerHTML = D.PRESETS.map(p =>
      '<button type="button" data-p="' + p.id + '" aria-pressed="' + (p.id === activePreset) + '">' +
      '<span class="preset-label">' + esc(p.label) + '</span>' +
      '<span class="preset-rationale">' + esc(p.rationale) + "</span></button>").join("");
    $("#controls").addEventListener("change", e => {
      const t = e.target; if (t.type !== "radio") return;
      prev = Object.assign({}, state); state[t.name] = +t.value; lastVar = t.name; activePreset = null; update();
    });
    $("#presets").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      const p = D.PRESETS.find(x => x.id === b.dataset.p);
      prev = Object.assign({}, state); state = Object.assign({}, p.state); lastVar = null; activePreset = p.id;
      setRadios(); update();
    });
    $("#presetnote").textContent = D.PRESETS[0].note;

    $("#btn-pin").addEventListener("click", () => {
      pin = Object.assign({}, state);
      shownCompare = {};
      update();
      const panel = $("#compare-body");
      if (panel) panel.scrollIntoView({ block: "nearest" });
    });
    $("#btn-swap").addEventListener("click", () => {
      if (!pin) return;
      const a = Object.assign({}, pin);
      pin = Object.assign({}, state);
      prev = Object.assign({}, state);
      state = a;
      lastVar = null;
      activePreset = null;
      setRadios();
      update();
    });
    $("#btn-load-a").addEventListener("click", () => {
      if (!pin) return;
      prev = Object.assign({}, state);
      state = Object.assign({}, pin);
      lastVar = null;
      activePreset = null;
      setRadios();
      update();
    });
    $("#btn-clear-pin").addEventListener("click", () => {
      pin = null;
      shownCompare = {};
      openTrace = openTrace; // keep trace
      update();
    });
  }

  // ---- indicators + trace
  function buildIndicators() {
    $("#indicators").innerHTML = D.INDICATORS.map(i =>
      '<div class="ind" id="ind-' + i.id + '">' +
        '<button type="button" class="ind-open" id="btn-ind-' + i.id + '" aria-expanded="false" aria-controls="trace-' + i.id + '">' +
          '<span class="code" aria-hidden="true">' + i.id + "</span>" +
          '<span class="name">' + esc(i.name) + "<small>" + esc(i.area) + " · open to trace rules</small></span>" +
          '<span class="val"><span class="dl" id="dl-' + i.id + '"></span><span id="v-' + i.id + '">50</span></span>' +
          '<span class="track" aria-hidden="true"><i id="b-' + i.id + '" style="width:50%"></i></span>' +
          '<span class="meta" id="m-' + i.id + '"></span>' +
        "</button>" +
        '<div class="trace" id="trace-' + i.id + '" hidden></div>' +
      "</div>").join("");
    $("#indicators").addEventListener("click", e => {
      const b = e.target.closest(".ind-open"); if (!b) return;
      const id = b.id.replace("btn-ind-", "");
      toggleTrace(id);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && openTrace) { toggleTrace(openTrace); e.preventDefault(); }
    });
  }

  function toggleTrace(id) {
    openTrace = openTrace === id ? null : id;
    renderTraces(E.compute(state));
    highlightRules();
    const btn = $("#btn-ind-" + (openTrace || id));
    if (btn && openTrace) btn.focus();
  }

  function partBecause(p) { return p.kind === "rule" ? p.rule.because : p.ix.justification; }

  function renderTraces(now) {
    D.INDICATORS.forEach(i => {
      const btn = $("#btn-ind-" + i.id);
      const panel = $("#trace-" + i.id);
      const open = openTrace === i.id;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
      $("#ind-" + i.id).classList.toggle("open", open);
      if (!open) return;
      const o = now[i.id];
      const fired = o.parts.filter(p => p.effect !== 0);
      const rules = fired.filter(p => p.kind === "rule");
      const ints = fired.filter(p => p.kind === "interaction");
      const line = (p) =>
        '<li class="' + (p.effect > 0 ? "up" : "down") + '">' +
        '<span class="pill' + (p.kind === "interaction" ? " lit" : "") + '">' + esc(p.key) +
        (p.kind === "interaction" ? " INT" : "") + "</span>" +
        "<b class='mono'>" + E.sign(p.effect) + "</b> " +
        (p.hyp ? '<span class="hyp">hypothetical value</span> ' : '<span class="docv">doc</span> ') +
        "IF " + esc(E.ifText(p)) +
        '<span class="because">Because: ' + esc(partBecause(p)) + "</span></li>";
      panel.innerHTML =
        '<p class="label">Trace of ' + esc(i.name) + "</p>" +
        '<p class="calc mono" id="trace-sum-' + i.id + '">' + M.baseline + " baseline" +
        fired.map(p => ' <span class="' + (p.effect > 0 ? "pos" : "neg") + '">' + E.sign(p.effect) +
          "<sup>" + p.key + "</sup></span>").join("") +
        " = " + o.raw + (o.clamped ? " → capped to " + o.score : "") +
        " · final <b>" + o.score + "</b></p>" +
        (rules.length ? "<p class='label'>Rules that fired</p><ul class='plain'>" + rules.map(line).join("") + "</ul>" : "<p>No main-rule effects on this score.</p>") +
        (ints.length ? "<p class='label'>Interactions (each is its own line)</p><ul class='plain'>" + ints.map(line).join("") + "</ul>" : "<p class='legend'>No interaction is firing on this indicator.</p>") +
        "<p class='legend mono'>Matching rows in the Rules firing now table are highlighted. Full register: <a href='./model.html#rules'>model page</a>.</p>";
    });
  }

  function tickNumber(el, from, to) {
    if (!el) return;
    if (reduce || from === to || from === undefined) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 450;
    (function f(t) { const k = Math.min(1, (t - t0) / dur); el.textContent = String(Math.round(from + (to - from) * k)); if (k < 1) requestAnimationFrame(f); })(t0);
  }

  function renderIndicators(now) {
    D.INDICATORS.forEach(i => {
      const o = now[i.id], was = shown[i.id];
      tickNumber($("#v-" + i.id), was === undefined ? M.baseline : was, o.score);
      $("#b-" + i.id).style.width = o.score + "%";
      $("#ind-" + i.id).classList.toggle("low", o.score < M.baseline);
      const dl = $("#dl-" + i.id);
      if (was !== undefined && was !== o.score) {
        const d = o.score - was;
        dl.textContent = (d > 0 ? "▲ +" : "▼ −") + Math.abs(d);
        dl.className = "dl show " + (d > 0 ? "up" : "down");
        clearTimeout(dl._t); dl._t = setTimeout(() => { dl.className = "dl"; }, 3000);
      }
      shown[i.id] = o.score;
      $("#m-" + i.id).innerHTML = (i.docScored ? '<span class="docv">doc sample scores</span> ' : '<span class="hyp">hypothetical values</span> ') +
        o.firingCount + " rules moving this score" + (o.hypCount ? ", " + o.hypCount + " hypothetical" : "") +
        (o.clamped ? " · capped at " + o.score : "");
    });
    renderTraces(now);
  }

  // ---- compare mode
  function renderCompare() {
    const on = !!pin;
    $("#compare").hidden = false;
    $("#compare").classList.toggle("pinned", on);
    ["btn-swap", "btn-load-a", "btn-clear-pin"].forEach(id => { $("#" + id).disabled = !on; });
    $("#btn-pin").setAttribute("aria-pressed", on ? "true" : "false");
    $("#btn-pin").textContent = on ? "Re-pin current as A" : "Pin as A";
    $("#compare-status").textContent = on
      ? "A is pinned. Changes you make now are B. Scores, deltas and differing rules update live."
      : "Pin the current setup as A, then change decisions or load a preset as B. Useful for a contrasting-decisions demo.";
    const body = $("#compare-body");
    if (!on) {
      body.innerHTML = "";
      body.hidden = true;
      markDiffFromA();
      return;
    }
    body.hidden = false;
    const c = E.compare(pin, state);
    const same = !c.vars.length;
    let varsHtml = same
      ? "<p>A and B have the same decisions, so every delta is 0. Change a variable or load a different preset.</p>"
      : '<div class="tablewrap"><table><caption>Decisions that differ</caption><thead><tr><th>Variable</th><th>A</th><th>B</th></tr></thead><tbody>' +
        c.vars.map(v => "<tr><td>" + esc(v.label) + '</td><td class="mono">' + v.optionA.key + " " + esc(v.optionA.label) +
          '</td><td class="mono">' + v.optionB.key + " " + esc(v.optionB.label) + "</td></tr>").join("") +
        "</tbody></table></div>";
    let indHtml = '<div class="tablewrap"><table id="compare-inds"><caption>Indicators · A vs B · Δ is B minus A</caption><thead><tr><th>Indicator</th><th class="num">A</th><th class="num">B</th><th class="num">Δ</th></tr></thead><tbody>' +
      c.inds.map(({ i, a, b, delta }) =>
        '<tr data-ind="' + i.id + '" data-a="' + a.score + '" data-b="' + b.score + '" data-delta="' + delta + '"><td><span class="mono">' + i.id + "</span> " + esc(i.name) +
        (a.clamped || b.clamped ? ' <span class="legend">capped</span>' : "") +
        '</td><td class="num mono" data-a>' + a.score + '</td><td class="num mono" data-b id="cmp-b-' + i.id + '">' + b.score +
        '</td><td class="num mono ' + (delta > 0 ? "pos" : delta < 0 ? "neg" : "") + '" id="cmp-d-' + i.id + '">' +
        E.sign(delta) + "</td></tr>").join("") +
      "</tbody></table></div>";
    let diffHtml = !c.diffs.length
      ? "<p>No rule or interaction effect differs between A and B.</p>"
      : '<div class="tablewrap scroll"><table><caption>Rules and interactions whose effects differ</caption><thead><tr><th>Rule</th><th>Indicator</th><th class="num">A</th><th class="num">B</th><th>IF / Because</th></tr></thead><tbody>' +
        c.diffs.map(d =>
          "<tr><td class='mono'>" + esc(d.key) + (d.part.kind === "interaction" ? ' <span class="pill lit">INT</span>' : "") +
          (d.part.hyp ? ' <span class="hyp">hypothetical value</span>' : ' <span class="docv">doc</span>') +
          "</td><td>" + d.i.id.toUpperCase() + " " + esc(d.i.name.split(" and ")[0]) +
          '</td><td class="num mono">' + E.sign(d.from) + '</td><td class="num mono">' + E.sign(d.to) +
          "</td><td>IF " + esc(E.ifText(d.part)) + '<span class="because">Because: ' + esc(partBecause(d.part)) + "</span></td></tr>").join("") +
        "</tbody></table></div>";
    body.innerHTML = varsHtml + indHtml + diffHtml;
    // tick B scores and deltas after paint
    c.inds.forEach(({ i, b, delta }) => {
      const was = shownCompare[i.id];
      tickNumber($("#cmp-b-" + i.id), was ? was.b : b.score, b.score);
      const dEl = $("#cmp-d-" + i.id);
      if (dEl) {
        if (!reduce && was && was.delta !== delta) {
          const t0 = performance.now(), from = was.delta, dur = 450;
          (function f(t) {
            const k = Math.min(1, (t - t0) / dur);
            dEl.textContent = E.sign(Math.round(from + (delta - from) * k));
            if (k < 1) requestAnimationFrame(f);
          })(t0);
        } else dEl.textContent = E.sign(delta);
      }
      shownCompare[i.id] = { b: b.score, delta };
    });
    markDiffFromA();
  }

  // ---- findings
  function renderWhy(w, now) {
    let html = "";
    if (w.first) {
      const all = Object.values(now).flatMap(o => o.parts.filter(p => p.effect !== 0).map(p => ({ o, p }))).sort((a, b) => Math.abs(b.p.effect) - Math.abs(a.p.effect)).slice(0, 4);
      html = "<p>Starting state: every indicator begins at " + M.baseline + " and the rules for the chosen options are added. The largest effects right now:</p><ul class='plain'>" +
        all.map(({ o, p }) => '<li class="' + (p.effect > 0 ? "up" : "down") + '"><b>' + esc(E.indById[o.id].name) + "</b> " + E.sign(p.effect) + " (" + p.key + ") — " + esc(E.ifText(p)) + '<span class="because">Because: ' + esc(partBecause(p)) + "</span></li>").join("") + "</ul>";
    } else if (!w.items.length) {
      html = "<p>No indicator changed with the last choice.</p>";
    } else {
      html = "<ul class='plain'>" + w.items.map(it => {
        const head = "<b>" + esc(it.ind.name) + "</b> " + (it.delta === 0 ? "unchanged at " + it.to + " (rules shifted but cancelled out or hit the cap)" : (it.delta > 0 ? "▲ +" : "▼ −") + Math.abs(it.delta) + " (" + it.from + " → " + it.to + ")");
        const causes = it.causes.sort((a, b) => Math.abs(b.to - b.from) - Math.abs(a.to - a.from)).slice(0, 4).map(c =>
          '<span class="because"><span class="pill' + (c.part.kind === "interaction" ? " lit" : "") + '">' + c.part.key + "</span>" + esc(E.ifText(c.part)) + ": " + E.sign(c.from) + " → " + E.sign(c.to) + (c.part.hyp ? ' <span class="hyp">hypothetical value</span>' : "") + ". Because: " + esc(partBecause(c.part)) + "</span>").join("");
        return '<li class="' + (it.delta >= 0 ? "up" : "down") + '">' + head + causes + "</li>";
      }).join("") + "</ul>";
    }
    $("#why").innerHTML = html;
  }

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
        "<li class='up'>Switching <b>" + esc(short(E.varById[vid])) + "</b> to <b>" + esc(t.option.label) + "</b> would raise " + esc(t.ups.map(u => u.ind.name + " +" + u.d).join(", ")) + " but lower " + esc(t.downs.map(u => u.ind.name + " −" + Math.abs(u.d)).join(", ")) + ".</li>").join("") + "</ul>";
    } else if (lastVar) html += "<p>Every alternative for that variable moves the indicators the same way, so no trade-off arises from it in this combination.</p>";
    html += "<p class='legend'>No single combination is best on every indicator: try the recommended setup, then switch analytics to facial recognition and watch security reach rise while privacy, equity and cybersecurity fall. Or pin a setup as A and load another preset as B to compare them.</p>";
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
      return '<tr data-ind="' + i.id + '" data-key="' + p.key + '" class="' + (changed ? "changed" : "") + '"><td class="mono">' + p.key + (p.kind === "interaction" ? ' <span class="pill lit">INT</span>' : "") + '</td><td>IF ' + esc(E.ifText(p)) + '</td><td class="mono">' + i.id.toUpperCase() + " " + esc(i.name.split(" and ")[0]) + " <b>" + E.sign(p.effect) + "</b>" + (p.hyp ? ' <span class="hyp">hypothetical value</span>' : ' <span class="docv">doc</span>') + "</td><td>" + esc(partBecause(p)) + "</td></tr>";
    }).join("");
    $("#rulecount").textContent = rows.length + " rules moving scores";
    prevKeys = cur;
    highlightRules();
  }

  function highlightRules() {
    document.querySelectorAll("#rules tbody tr").forEach(tr => {
      tr.classList.toggle("traced", openTrace !== null && tr.dataset.ind === openTrace);
    });
  }

  let feed;
  function update() {
    const now = E.compute(state);
    const w = E.why(prev, state);
    renderIndicators(now); renderWhy(w, now); renderWho(now); renderTrade(now); renderRules(now); renderCompare();
    if (feed && prev) feed.configChanged(prev, state);
    $("#presets").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.p === activePreset));
    const p = D.PRESETS.find(x => x.id === activePreset);
    $("#presetnote").textContent = p ? p.note : (activePreset === null ? "Custom combination (not a preset)." : "");
    markDiffFromA();
  }

  buildControls(); buildIndicators();
  feed = window.SIM_FEED.create(document.querySelector("#feedroot"), () => state);
  feed.configChanged(null, state);
  update();
})();
