// Simulated event feed. ALL DATA IS FAKE. Generated from the chosen settings; nothing is real or personal.
(function () {
  const D = window.SIM_DATA;
  const RET = [15, 30, Infinity];
  const ZONES = [["MAIN GATE", "GATE 2"], ["CORRIDOR C-2", "LIBRARY 2F"], ["DORM HALL D-3", "ROOM 204"]];
  const SURFACE = [
    "third-party vendor cloud + network path + campus accounts",
    "campus server room + campus accounts only",
    "on-premises storage + edge devices; no footage or face data leaves campus"
  ];
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function create(root, getState) {
    const el = { log: root.querySelector("#log"), stats: root.querySelector("#feedstats"), run: root.querySelector("#btn-run") };
    let r = rng(201), day = 0, timer = null, seq = 0, audit = 0, purged = 0;
    let store = []; // {day, segs, tmpl}
    let reviews = []; // {id, step}
    let reviewId = 0;
    const zonesFor = s => ZONES.slice(0, s.coverage + 1).flat();
    const pick = a => a[Math.floor(r() * a.length)];
    const pad = (n, w) => String(n).padStart(w, "0");
    const subj = () => 'S-' + pad(Math.floor(r() * 90) + 10, 2) + '<span class="redact">\u2588\u2588</span>';
    const clock = () => pad(7 + Math.floor(r() * 12), 2) + ":" + pad(Math.floor(r() * 60), 2) + ":" + pad(Math.floor(r() * 60), 2);

    function add(tag, cls, html, ts) {
      const li = document.createElement("li");
      li.className = "new";
      li.innerHTML = '<span class="ts">' + (ts || ("D" + pad(day, 3))) + '</span><span class="tag ' + cls + '">' + tag + '</span><span>' + html + '</span>';
      el.log.prepend(li);
      setTimeout(() => li.classList.remove("new"), 1500);
      while (el.log.children.length > 400) el.log.lastChild.remove();
    }
    const at = () => "D" + pad(day, 3) + " " + clock();

    function held() { return store.reduce((s, d) => ({ segs: s.segs + d.segs, tmpl: s.tmpl + d.tmpl }), { segs: 0, tmpl: 0 }); }
    function purge(s, quiet) {
      const lim = RET[s.retention];
      if (lim === Infinity) return;
      const keep = [], gone = store.filter(d => (day - d.day) >= lim);
      store.forEach(d => { if ((day - d.day) < lim) keep.push(d); });
      if (gone.length) {
        const n = gone.reduce((a, d) => a + d.segs + d.tmpl, 0);
        purged += n; store = keep;
        add("PURGE", "sys", "Retention window " + lim + " days passed: " + n + " records from day(s) D" + pad(gone[0].day, 3) + (gone.length > 1 ? "\u2013D" + pad(gone[gone.length - 1].day, 3) : "") + " destroyed" + (quiet ? " (window changed)" : "") + ".");
      }
    }
    function stats() {
      const h = held(), s = getState(), lim = RET[s.retention];
      const oldest = store.length ? (day - store[0].day) : 0;
      el.stats.innerHTML =
        "<span>SIM DAY <b>" + pad(day, 3) + "</b></span><span>SEGMENTS HELD <b>" + h.segs + "</b></span><span>FACE TEMPLATES HELD <b>" + h.tmpl + "</b></span><span>OLDEST <b>" + oldest + "d</b></span><span>WINDOW <b>" + (lim === Infinity ? "none (indefinite)" : lim + "d") + "</b></span><span>PURGED <b>" + purged + "</b></span><span>BOARD REVIEWS OPEN <b>" + reviews.length + "</b></span><span>EXPOSURE SURFACE <b>" + SURFACE[s.hosting] + "</b></span>";
    }

    function tick() {
      const s = getState();
      day++;
      const zones = zonesFor(s);
      const rec = { day, segs: zones.length, tmpl: 0 };
      let flagged = false;
      add("CAM", "", pick(zones) + ": segment stored (" + zones.length + " camera zone" + (zones.length > 1 ? "s" : "") + " active today).", at());
      if (s.analytics === 0) add("REC", "", "Record only: no analytics run. Segments wait for a person to review them.", at());
      if (s.analytics === 1) {
        const z = pick(zones);
        add("ALERT", "warn", "Motion alert at " + z + ": guard dispatched.", at());
        if (r() < 0.45) { add("REVIEW", "warn", "Alert at " + z + " checked on site: FALSE ALARM (simulated).", at()); flagged = true; }
      }
      if (s.analytics === 2) {
        rec.tmpl = zones.length;
        add("ATTEND", "", "Face match " + subj() + " \u2192 IS 201 attendance logged at " + pick(zones) + ".", at());
        if (r() < 0.4) { add("FLAG", "warn", "Face match " + subj() + " flagged at " + pick(zones) + ": WRONG PERSON (simulated false match).", at()); flagged = true; }
        else add("ALERT", "warn", "Unrecognised face at " + pick(zones) + ": alert sent to security.", at());
      }
      store.push(rec);
      // access
      if (day % 2 === 0 || flagged) {
        if (s.access === 0) add("ACCESS", "warn", "Footage viewed by SEC-01 for incident review. No audit record is written (audit logs not enabled).", at());
        if (s.access === 1) { audit++; add("AUDIT", "audit", "AUDIT-" + pad(audit, 4) + " footage view by SEC-01, purpose: incident review, logged with request, copy and transfer fields.", at()); }
        if (s.access === 2) add("ACCESS", "warn", "Footage released on request to ADMIN / POLICE. Written lawful-basis statement not checked in this setting: drift toward noncompliance and secondary use.", at());
      }
      // transparency / board
      const complaint = r() < 0.3;
      if (complaint) {
        if (s.transparency === 0) add("QUERY", "warn", "Student asks what is recorded. Signage only: no channel to answer or complain to. Nothing logged.", at());
        if (s.transparency === 1) add("REQUEST", "audit", "Student requests information about a recording. Answered from the published policy; no independent review available.", at());
        if (s.transparency === 2) add("REQUEST", "audit", "Student requests information about a recording. Answered from the published policy; referred to the oversight board.", at());
      }
      if (s.transparency === 2 && (flagged || complaint)) { reviewId++; reviews.push({ id: reviewId, step: 0 }); }
      reviews.forEach(rv => {
        const steps = ["OPENED: case from flag or complaint", "EVIDENCE: audit trail and footage pulled", "HEARING: student and staff heard", null];
        if (rv.step < 3) add("BOARD", "board", "Review #" + pad(rv.id, 3) + " " + steps[rv.step] + ".", at());
        else add("BOARD", "board", "Review #" + pad(rv.id, 3) + " OUTCOME: " + (r() < 0.5 ? "flag upheld" : "flag overturned") + " (simulated). Periodic review notes recorded.", at());
        rv.step++;
      });
      reviews = reviews.filter(rv => rv.step <= 3);
      // hosting
      if (day % 3 === 1) {
        if (s.hosting === 0) add("HOST", "sys", "Upload to vendor cloud. Uptime and audit evidence depend on the vendor.", at());
        if (s.hosting === 1) add("HOST", "sys", "Write to campus server. Campus staff control storage and audits.", at());
        if (s.hosting === 2) add("HOST", "sys", "On-premises storage with face matching on edge devices; no footage or face data leaves campus.", at());
      }
      purge(s, false);
      stats();
    }
    function step() { tick(); }
    function run() {
      if (timer) { clearInterval(timer); timer = null; el.run.setAttribute("aria-pressed", "false"); el.run.textContent = "Run"; }
      else { timer = setInterval(tick, 900); el.run.setAttribute("aria-pressed", "true"); el.run.textContent = "Pause"; }
    }
    function skip(n) { for (let i = 0; i < n; i++) tick(); }
    function breach() {
      const s = getState(), h = held();
      add("BREACH", "warn", "<span class=\"fake\">DRILL, FAKE DATA</span> Intrusion simulated via: " + SURFACE[s.hosting] + ". Exposed: " + h.segs + " segments + " + h.tmpl + " face templates covering " + store.length + " day(s) of footage" + (RET[s.retention] === Infinity ? " (no deletion window, so the exposure keeps growing)" : " (limited by the " + RET[s.retention] + "-day window)") + ".", at());
      stats();
    }
    function clear() { el.log.innerHTML = ""; }
    function configChanged(prev, s) {
      if (!prev) { add("SYS", "sys", "Feed started. Restrooms and lactation rooms are a fixed exclusion in every coverage option.", "D" + pad(day, 3)); stats(); return; }
      D.VARIABLES.forEach(v => {
        if (prev[v.id] !== s[v.id]) add("CONFIG", "sys", v.label.replace(/ \([^)]*\)$/, "") + ": " + v.options[prev[v.id]].label + " \u2192 " + v.options[s[v.id]].label + ".", "D" + pad(day, 3));
      });
      if (prev.retention !== s.retention) purge(s, true);
      stats();
    }
    root.querySelector("#btn-step").addEventListener("click", step);
    el.run.addEventListener("click", run);
    root.querySelector("#btn-skip").addEventListener("click", () => skip(30));
    root.querySelector("#btn-breach").addEventListener("click", breach);
    root.querySelector("#btn-clear").addEventListener("click", clear);
    return { configChanged, stats };
  }
  window.SIM_FEED = { create };
})();
