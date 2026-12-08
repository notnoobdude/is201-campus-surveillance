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
    const fmt = r => esc(r).replace(/\*([^*]+)\*/g, "<i>$1</i>").replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>').replace("[verify date]", '<span class="hyp">verify date</span>');
    $("#refs").innerHTML = (DOC.refs || []).map(r => "<li>" + fmt(r) + "</li>").join("");
    $("#ai-dan").textContent = DOC.ai || "";
    const stated = DOC.aiOthers || {};
    $("#ai-others").innerHTML = D.META.members.filter(m => m !== "Dan Fabro").map(m => stated[m]
      ? "<h3>" + esc(m) + '</h3><blockquote style="margin:.4rem 0;padding:.4rem 1rem;border-left:3px solid var(--ink)">' + esc(stated[m]) + "</blockquote>"
      : '<div class="todo"><b>TODO for group \u00b7 AI use statement \u00b7 owner: ' + esc(m) + "</b>To be provided. Which AI tools did you use, for what tasks, and how did you check the outputs (or state that none were used)?</div>").join("");
    const contrib = {
      "Dan Fabro": [["Built the website", "Proofread the draft content for the website", "QA\u2019d the website", "Looked for references", "Wrote the Quality, Reliability, and Professional Responsibility indicator", "Wrote the Variable Interactions section", "Wrote the Technology Governance indicator and Privacy scoring", "Completed the Equity and AI indicator write-ups and scoring", "Wrote the Model Limitations and compiled the References"], false],
      "Zaheera Lucille Llanto": [["Computing and Sustainability indicator", "Cybersecurity indicator", "Drafted the video script"], true],
      "Hazel Hiloma": [["Equity and Social Justice sub-indicators and indicator table", "Artificial Intelligence sub-indicators"], true],
      "Junna Mae Magno": [["Privacy, Data and Digital Rights indicator (measures, justification, sub-indicators, table)"], true]
    };
    const seg = { "Zaheera Lucille Llanto": "Intro and scenario (about 3 min)", "Hazel Hiloma": "Model walkthrough: variables, indicators, one interaction (about 3 min)", "Dan Fabro": "Simulator demo: presets and compare mode (about 3 min)", "Junna Mae Magno": "Ethical insights and limitations (about 2 to 3 min)" };
    $("#who-body").innerHTML = D.META.members.map(m => {
      const c = contrib[m] || [[], true];
      const todoItems = [stated[m] || m === "Dan Fabro" ? null : "AI use statement"].filter(Boolean);
      return "<tr><td><b>" + esc(m) + "</b></td><td><ul>" + c[0].map(x => "<li>" + esc(x) + "</li>").join("") + "</ul>" + (c[1] ? '<span class="hyp">to confirm</span>' : "") + "</td><td>" + (todoItems.length ? esc(todoItems.join(", ")) : "None outstanding.") + '</td><td>' + esc(seg[m] || "") + "</td></tr>";
    }).join("");
  }
})();
