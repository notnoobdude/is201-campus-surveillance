// Single source of truth for the model. The simulator, the model page and the log all read this file.
// Doc-derived values come from the group draft doc. Anything the doc gives no number for is marked
// hypothetical: true and shown with a "hypothetical value" label so the group can adjust it.
(function () {
  const META = {
    course: "IS 201 Computer Ethics",
    project: "Technology and Society Ethics Simulator",
    group: "Panic! at the Data Breach",
    scenario: "Campus Surveillance: facial recognition for university attendance and security",
    due: "December 20, 2026, 11:59:59 PM (GMT+8)",
    caseNo: "IS201-CS/2026",
    members: ["Dan Fabro", "Hazel Hiloma", "Zaheera Lucille Llanto", "Junna Mae Magno"]
  };

  // Model constants. The doc gives sample scores (+2/+1/0) but no weights, so the weight per point is hypothetical.
  const MODEL = {
    baseline: 50, min: 0, max: 100,
    unit: 6, unitHypothetical: true, // effect = (docScore - 1) * unit  ->  +2 = +6, +1 = 0, 0 = -6
    interactionMajor: -8, interactionMinor: -4, interactionBonus: 4 // all hypothetical, doc gives direction only
  };

  const VARIABLES = [
    { id: "coverage", label: "Camera coverage and placement", options: [
      { key: "A", label: "Entrances only", gain: "Students keep daily-life spaces unwatched.", lose: "Security staff cover fewer areas and may detect fewer incidents (the doc's named trade-off: security reach)." },
      { key: "B", label: "Corridors and library", gain: "Security staff can see corridors and the library.", lose: "Students who pass through corridors and the library are watched every day." },
      { key: "C", label: "Dorm hallways and classrooms", gain: "Security staff get the widest view of campus.", lose: "Dorm residents carry the heaviest and most uneven burden: cameras in dorm hallways affect students who live on campus every day." } ] },
    { id: "analytics", label: "Analytics type", options: [
      { key: "A", label: "Record only", gain: "Students are not scanned and no AI makes decisions about them.", lose: "Security relies on people to review footage, so incidents may be detected less often." },
      { key: "B", label: "Motion alert", gain: "Guards get alerts when something moves.", lose: "Motion alerts can trigger false alarms that waste time or wrongly single out a student." },
      { key: "C", label: "Facial recognition", gain: "Security and attendance can identify people automatically.", lose: "Some groups may be wrongly flagged or missed more often; NIST found demographic differentials in most algorithms it studied." } ] },
    { id: "retention", label: "Data retention period (recommended: 30 days)", options: [
      { key: "A", label: "15 days", gain: "Less stored footage exists to be breached or misused.", lose: "A dispute or investigation that starts after 15 days has no footage to review." },
      { key: "B", label: "30 days", gain: "Long enough to review a dispute or an investigation (the doc's middle path).", lose: "More footage is stored for longer than with 15 days." },
      { key: "C", label: "Indefinite", gain: "Administrators and police can look back at any time.", lose: "Students face more exposure, secondary use and discipline risk from an ever-growing store." } ] },
    { id: "access", label: "Access governance", options: [
      { key: "A", label: "Security only", gain: "Footage is limited to named security staff.", lose: "With no audit logs, errors and misuse cannot be traced to a person." },
      { key: "B", label: "Security + audit logs", gain: "Requests, copies and transfers are traceable, so errors and misuse can be corrected.", lose: "Security staff lose unlogged discretion: every access is on record." },
      { key: "C", label: "Open to administrators, police, and others on request", gain: "Administrators, police and others get footage when they ask.", lose: "Students: disclosures drift toward noncompliance and secondary use, and marginalized students tend to face discipline and police contact more." } ] },
    { id: "transparency", label: "Transparency and consent", options: [
      { key: "A", label: "Signage only", gain: "The campus meets the legal floor with the least effort.", lose: "Students cannot understand or challenge the system; with signage only they have nowhere to go." },
      { key: "B", label: "Published policy + notice", gain: "Students are told what is collected and can ask about recordings that involve them.", lose: "Complaints have no independent review body." },
      { key: "C", label: "All options + student-faculty oversight board and periodic review", gain: "Students and faculty get a board with periodic review, which could build trust and legitimacy.", lose: "The campus takes on review duties the circular does not require." } ] },
    { id: "hosting", label: "Hosting", options: [
      { key: "A", label: "Third-party cloud", gain: "The campus needs no trained on-premises staff.", lose: "Footage sits with an outside vendor; the campus depends on the vendor for uptime and audits, and emissions are relocated to data centers." },
      { key: "B", label: "On-premises storage", gain: "The campus keeps control of footage and audits.", lose: "Needs trained staff to run and secure it." },
      { key: "C", label: "On-premises storage with face matching done on edge devices (no footage or face data leaves campus)", gain: "No footage or face data leaves campus; lower power use, and processing can keep working during network outages.", lose: "Needs trained staff to run on-premises storage and edge devices." } ] }
  ];

  const INDICATORS = [
    { id: "a", name: "Equity and Social Justice", area: "Required area", concept: "Fairness and Non-Discrimination (ACM Code of Ethics, Principle 1.4)", owner: "Hazel Hiloma",
      docNote: "Doc has Measures, Ethical Justification, three sub-indicators, a goes-up/goes-down table and a +2/+1/0 sample scoring table. Hosting scores +1 for every option (no direct effect on equity).",
      sub: ["Differential surveillance burden: \"Who gets watched the most, and is it fair?\"", "Disciplinary and law-enforcement spillover: \"Can the footage be used to punish or report students, and do some groups get hit harder?\"", "Access to recourse and redress: \"If a student is affected, can they find out what was recorded and fight back?\""],
      people: "Students, especially dorm residents, low-income students, LGBTQ+ students and students with disabilities", docScored: true },
    { id: "b", name: "Technology Governance and Responsible Innovation", area: "Required area", concept: "Accountability, Proportionality, and Responsible Innovation (Data Privacy Act principles, NPC Circular No. 2024-02)", owner: "Junna Mae Magno",
      docNote: "Doc has Measures, Ethical Justification, three sub-indicators, an effect table and a +2/+1/0 sample scoring table.",
      sub: ["Accountability and oversight: \"Is someone answerable for the system, and can anyone check on it?\"", "Proportionality and legal compliance: \"Does the system collect only what it needs, and does it stay within the law?\"", "Responsible innovation and stakeholder voice: \"Did the people affected get a say before the system was adopted, and do they still have one?\""], people: "The campus (administrators, security staff, the oversight board) and the students it answers to", docScored: true },
    { id: "c", name: "Computing and Sustainability", area: "Required area", concept: "Green Computing", owner: null,
      docNote: "Doc has Measures, Ethical Justification, an effect table and a +2/+1/0 sample scoring table.", sub: [],
      people: "The campus budget and the environment (energy, storage, e-waste, emissions)", docScored: true },
    { id: "d", name: "Quality, Reliability, and Professional Responsibility", area: "Spec option: professional responsibility", concept: "Professional responsibility, ACM Code of Ethics (doc reference)", owner: null,
      docNote: "Doc has Measures, Ethical Justification, an effect table and a +2/+1/0 sample scoring table.", sub: [],
      people: "Students who could be wrongly flagged, and the staff who run and oversee the system", docScored: true },
    { id: "e", name: "Privacy, Data and Digital Rights", area: "Spec option: privacy and digital rights", concept: "Privacy by Design and Data Minimization (Data Privacy Act principles of transparency, legitimate purpose, and proportionality)", owner: "Junna Mae Magno",
      docNote: "Doc has Measures, Ethical Justification, three sub-indicators, a goes-up/goes-down table and a +2/+1/0 sample scoring table.",
      sub: ["Privacy intrusion and chilling effect: \"Does surveillance make students feel constantly watched?\"", "Data collection and retention risk: \"How much personal data is collected, and how long is it kept?\"", "Transparency, consent, and data rights: \"Do students know what data is collected and have control over it?\""],
      people: "Students, whose behavior and personal data are affected", docScored: true },
    { id: "f", name: "Cybersecurity", area: "Spec option: cybersecurity", concept: "Confidentiality, Integrity, and Availability (CIA Triad)", owner: null,
      docNote: "Doc has Measures, Ethical Justification, an effect table and a +2/+1/0 sample scoring table.", sub: [],
      people: "Students whose footage and biometric data could be breached or misused", docScored: true },
    { id: "g", name: "Artificial Intelligence", area: "Spec option: AI", concept: "Trustworthy AI (NIST AI Risk Management Framework: valid and reliable, accountable and transparent, explainable, and fair with harmful bias managed)", owner: "Hazel Hiloma",
      docNote: "Doc has Measures, Ethical Justification, four sub-indicators, a goes-up/goes-down table and a +2/+1/0 sample scoring table. Coverage, retention and hosting score +1 for every option (no direct effect on AI risk).",
      sub: ["Algorithmic fairness gap: \"Does the AI make more mistakes for some people than others?\"", "Transparency and explainability gap: \"Can people understand what the AI does and why it flagged someone?\"", "Oversight and accountability gap: \"Is a human checking the AI, and can someone be held responsible?\"", "Reliability and overreliance risk: \"How often is the AI wrong, and do staff trust it too much?\""],
      people: "Students who could be wrongly matched or flagged by AI, and guards who act on alerts", docScored: true },
    { id: "h", name: "Security reach (detection and response)", area: "Doc trade-off (values are hypothetical)", concept: "The trade-off the doc names: \"The main trade-off is security reach\"", owner: null,
      justification: "Fewer cameras, record-only analytics and shorter retention reduce what security can detect and investigate; the doc names this as the trade-off of the recommended setup.",
      docNote: "Not a named indicator in the doc, but kept so the model shows a real trade-off. The doc says its recommended package 'gives up facial recognition and wide coverage, so it may detect fewer incidents and will rely more on human review'. Every value is hypothetical. Justification: Fewer cameras, record-only analytics and shorter retention reduce what security can detect and investigate; the doc names this as the trade-off of the recommended setup.",
      sub: [], people: "Security staff, and the students who rely on incidents being detected", docScored: false, added: true }
  ];

  // ---- Main rules: one rule per (variable, indicator). score[i] = score for option A/B/C on the doc's +2/+1/0 scale.
  // hyp:true  -> the doc gives no score for this cell; value is hypothetical (direction follows the doc text in `because`).
  // hyp:false -> the score is the doc's own sample scoring.
  const R = (id, ind, v, score, hyp, src, because, extra) => Object.assign({ id, ind, varId: v, score, hyp, source: src, because }, extra || {});
  const DOC_C = "Doc: Computing and Sustainability, effect table and sample scoring";
  const DOC_D = "Doc: Quality, Reliability, and Professional Responsibility, effect table and sample scoring";
  const DOC_F = "Doc: Cybersecurity, effect table and sample scoring";
  const RULES = [
    // c Sustainability (doc scored)
    R("c1", "c", "coverage", [2, 1, 0], false, DOC_C, "More locations = more cameras, power consumption, and equipment"),
    R("c2", "c", "analytics", [2, 1, 0], false, DOC_C, "Facial recognition requires more computing power than recording only"),
    R("c3", "c", "retention", [2, 1, 0], false, DOC_C, "Longer retention increases storage requirements and energy use"),
    R("c4", "c", "access", [2, 1, 0], false, DOC_C, "Broader access may require additional storage and system resources"),
    R("c5", "c", "transparency", [1, 1, 1], false, DOC_C, "Minimal direct effect"),
    R("c6", "c", "hosting", [0, 1, 2], false, DOC_C, "Edge processing and low-power cameras improve sustainability"),
    // d Quality (doc scored)
    R("d1", "d", "coverage", [2, 1, 0], false, DOC_D, "More cameras and locations mean more devices to maintain, calibrate, and test. Poor angles and lighting can raise error rates."),
    R("d2", "d", "analytics", [2, 1, 0], false, DOC_D, "Facial recognition adds false match and false non-match risk and possible demographic error gaps. Record only has fewer failure points but depends on people to review footage."),
    R("d3", "d", "retention", [1, 2, 0], false, DOC_D, "Enough retention is needed to review disputed matches and errors. Indefinite retention lets old, unchecked data pile up."),
    R("d4", "d", "access", [1, 2, 0], false, DOC_D, "Audit logs make it possible to trace errors and misuse to a person. Open access weakens accountability."),
    R("d5", "d", "transparency", [0, 1, 2], false, DOC_D, "A published policy and an oversight board with periodic review push staff to report limits and fix problems. Signage alone gives people no way to challenge errors."),
    R("d6", "d", "hosting", [0, 2, 1], false, DOC_D, "Third-party cloud adds vendor dependence for uptime and audits. On-premises options give the campus control but need trained staff. Edge processing can keep working during network outages."),
    // f Cybersecurity (doc scored)
    R("f1", "f", "coverage", [2, 1, 0], false, DOC_F, "More cameras create more attack points"),
    R("f2", "f", "analytics", [2, 1, 0], false, DOC_F, "Facial recognition stores more sensitive data that must be protected"),
    R("f3", "f", "retention", [2, 1, 0], false, DOC_F, "Longer retention increases exposure if breached"),
    R("f4", "f", "access", [2, 1, 0], false, DOC_F, "More authorised viewers increase insider-threat risk"),
    R("f5", "f", "transparency", [0, 1, 2], false, DOC_F, "Oversight encourages stronger security practices: signage only scores lowest, a published policy and notice scores in the middle, and an oversight board with periodic review scores highest"),
    R("f6", "f", "hosting", [0, 2, 1], false, DOC_F, "Choice of cloud, local storage, or edge processing changes attack surface"),
    // a Equity (no doc scoring: hypothetical values, doc direction)
    R("a1", "a", "coverage", [2, 1, 0], false, "Doc: Equity sample scoring table", "The more cameras reach into daily-life spaces, the heavier and more uneven the burden becomes (cameras in dorm hallways affect students who live on campus every day)."),
    R("a2", "a", "analytics", [2, 1, 0], false, "Doc: Equity sample scoring table", "Facial recognition flags people, which raises the chance footage is used for discipline or police contact; studies say marginalized students tend to face this more."),
    R("a3", "a", "retention", [2, 1, 0], false, "Doc: Equity sample scoring table", "The longer footage is kept, the heavier the burden and the more likely it is used for discipline or police contact."),
    R("a4", "a", "access", [1, 2, 0], false, "Doc: Equity sample scoring table", "Access limited to security with audit logs lowers spillover; access open to administrators and police raises it."),
    R("a5", "a", "transparency", [0, 1, 2], false, "Doc: Equity sample scoring table", "More transparency and an oversight board make recourse easier; with signage only, a student would have nowhere to go."),
    // b Tech governance (doc has no section: hypothetical values, direction from NPC circular statements in the doc)
    R("b1", "b", "coverage", [2, 1, 0], false, "Doc: Technology Governance sample scoring table", "The NPC circular says cameras may monitor only the intended spaces and must not zoom into private spaces; deeper coverage into daily-life spaces is harder to keep within that limit."),
    R("b2", "b", "analytics", [2, 1, 0], false, "Doc: Technology Governance sample scoring table", "Facial recognition is legal but heavily regulated (privacy impact assessments, same requirements for derived data), which the doc calls a true dilemma."),
    R("b3", "b", "retention", [1, 1, 0], false, "Doc: Technology Governance sample scoring table", "The retention period must be documented and footage destroyed afterward, and storage capacity can't set the period; indefinite retention has no such limit."),
    R("b4", "b", "access", [1, 2, 0], false, "Doc: Technology Governance sample scoring table", "The circular expects live-feed monitoring limited to named staff and access logs covering requests, copies and transfers; open access drifts toward noncompliance."),
    R("b5", "b", "transparency", [0, 1, 2], false, "Doc: Technology Governance sample scoring table", "Signage only is the legal floor; the circular asks for regular review of less intrusive means, and an oversight board is not required but could build higher trust and legitimacy."),
    R("b6", "b", "hosting", [0, 2, 1], false, "Doc: Technology Governance sample scoring table", "The circular requires safeguards such as encryption and audits and expects contracts to secure processor cooperation, which matters for cloud vendors."),
    // e Privacy (doc has measures + table but no scores: hypothetical values)
    R("e1", "e", "coverage", [2, 1, 0], false, "Doc: Privacy sample scoring table", "When cameras monitor more spaces, students may feel pressured to change their behavior even when doing nothing wrong."),
    R("e2", "e", "analytics", [2, 1, 0], false, "Doc: Privacy sample scoring table", "Facial recognition and continuous tracking raise intrusion and chilling effects; recording only is listed as the better case."),
    R("e3", "e", "retention", [2, 1, 0], false, "Doc: Privacy sample scoring table", "The more information collected and stored for longer, the greater the risk of unauthorized disclosure, misuse or secondary uses."),
    R("e4", "e", "access", [1, 2, 0], false, "Doc: Privacy sample scoring table", "Surveillance systems should limit access and ensure accountability; unrestricted sharing raises the risk."),
    R("e5", "e", "transparency", [0, 1, 2], false, "Doc: Privacy sample scoring table", "Published policy, clear notices, access requests and oversight mechanisms make students better informed and give them data rights."),
    R("e6", "e", "hosting", [0, 1, 2], false, "Doc: Privacy sample scoring table", "A third-party cloud adds outside parties who may reach the data; edge processing with short retention keeps the data local and small."),
    // g AI (doc has sub-indicators only: hypothetical values)
    R("g1", "g", "analytics", [2, 1, 0], false, "Doc: AI sample scoring table", "With record-only cameras there is no AI, so the fairness gap stays at zero; motion alerts can trigger false alarms; facial recognition can give wrong matches."),
    R("g2", "g", "access", [1, 2, 0], false, "Doc: AI sample scoring table", "Audit logs and a review process close the oversight gap; without them nobody reviews the AI's outputs. This only matters much when there is AI to oversee.", { requires: { analytics: [1, 2] }, requiresText: "Only counts when analytics is Motion alert or Facial recognition (doc: small for record-only cameras)." }),
    R("g3", "g", "transparency", [0, 1, 2], false, "Doc: AI sample scoring table", "If the campus only posts a sign, students don't know whether the system just records, sends motion alerts, or identifies faces; a published policy and notice make it easier to understand."),
    // h Security reach (added by this build, all hypothetical)
    R("h1", "h", "coverage", [0, 1, 2], true, "Doc: recommended setup trade-off", "With entrances-only coverage the campus gives up wide coverage, \"so it may detect fewer incidents\"."),
    R("h2", "h", "analytics", [0, 1, 2], true, "Doc: recommended setup trade-off", "With record-only analytics the campus gives up facial recognition and \"will rely more on human review\"."),
    R("h3", "h", "retention", [0, 1, 2], true, "Doc: Variable Interactions, retention paragraph", "Thirty-day retention is \"long enough to review a dispute or an investigation\"; longer retention preserves more evidence for review.")
  ];

  // ---- Interactions: effect depends on the VALUE of the other variable. Magnitudes are hypothetical (doc gives direction only).
  const I = (id, pair, vars, justification, docIndicators, rec, cases) => ({ id, pair, vars, justification, docIndicators, rec, cases });
  const INTERACTIONS = [
    I("X1", "Analytics type + Data retention period", ["analytics", "retention"],
      "Facial recognition with long retention builds a growing store of biometric data. A breach or misuse then affects more students for longer.",
      "e, f, c, a, g", "Record only with 15-day retention. If facial recognition is used, keep retention short and documented.",
      [{ when: { analytics: [2], retention: [2] }, text: "Facial recognition + indefinite retention", effects: { e: -8, f: -8, c: -8, a: -8, g: -8 } }]),
    I("X2", "Camera coverage and placement + Analytics type", ["coverage", "analytics"],
      "Facial recognition in dorm hallways and classrooms reaches into daily-life spaces and turns monitoring into constant tracking. The same tool at entrances only stays narrow.",
      "e, a, d, g", "Entrances only with record only. If facial recognition is used, keep it at entrances and leave restrooms and other private spaces out.",
      [{ when: { coverage: [2], analytics: [2] }, text: "Facial recognition + dorm hallways and classrooms", effects: { e: -8, a: -8, d: -8, g: -8 } },
       { when: { coverage: [1], analytics: [2] }, text: "Facial recognition + corridors and library", effects: { e: -4, a: -4, d: -4, g: -4 } }]),
    I("X3", "Analytics type + Access governance", ["analytics", "access"],
      "A face match shared on request with administrators or police can turn an error into a wrongful accusation. Audit logs let the campus trace and correct these cases.",
      "e, f, a, d, b", "Record only, with access limited to security staff and audit logs. If facial recognition is used, require audit logs and do not open access on request.",
      [{ when: { analytics: [2], access: [2] }, text: "Facial recognition + open access on request", effects: { e: -8, f: -8, a: -8, d: -8, b: -8 } },
       { when: { analytics: [2], access: [1] }, text: "Facial recognition + audit logs (errors can be traced and corrected)", effects: { d: 4, b: 4 } }]),
    I("X4", "Transparency & Consent + Analytics type", ["transparency", "analytics"],
      "Facial recognition without clear notice and oversight lowers trust. A board with periodic review supports acceptance only if it can act on complaints.",
      "e, b, a, g", "Published policy, notice, and a student-faculty oversight board, especially if analytics go beyond record only. Signage alone is not enough if facial recognition is used.",
      [{ when: { analytics: [2], transparency: [0] }, text: "Facial recognition + signage only", effects: { e: -8, b: -8, a: -8, g: -8 } },
       { when: { analytics: [1, 2], transparency: [2] }, text: "Analytics beyond record-only + oversight board with periodic review", effects: { b: 4, g: 4 } }]),
    I("X5", "Hosting + Data retention period", ["hosting", "retention"],
      "Third-party cloud with long retention raises cost, emissions, and exposure to the vendor. Edge processing with short retention keeps the data local and small.",
      "c, f, e, b", "On-premises storage or edge processing with 15- or 30-day retention. Avoid third-party cloud with indefinite retention.",
      [{ when: { hosting: [0], retention: [2] }, text: "Third-party cloud + indefinite retention", effects: { c: -8, f: -8, e: -8, b: -8 } },
       { when: { hosting: [2], retention: [0, 1] }, text: "Edge processing + 15- or 30-day retention", effects: { c: 4, f: 4 } }]),
    I("X6", "Hosting + Access governance", ["hosting", "access"],
      "A third-party cloud adds outside parties who may reach the data. Audit logs and contracts are needed to keep control.",
      "f, e, b", "On-premises storage, with access limited to security staff and audit logs. If a cloud vendor is used, require contracts, encryption, and audit logs.",
      [{ when: { hosting: [0], access: [2] }, text: "Third-party cloud + open access on request", effects: { f: -8, e: -8, b: -8 } },
       { when: { hosting: [0], access: [0] }, text: "Third-party cloud + security only without audit logs", effects: { f: -4, e: -4, b: -4 } }]),
    I("X7", "Camera coverage and placement + Data retention period", ["coverage", "retention"],
      "Wide coverage with long retention multiplies stored footage. Both the privacy exposure and the storage burden grow together.",
      "e, c, f", "Entrances only with 15- or 30-day retention. Do not combine dorm and classroom coverage with indefinite retention.",
      [{ when: { coverage: [2], retention: [2] }, text: "Dorm hallways and classrooms + indefinite retention", effects: { e: -8, c: -8, f: -8 } },
       { when: { coverage: [1], retention: [2] }, text: "Corridors and library + indefinite retention", effects: { e: -4, c: -4, f: -4 } }])
  ];

  const PRESETS = [
    { id: "default", label: "Neutral start (all B)",
      rationale: "Option B on every variable, including 30-day retention, as a middle starting point for comparison.",
      note: "Starting state: option B everywhere (retention 30 days). Not a recommended package; a midpoint so other presets can be compared against it.",
      state: { coverage: 1, analytics: 1, retention: 1, access: 1, transparency: 1, hosting: 1 } },
    { id: "rec", label: "Recommended setup",
      rationale: "The group's recommended package: entrances only, record only, 30-day retention, security with audit logs, published policy and an oversight board, and on-premises storage with face matching done on edge devices (no footage or face data leaves campus).",
      note: "The group's recommended package, matching the doc's strongest overall setup, with 30-day retention (the doc's middle path and the group's decision) and hosting as on-premises storage with face matching done on edge devices, so no footage or face data leaves campus. The doc also mentions 15-day retention in some pairings; that stricter window is kept in the Privacy first preset as a contrast.",
      state: { coverage: 0, analytics: 0, retention: 1, access: 1, transparency: 2, hosting: 2 } },
    { id: "privacy", label: "Privacy first",
      rationale: "The same privacy-protective choices as the recommended setup, except 15-day retention instead of 30, as a stricter contrast. Hosting is also on-premises storage with face matching done on edge devices (no footage or face data leaves campus).",
      note: "Same coverage, analytics, access, transparency and hosting as the recommended setup. Retention is 15 days rather than 30, as a stricter contrast drawn from the doc's pairing 'Record only with 15-day retention' and its short-retention privacy reasoning. The group settled on 30 days for the recommended setup.",
      state: { coverage: 0, analytics: 0, retention: 0, access: 1, transparency: 2, hosting: 2 } },
    { id: "max-reach", label: "Widest reach (comparison scenario)",
      rationale: "A build-added contrast, not a doc recommendation: facial recognition in dorms and classrooms, indefinite retention, open access, signage only, third-party cloud.",
      note: "Build-added comparison, not from the doc: facial recognition in dorm hallways and classrooms, indefinite retention, open access, signage only, third-party cloud. It shows the doc's warning combination (facial recognition together with long retention and broad access).",
      state: { coverage: 2, analytics: 2, retention: 2, access: 2, transparency: 0, hosting: 0 } }
  ];

  window.SIM_DATA = { META, MODEL, VARIABLES, INDICATORS, RULES, INTERACTIONS, PRESETS };
})();
