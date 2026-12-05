// Home and References pages. Content comes from SIM_DATA (members, names) and SIM_DOC (verbatim doc text).
(function () {
  const D = window.SIM_DATA, DOC = window.SIM_DOC || {}, CFG = window.SIM_CONFIG || {};
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const page = document.body.dataset.page;

  if (page === "home") {
    $("#group-name").textContent = D.META.group;
    $("#members").innerHTML = D.META.members.map((m, i) => '<li><span class="id">MEMBER ' + String(i + 1).padStart(2, "0") + '</span><span class="nm">' + esc(m) + "</span></li>").join("");
    const v = $("#video"), id = (CFG.YOUTUBE_VIDEO_ID || "").trim();
    if (id) v.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '" title="IS 201 group presentation and demo" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    else v.innerHTML = '<div><p class="stamp" style="background:var(--paper);color:var(--amber-ink)">Exhibit pending</p><p class="mono" style="font-size:13px;max-width:44ch;margin:.8rem auto 0">TODO for group: embedded YouTube video (10\u201312 min). Placeholder slot. Set <b>YOUTUBE_VIDEO_ID</b> in js/config.js.</p><p class="mono" style="font-size:12px">Reel: <span class="redact">\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588</span></p></div>';
  }

  if (page === "references") {
    $("#refs").innerHTML = (DOC.refs || []).map(r => "<li>" + esc(r).replace(/(https?:\/\/\S+)/g, '<a href="$1">$1</a>') + "</li>").join("");
    const listed = (DOC.refs || []).join(" ");
    $("#refs-inline").innerHTML = (DOC.inlineRefs || []).filter(u => !listed.includes(u)).map(u => '<li><a href="' + esc(u) + '">' + esc(u) + "</a></li>").join("");
    $("#ai-dan").textContent = DOC.ai || "";
    const others = D.META.members.filter(m => m !== "Dan Fabro");
    $("#ai-others").innerHTML = others.map(m => '<div class="todo"><b>TODO for group \u00b7 AI use statement \u00b7 owner: ' + esc(m) + "</b>Which AI tools did you use, for what tasks, and how did you verify the outputs (or state that none were used)? The doc has no statement for you yet.</div>").join("");
    const gaps = {
      "Dan Fabro": [null, "None outstanding."],
      "Hazel Hiloma": [null, "Equity and Social Justice (a): Measures, Ethical Justification, effect and scoring tables. AI (g): Measures, Ethical Justification, effect and scoring tables."],
      "Junna Mae Magno": [null, "Technology Governance and Responsible Innovation (b): whole section. Privacy, Data and Digital Rights (e): effect and scoring tables."],
      "Ai-Vee Fulgencio": [null, "No doc gap assigned yet."],
      "Zaheera Lucille Llanto": [null, "No doc gap assigned yet."]
    };
    $("#who-body").innerHTML = D.META.members.map(m => {
      const g = gaps[m] || [null, ""];
      const done = {
        "Dan Fabro": ["Drafted and structured the Quality, Reliability, and Professional Responsibility indicator and the Variable Interactions section", "Built the website", "Proofread the draft content for the website", "QA\u2019d the website", "Looked for references"]
      };
      if (done[m]) return "<tr><td><b>" + esc(m) + "</b></td><td><ul>" + done[m].map(x => "<li>" + esc(x) + "</li>").join("") + "</ul></td><td>" + esc(g[1]) + '</td><td><span class="hyp">TODO</span></td></tr>';
      return "<tr><td><b>" + esc(m) + "</b></td><td>" + (g[0] ? esc(g[0]) + " " : "") + '<div class="todo"><b>TODO \u00b7 owner: ' + esc(m) + "</b>List your specific contributions.</div></td><td>" + esc(g[1]) + '</td><td><span class="hyp">TODO</span></td></tr>';
    }).join("");
  }
})();
