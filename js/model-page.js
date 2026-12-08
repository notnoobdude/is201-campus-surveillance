// Model page: every table below is generated from SIM_DATA, the same data the simulator runs on.
(function () {
  const D = window.SIM_DATA, M = D.MODEL, DOC = window.SIM_DOC, E = window.SIM_ENGINE;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const sg = E.sign;
  const todo = (label, owner, text) => '<div class="todo"><b>TODO for group \u00b7 ' + esc(label) + (owner ? ' \u00b7 owner: ' + esc(owner) : "") + "</b>" + (text || "") + "</div>";
  const hypTag = '<span class="hyp">hypothetical value</span>', docTag = '<span class="docv">doc value</span>';
  const eff = r => r.score.map(s => (s - 1) * M.unit);

  // 1. calculation
  $("#calc-map").innerHTML = "<tr><th>Doc sample score</th><th class='num'>Effect on the indicator</th><th>How set</th></tr>" +
    [[2, "Highest = Secure"], [1, "middle"], [0, "Lowest = At Risk"]].map(([s, n]) => "<tr><td class='mono'>" + sg(s) + " (" + n + ")</td><td class='num'>" + sg((s - 1) * M.unit) + "</td><td>(score \u2212 1) \u00d7 " + M.unit + " " + hypTag + "</td></tr>").join("");
  $("#calc-vals").innerHTML = "<tr><td class='mono'>Baseline</td><td class='num'>" + M.baseline + "</td><td>Spec example: every indicator starts at 50. " + docTag.replace("doc value", "spec") + "</td></tr>" +
    "<tr><td class='mono'>Weight per doc point</td><td class='num'>" + M.unit + "</td><td>The doc gives sample scores but no weights. " + hypTag + "</td></tr>" +
    "<tr><td class='mono'>Interaction, strong harm</td><td class='num'>" + sg(M.interactionMajor) + "</td><td>Doc gives the direction (worse) only. " + hypTag + "</td></tr>" +
    "<tr><td class='mono'>Interaction, partial harm</td><td class='num'>" + sg(M.interactionMinor) + "</td><td>Half of the strong value where the doc names a milder version of the combination. " + hypTag + "</td></tr>" +
    "<tr><td class='mono'>Interaction, mitigation</td><td class='num'>" + sg(M.interactionBonus) + "</td><td>Doc says the recommended combination helps. " + hypTag + "</td></tr>" +
    "<tr><td class='mono'>Cap</td><td class='num'>" + M.min + "\u2013" + M.max + "</td><td>Scores are clamped to this range (spec example).</td></tr>";

  // 2. variables
  $("#vars-table").innerHTML = "<tr><th>#</th><th>Decision variable</th><th>Option A</th><th>Option B</th><th>Option C</th></tr>" +
    D.VARIABLES.map((v, i) => "<tr><td class='mono'>V" + (i + 1) + "</td><td>" + esc(v.label) + "</td>" + v.options.map(o => "<td>" + esc(o.label) + "</td>").join("") + "</tr>").join("");


  // 2b. presets (same list as the simulator)
  const optLabel = (id, i) => E.varById[id].options[i].key + " " + E.varById[id].options[i].label;
  $("#presets-table").innerHTML = '<div class="tablewrap"><table><caption>Simulator presets</caption><thead><tr><th>Preset</th><th>Decisions (A / B / C as set)</th><th>Rationale</th></tr></thead><tbody>' +
    D.PRESETS.map(p => "<tr id='preset-" + p.id + "'><td><b>" + esc(p.label) + "</b></td><td class='mono'>" +
      D.VARIABLES.map(v => esc(v.label.replace(/ \([^)]*\)$/, "")) + ": " + optLabel(v.id, p.state[v.id])).join("<br>") +
      "</td><td>" + esc(p.note) + "</td></tr>").join("") + "</tbody></table></div>";

  // 3. indicators
  const doc = id => DOC[id];
  $("#indicators").innerHTML = D.INDICATORS.map(i => {
    const d = doc(i.id);
    let h = '<div class="sheet" id="ind-' + i.id + '"><header><h2>Indicator ' + i.id + ": " + esc(i.name) + '</h2><span class="no">' + esc(i.area) + "</span></header><div class='body'>";
    h += "<p><span class='label'>Concept applied</span><br>" + esc(i.concept) + (i.concept.includes("spec area") ? " <span class='hyp'>TODO: group to confirm course concept wording</span>" : "") + "</p>";
    h += "<p><span class='label'>Score meaning</span><br>0\u2013100, higher is better for the people affected (" + esc(i.people) + ").</p>";
    if (i.justification) h += "<p><span class='label'>Justification</span><br>" + esc(i.justification) + (i.docScored ? "" : " <span class='hyp'>hypothetical values</span>") + "</p>";
    if (i.added) h += "<p class='legend mono'><span class='hyp'>hypothetical values</span> Kept as an indicator. " + esc(i.docNote) + "</p>";
    else {
      if (d) h += "<p><span class='label'>Measures (verbatim from doc)</span><br>" + esc(d.measures) + "</p><p><span class='label'>Ethical justification (verbatim from doc)</span><br>" + esc(d.justification) + "</p>";
      else h += todo("Measures and Ethical Justification are empty in the doc", i.owner, "Write the indicator's Measures and Ethical Justification here. The scores below follow the doc's direction only.");
      if (i.sub.length) h += "<p class='label'>Sub-indicators in the doc</p><ul>" + i.sub.map(s => "<li>" + esc(s) + "</li>").join("") + "</ul>";
      h += "<p class='legend mono'>Doc status: " + esc(i.docNote) + "</p>";
      if (!i.docScored) h += todo("Sample scoring table (+2/+1/0) missing in the doc", i.owner, "Scores below are hypothetical so the simulator works. Replace them in <code>js/data.js</code> when the group scores this indicator.");
    }
    return h + "</div></div>";
  }).join("");

  // 4. rules register
  const varLabel = id => E.varById[id].label.replace(/ \([^)]*\)$/, "");
  const weightBasis = r => r.hyp
    ? "No doc score for this cell. Scores " + r.score.map(sg).join("/") + " were set to follow the doc's direction; weight " + M.unit + " per point. " + hypTag
    : "Doc sample scores " + r.score.map(sg).join("/") + " \u2192 effects " + eff(r).map(sg).join("/") + " via (score \u2212 1) \u00d7 " + M.unit + ". Scores " + docTag + "; weight " + hypTag;
  const assumption = r => {
    let a = r.hyp ? "Value is hypothetical; only the direction (better/worse) is supported by the doc." : "The doc's sample score is taken as the full effect of this option on this indicator.";
    if (r.varId === "retention") a += " The group settled on 30-day retention for the recommended setup; 15 days remains available and is used in the Privacy first preset as a stricter contrast.";
    if (r.requiresText) a += " " + r.requiresText;
    if (r.ind === "h") a += " Security reach is not a named indicator in the doc; it is kept to show the trade-off. Fewer cameras, record-only analytics and shorter retention reduce what security can detect and investigate; the doc names this as the trade-off of the recommended setup. Values are hypothetical.";
    return a;
  };
  $("#rules-wrap").innerHTML = D.INDICATORS.map(i => {
    const rs = D.RULES.filter(r => r.ind === i.id);
    return '<div class="tablewrap" style="margin-bottom:1.25rem"><table><caption>' + i.id.toUpperCase() + " \u00b7 " + esc(i.name) + " \u00b7 " + rs.length + ' rules</caption><thead><tr><th>ID</th><th>IF decision</th><th>THEN indicator change (A / B / C)</th><th>BECAUSE (evidence or reasoning)</th><th>How the weight was set</th><th>Course concept</th><th>Rule-specific assumption</th></tr></thead><tbody>' +
      rs.map(r => {
        const v = E.varById[r.varId], e = eff(r);
        return '<tr id="rule-' + r.id + '"><td class="mono">' + r.id + "</td><td>" + esc(varLabel(r.varId)) + "</td><td class='mono'>" + v.options.map((o, k) => o.key + " " + sg(e[k])).join(" \u00b7 ") + "</td><td>" + esc(r.because) + '<br><span class="legend mono">Source: ' + esc(r.source) + "</span></td><td>" + weightBasis(r) + "</td><td>" + esc(i.concept) + "</td><td>" + esc(assumption(r)) + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }).join("");

  // 5. interactions
  $("#interactions").innerHTML = '<div class="tablewrap"><table><thead><tr><th>ID</th><th>Variable pair</th><th>IF (value combination) THEN (indicator change)</th><th>BECAUSE (doc justification)</th><th>Doc: indicators affected \u00b7 recommended combination</th><th>How the weight was set</th><th>Course concepts</th><th>Interaction-specific assumption</th></tr></thead><tbody>' +
    D.INTERACTIONS.map(x => {
      const concepts = [...new Set(x.cases.flatMap(c => Object.keys(c.effects)))].map(k => E.indById[k].concept.replace(/ \(.*\)$/, "")).join("; ");
      return '<tr id="int-' + x.id + '"><td class="mono">' + x.id + "</td><td>" + esc(x.pair) + "</td><td>" + x.cases.map((c, ci) => "<p><b class='mono'>" + x.id + "." + (ci + 1) + "</b> IF " + esc(c.text) + " THEN " + Object.keys(c.effects).map(k => k.toUpperCase() + " " + sg(c.effects[k])).join(", ") + "</p>").join("") + "</td><td>" + esc(x.justification) + "</td><td class='mono'>" + esc(x.docIndicators) + "<br><span style='font-family:var(--serif)'>" + esc(x.rec) + "</span></td><td>The doc gives the direction and which indicators are affected, not a size. Sizes are " + hypTag + " (" + sg(M.interactionMajor) + " strong, " + sg(M.interactionMinor) + " partial, " + sg(M.interactionBonus) + " mitigation).</td><td>" + esc(concepts) + "</td><td>The effect only applies for the value combinations listed; other values of either variable add nothing beyond their main rules. Each case counts once.</td></tr>";
    }).join("") + "</tbody></table></div>";

  // 7. hypothetical register
  const hypRules = D.RULES.filter(r => r.hyp);
  $("#hyp-summary").innerHTML = "<p><b>" + hypRules.length + "</b> of <b>" + D.RULES.length + "</b> main rules use hypothetical scores (indicators " + [...new Set(hypRules.map(r => r.ind))].join(", ").toUpperCase() + "), all <b>" + D.INTERACTIONS.reduce((n, x) => n + x.cases.length, 0) + "</b> interaction cases use hypothetical sizes, and the weight per point (" + M.unit + ") is hypothetical. Everything labelled " + hypTag + " can be changed in <code>js/data.js</code> (<code>hyp: true</code>) and the simulator, this page and the rules table update together.</p>";
  // 6. model limitations (verbatim from the doc)
  if (DOC.limits && $("#limits-doc")) {
    const li = a => "<ul>" + a.map(([h, t]) => "<li><b>" + esc(h) + "</b> " + esc(t) + "</li>").join("") + "</ul>";
    $("#limits-doc").innerHTML = "<h3>From the group&rsquo;s Model Limitations</h3><p>" + esc(DOC.limits.intro) + "</p><p class='label'>Whose perspectives and values the model leaves out</p>" + li(DOC.limits.perspectives) + "<p class='label'>Assumptions (group doc)</p>" + li(DOC.limits.assumptions);
  }
})();
