/* PIPS Admin — demo back-office data.
   Website content (activities, research, publications, people, donors, generations) comes from
   ../assets/js/data.js, the same source the public prototype uses. Everything in this file is
   back-office only and FICTIONAL: applicants, messages, subscribers, job applicants and reviews
   are generated demo records so the screens can be tested end to end. */
window.PIPS_ADMIN_SEED = (function () {
  "use strict";

  // Deterministic PRNG so the demo looks the same on every machine.
  let seed = 20261011;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pad = n => String(n).padStart(2, "0");
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const isoT = d => `${iso(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const TODAY = new Date(2026, 9, 11, 9, 30);
  const daysAgo = (n, h) => { const d = new Date(TODAY); d.setDate(d.getDate() - n); d.setHours(h == null ? int(8, 22) : h, int(0, 59)); return d; };

  /* ---------- Team (admin users) ---------- */
  const users = [
    { id: "u1", name: "Leonora Kryeziu", email: "leonora@pips-ks.org", role: "Administrator", title: "Executive Director", twofa: true, last: isoT(daysAgo(0, 9)), status: "Active" },
    { id: "u2", name: "Jon Krasniqi", email: "jon@pips-ks.org", role: "Editor", title: "Project Manager / Researcher", twofa: true, last: isoT(daysAgo(1, 16)), status: "Active" },
    { id: "u3", name: "Diella Muqolli", email: "diella@pips-ks.org", role: "SOP Coordinator", title: "Project Coordinator", twofa: true, last: isoT(daysAgo(0, 8)), status: "Active" },
    { id: "u4", name: "Arta Gashi", email: "reviewer.arta@example.org", role: "Reviewer", title: "External reviewer (alumna, Gen 15)", twofa: false, last: isoT(daysAgo(3, 19)), status: "Active" },
    { id: "u5", name: "Web agency", email: "dev@agency.example", role: "Developer", title: "Hosting & maintenance", twofa: true, last: isoT(daysAgo(12, 11)), status: "Active" },
    { id: "u6", name: "Besa Hoxha", email: "besa.hoxha@example.org", role: "Reviewer", title: "External reviewer", twofa: false, last: null, status: "Invited" }
  ];

  const roles = [
    { key: "Administrator", desc: "Everything, including users, roles, settings and applicant personal data." },
    { key: "SOP Coordinator", desc: "Runs the School of Politics: cycles, applications, reviews, participants, alumni." },
    { key: "Editor", desc: "Writes and publishes website content: activities, research, publications, pages, media." },
    { key: "Reviewer", desc: "Scores applications assigned to them. Cannot see passport data or export." },
    { key: "Developer", desc: "Settings and integrations for maintenance. No access to applicant data." }
  ];
  // F = full, R = read, - = none
  const permissions = [
    ["Dashboard",                 "F", "F", "F", "R", "R"],
    ["Applications — read",       "F", "F", "-", "R", "-"],
    ["Applications — passport & ID", "F", "F", "-", "-", "-"],
    ["Applications — decide & email", "F", "F", "-", "-", "-"],
    ["Applications — export",     "F", "F", "-", "-", "-"],
    ["Cycles & form builder",     "F", "F", "-", "-", "-"],
    ["Generations & alumni",      "F", "F", "R", "-", "-"],
    ["Activities, research, publications", "F", "R", "F", "-", "-"],
    ["Pages & homepage",          "F", "R", "F", "-", "R"],
    ["People, donors, careers",   "F", "R", "F", "-", "-"],
    ["Inbox & subscribers",       "F", "F", "F", "-", "-"],
    ["Media library",             "F", "F", "F", "-", "R"],
    ["Users & roles",             "F", "-", "-", "-", "-"],
    ["Settings & integrations",   "F", "-", "-", "-", "F"],
    ["Audit log",                 "F", "R", "-", "-", "R"]
  ];

  /* ---------- Applicants (Generation 25 · call 2027) ---------- */
  const F_FIRST = ["Albana", "Arbëresha", "Blerta", "Donika", "Elira", "Erëza", "Fjolla", "Gresa", "Hana", "Jeta", "Kaltrina", "Liridona", "Lumnije", "Mimoza", "Njomza", "Qendresa", "Rina", "Shpresa", "Teuta", "Valbona", "Vjosa", "Zana", "Milica", "Jovana", "Ana", "Merve", "Emina", "Selma", "Ajla", "Sara"];
  const M_FIRST = ["Agon", "Albion", "Ardit", "Arianit", "Besnik", "Blendi", "Dardan", "Drilon", "Egzon", "Endrit", "Fatos", "Genc", "Ilir", "Kushtrim", "Labinot", "Liridon", "Mentor", "Petrit", "Rron", "Valon", "Visar", "Nikola", "Marko", "Stefan", "Emre", "Kerem", "Amer", "Edin", "Dženan", "Luan"];
  const LAST = ["Ahmeti", "Avdiu", "Bajrami", "Berisha", "Bytyqi", "Dema", "Gashi", "Halimi", "Haxhiu", "Hoxha", "Islami", "Jashari", "Kastrati", "Krasniqi", "Kelmendi", "Leka", "Limani", "Mehmeti", "Morina", "Mustafa", "Osmani", "Pacolli", "Rexhepi", "Rama", "Salihu", "Shala", "Sopjani", "Tahiri", "Thaçi", "Zeqiri"];
  const SR_LAST = ["Jovanović", "Petrović", "Nikolić", "Stojanović", "Milić"];
  const TR_LAST = ["Yıldız", "Demir", "Kaya"];
  const BS_LAST = ["Hodžić", "Begović", "Mehić"];
  const CITIES = ["Prishtinë", "Prizren", "Pejë", "Gjakovë", "Ferizaj", "Gjilan", "Mitrovicë", "Vushtrri", "Podujevë", "Suharekë", "Graçanicë", "Rahovec", "Malishevë", "Lipjan", "Dragash"];
  const SECTORS = ["Political party", "Public administration", "Civil society", "Media", "Academia", "Business", "Local government"];
  const PARTIES = ["LDK", "PDK", "VETËVENDOSJE!", "AAK", "NISMA", "Srpska Lista", "KDTP", "Independent"];
  const UNIS = ["University of Prishtina \"Hasan Prishtina\"", "AAB College", "RIT Kosovo (A.U.K)", "University of Prizren \"Ukshin Hoti\"", "UBT College", "University of Pristina in North Mitrovica", "University of Peja \"Haxhi Zeka\"", "LUISS Guido Carli", "Central European University", "University of Sheffield"];
  const FIELDS = ["Political Science", "Law", "Economics", "Journalism", "International Relations", "Public Administration", "Sociology", "Computer Science", "Energy Engineering", "European Studies"];
  const ORGS = {
    "Political party": ["Party youth forum", "Municipal assembly group", "Party secretariat"],
    "Public administration": ["Ministry of Foreign Affairs and Diaspora", "Office of the Prime Minister", "Ministry of Economy", "Assembly of Kosovo — committee staff", "Ministry of European Integration"],
    "Civil society": ["Youth NGO", "Democracy watchdog NGO", "Women's rights organization", "Local community foundation"],
    "Media": ["Online news portal", "National TV newsroom", "Fact-checking platform", "Regional radio"],
    "Academia": ["University department", "Research institute", "Doctoral programme"],
    "Business": ["Consulting firm", "Tech startup", "Energy company", "Bank"],
    "Local government": ["Municipality of Prishtina", "Municipality of Prizren", "Municipality of Gjilan", "Municipal Directorate for Youth"]
  };
  const POSITIONS = ["Officer", "Advisor", "Coordinator", "Researcher", "Journalist", "Project Manager", "Legal Officer", "Analyst", "Assembly Member", "Programme Assistant"];
  const HEARD = ["Social Media", "Alumni", "Partner Organization", "PIPS Website", "Other"];
  const LEVELS = ["Basic", "Intermediate", "Advanced", "Native"];
  const STAGES = ["new", "review", "shortlist", "interview", "accepted", "waitlist", "rejected"];

  const ANS = [
    [
      "I have worked in local politics for four years and I keep seeing how hard it is to talk across party lines. The School is the one place in Kosovo where people from every party sit at the same table for a full year, and that is exactly the skill I want to build before I run for office.",
      "My work in a youth organization brings me into contact with institutions every week, but I have never had structured training in policy and negotiation. I want to learn how decisions are actually made and bring that knowledge back to the young people we work with.",
      "As a journalist I report on politicians; I want to understand them. The programme's mix of seminars, the World Forum for Democracy and the alumni network would help me cover politics more fairly and with more depth.",
      "I am finishing a Master's in public policy and I want my research to leave the library. The School's focus on dialogue and evidence-based policymaking matches what I want to do professionally in the public administration."
    ],
    [
      "In ten years I see Kosovo as an EU candidate with institutions that work for citizens regardless of who is in government. I want to contribute by improving how municipalities consult young people before they decide.",
      "A Kosovo where energy policy is planned, not improvised, and where communities in the north and south trust the same institutions. Through my work on energy efficiency I can help translate EU standards into local practice.",
      "I hope to see a country where young people stay because they see a future. I want to help by building programmes that connect diaspora professionals with local businesses and institutions.",
      "A Kosovo that is fully integrated in the region and confident about dealing with its past. My contribution would be through transitional justice work and honest public debate."
    ],
    [
      "For me inclusion means that the person at the table who disagrees with me still feels heard. I would promote it by making sure community voices, including Serbian and Roma neighbours, are part of every project I lead.",
      "Diversity is not only ethnicity; it is also gender, class and where you grew up. In my organization I pushed for paid internships so that students from outside Prishtina could take part.",
      "I grew up in a mixed community and I know inclusion is practical work: translating documents, scheduling meetings people can attend, inviting the people who are usually forgotten.",
      "Inclusion means designing policy with the people affected. I would promote it through participatory budgeting pilots in my municipality."
    ],
    [
      "I speak three of the region's languages, which helps me work with partners across the Western Balkans.",
      "I volunteered as an election observer in the last two national elections.",
      "",
      "I co-authored a policy paper on youth unemployment published by a local think tank in 2025."
    ]
  ];

  const REVIEWERS = ["u1", "u3", "u4"];
  const NOTES = [
    "Strong motivation letter, very clear about cross-party dialogue.",
    "Would add diversity to the cohort: north Mitrovica, Serbian community.",
    "Recommendation letter missing signature — asked to re-upload.",
    "Already attended a CoE school abroad? Check before shortlisting.",
    "Great fit for the energy module. Interview recommended.",
    "Answers are short; ask about concrete civic work in interview."
  ];

  const applications = [];
  const total = 46;
  // stage distribution (newest are mostly "new")
  const plan = { new: 14, review: 11, shortlist: 8, interview: 6, accepted: 0, waitlist: 2, rejected: 5 };
  const stageList = [];
  Object.entries(plan).forEach(([k, n]) => { for (let i = 0; i < n; i++) stageList.push(k); });
  // newest first: new → review → … ; older ones further along
  for (let i = 0; i < total; i++) {
    const female = rnd() < 0.54;
    const comm = rnd();
    let first = female ? pick(F_FIRST.slice(0, 22)) : pick(M_FIRST.slice(0, 21));
    let last = pick(LAST);
    let nationality = "Kosovar";
    if (comm < 0.1) { first = female ? pick(["Milica", "Jovana", "Ana"]) : pick(["Nikola", "Marko", "Stefan"]); last = pick(SR_LAST); }
    else if (comm < 0.15) { first = female ? "Merve" : pick(["Emre", "Kerem"]); last = pick(TR_LAST); }
    else if (comm < 0.2) { first = female ? pick(["Emina", "Selma", "Ajla"]) : pick(["Amer", "Edin", "Dženan"]); last = pick(BS_LAST); }
    const sector = pick(SECTORS);
    const city = (comm < 0.1) ? pick(["Mitrovicë", "Graçanicë", "Shtërpcë"]) : pick(CITIES);
    const age = int(22, 34);
    const dob = new Date(2026 - age, int(0, 11), int(1, 28));
    const stage = stageList[Math.min(stageList.length - 1, Math.floor((i / total) * stageList.length + (rnd() - 0.5) * 3))] || "new";
    const subDays = Math.floor((i / total) * 26) + int(0, 1);
    const sub = daysAgo(subDays);
    const uni = pick(UNIS);
    const edu = [{ level: "Bachelor's", institution: uni, field: pick(FIELDS), title: "BA", start: String(2026 - age + 18), end: String(2026 - age + 21) }];
    if (rnd() < 0.62) edu.unshift({ level: "Postgraduate", institution: pick(UNIS), field: pick(FIELDS), title: "MA", start: String(2026 - age + 22), end: rnd() < 0.3 ? "Ongoing" : String(2026 - age + 24) });
    if (rnd() < 0.08) edu.unshift({ level: "PhD", institution: pick(UNIS.slice(6)), field: pick(FIELDS), title: "PhD candidate", start: "2024", end: "Ongoing" });
    const org = pick(ORGS[sector]);
    const work = [{ org, position: pick(POSITIONS), years: String(int(1, 5)), period: `${2026 - int(1, 4)} – present` }];
    if (rnd() < 0.55) work.push({ org: pick(ORGS[pick(SECTORS)]), position: pick(POSITIONS), years: String(int(1, 3)), period: `${2026 - int(5, 8)} – ${2026 - int(2, 4)}` });
    const acts = [];
    if (sector === "Political party" || rnd() < 0.35) acts.push({ org: pick(PARTIES), role: pick(["Member", "Youth forum board member", "Municipal councillor", "Campaign volunteer", "Spokesperson"]), period: `${2026 - int(2, 7)} – present` });
    if (rnd() < 0.5) acts.push({ org: pick(["Youth Council", "Red Cross Kosovo", "Debate club", "Election observation mission", "Model UN Kosovo"]), role: pick(["Volunteer", "Coordinator", "Member"]), period: `${2026 - int(4, 9)} – ${2026 - int(0, 3)}` });
    const langs = {
      English: pick(["Intermediate", "Advanced", "Advanced", "Native"]),
      Albanian: comm < 0.1 ? pick(["Basic", "Intermediate"]) : "Native",
      Serbian: comm < 0.1 ? "Native" : pick(["Basic", "Basic", "Intermediate", ""]),
      Turkish: comm >= 0.1 && comm < 0.15 ? "Native" : pick(["", "", "", "Basic"])
    };
    const ans = [pick(ANS[0]), pick(ANS[1]), pick(ANS[2]), pick(ANS[3])];
    const scored = ["review", "shortlist", "interview", "accepted", "waitlist", "rejected"].includes(stage);
    const reviews = [];
    if (scored) {
      const base = stage === "rejected" ? 2 : stage === "review" ? 3 : stage === "waitlist" ? 3 : 4;
      const nRev = stage === "review" ? int(0, 2) : int(2, 3);
      for (let r = 0; r < nRev; r++) {
        const s = () => Math.max(1, Math.min(5, base + int(-1, 1)));
        reviews.push({ by: REVIEWERS[r], at: isoT(daysAgo(Math.max(0, subDays - int(1, 4)))), scores: { motivation: s(), experience: s(), civic: s(), diversity: s(), potential: s() } });
      }
    }
    const ref = "SOP-2027-" + String(1000 + int(1, 8999));
    const timeline = [{ at: isoT(sub), by: null, type: "submitted", text: "Application submitted on pips-ks.org" }];
    if (scored) timeline.push({ at: isoT(daysAgo(Math.max(0, subDays - 1))), by: "u3", type: "stage", text: "Moved to In review" });
    if (["shortlist", "interview", "waitlist", "rejected"].includes(stage)) timeline.push({ at: isoT(daysAgo(Math.max(0, subDays - 3))), by: "u3", type: "stage", text: stage === "rejected" ? "Rejected — email sent" : stage === "waitlist" ? "Moved to Waitlist" : "Moved to Shortlisted" });
    if (stage === "interview") timeline.push({ at: isoT(daysAgo(Math.max(0, subDays - 5))), by: "u3", type: "email", text: "Interview invitation sent · " + pick(["Tue 14 Oct, 10:00", "Wed 15 Oct, 14:30", "Thu 16 Oct, 11:00"]) });
    if (rnd() < 0.35 && scored) timeline.push({ at: isoT(daysAgo(Math.max(0, subDays - 2))), by: pick(REVIEWERS), type: "note", text: pick(NOTES) });
    applications.push({
      id: "a" + (i + 1), ref, stage, starred: rnd() < 0.12, unread: stage === "new" && rnd() < 0.7,
      submitted: isoT(sub), assigned: scored || rnd() < 0.3 ? pick(REVIEWERS) : null,
      tags: rnd() < 0.15 ? ["Diversity priority"] : rnd() < 0.1 ? ["Missing document"] : [],
      sector,
      f: {
        name: first, surname: last, dob: iso(dob), pob: city, nationality, gender: female ? "Female" : "Male",
        passport: "P0" + int(1000000, 9999999), passport_authority: "Ministry of Internal Affairs", passport_issue: `${2026 - int(1, 6)}-${pad(int(1, 12))}-${pad(int(1, 28))}`, passport_expiry: `${2026 + int(1, 8)}-${pad(int(1, 12))}-${pad(int(1, 28))}`,
        address: `Rr. ${pick(["Nëna Terezë", "Agim Ramadani", "Luan Haradinaj", "Fehmi Agani", "UÇK", "Bill Clinton", "Tirana"])} ${int(1, 120)}`, city, state: "Kosovo",
        phone: `+383 4${int(3, 9)} ${int(100, 999)} ${int(100, 999)}`, email: `${first}.${last}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z.]/g, "") + "@example.com",
        heard: pick(HEARD)
      },
      education: edu, work, activities: acts, languages: langs, answers: ans,
      documents: [
        { kind: "CV", name: `CV_${first}_${last}.pdf`.replace(/\s/g, ""), size: `${int(120, 900)} KB` },
        { kind: "Recommendation letter", name: `Recommendation_${last}.pdf`, size: `${int(80, 400)} KB` },
        { kind: "Diploma", name: `Diploma_scan_${last}.pdf`, size: `${(int(8, 34) / 10).toFixed(1)} MB` }
      ],
      photo: null, reviews, timeline
    });
  }
  // A couple of handcrafted cases for testing edge states
  applications[3].tags = ["Missing document"]; applications[3].documents[1].missing = true;
  applications[5].starred = true; applications[5].tags = ["Diversity priority"];

  /* ---------- Application cycle (form config) ---------- */
  const cycle = {
    generation: 25, year: 2027, status: "Open",
    opens: "2026-09-15", closes: "2026-11-15", decisions: "2026-12-10", start: "2027-03-01",
    seats: 30, target: 120,
    questions: [
      { q: "What motivates you to take part in the School of Politics programme, and how does it fit with your personal or professional aspirations?", sq: "Çfarë ju motivon të merrni pjesë në programin e Shkollës Politike dhe si përputhet programi me aspiratat e juaja personale apo profesionale?", limit: 2500, required: true },
      { q: "What is your vision for Kosovo in the next ten years? How do you see yourself contributing to that vision through your current work and participation in this programme?", sq: "Cili është vizioni juaj për Kosovën në 10 vitet e ardhshme? Si e shihni veten duke kontribuar në këtë vizion përmes punës suaj aktuale dhe pjesëmarrjes në këtë program?", limit: 2500, required: true },
      { q: "The School of Politics values inclusion and diversity. What do these values mean to you, and how would you promote them in your work or community?", sq: "Shkolla Politike vlerëson gjithëpërfshirjen dhe diversitetin. Çfarë nënkuptoni me këto vlera dhe si do t'i promovonit ato brenda punës ose komunitetit tuaj?", limit: 2000, required: true },
      { q: "Additional — any other information that could help your application.", sq: "Shtesë — çfarëdo informacioni tjetër që mund të ndihmojë aplikimin tuaj.", limit: 1500, required: false }
    ],
    heard: ["Social Media", "Alumni", "Partner Organization", "PIPS Website", "Other"],
    languages: ["English", "Albanian", "Serbian", "Turkish"],
    documents: [{ name: "CV", required: true }, { name: "Recommendation letter", required: true }, { name: "Scanned diploma", required: true }],
    rubric: [
      { key: "motivation", name: "Motivation", hint: "Clear, specific reasons; fit with the programme" },
      { key: "experience", name: "Experience", hint: "Relevant work, study and responsibility so far" },
      { key: "civic", name: "Civic & political engagement", hint: "Parties, organizations, community work" },
      { key: "diversity", name: "Contribution to cohort diversity", hint: "Party, community, gender, region, sector" },
      { key: "potential", name: "Leadership potential", hint: "Likely future influence in Kosovo's public life" }
    ],
    retentionMonths: 24, softLimit: true
  };
  const pastCycles = [
    { generation: 24, year: 2026, status: "Closed", opens: "2026-01-12", closes: "2026-02-28", applications: 163, accepted: 30 },
    { generation: 23, year: 2025, status: "Closed", opens: "2025-01-15", closes: "2025-02-28", applications: 141, accepted: 30 },
    { generation: 22, year: 2024, status: "Closed", opens: "2024-01-10", closes: "2024-02-25", applications: 128, accepted: 29 }
  ];

  /* ---------- Email templates ---------- */
  const templates = [
    { key: "received", name: "Application received", subject: "We received your application — School of Politics, Generation {gen}", body: "Dear {name},\n\nThank you for applying to the PIPS School of Politics, Generation {gen}. Your reference is {ref}.\n\nWe review every application after the call closes on {closes}. You will hear from us by {decisions}.\n\nKind regards,\nSchool of Politics team\nPrishtina Institute for Political Studies", auto: true },
    { key: "interview", name: "Interview invitation", subject: "Interview invitation — School of Politics, Generation {gen}", body: "Dear {name},\n\nThank you for your application ({ref}). We would like to invite you to a short interview with the selection committee.\n\nDate and time: {slot}\nPlace: PIPS office, Str. Rexhep Luci 15/5, Pristina (or online on request)\n\nPlease confirm by replying to this email.\n\nKind regards,\nSchool of Politics team", auto: false },
    { key: "accepted", name: "Accepted", subject: "Welcome to Generation {gen} of the School of Politics", body: "Dear {name},\n\nCongratulations! We are pleased to offer you a place in Generation {gen} of the PIPS School of Politics.\n\nThe programme starts on {start}. Please confirm your participation within 7 days so we can plan the first seminar.\n\nWelcome to the table,\nSchool of Politics team", auto: false },
    { key: "waitlist", name: "Waitlist", subject: "Your application — School of Politics, Generation {gen}", body: "Dear {name},\n\nThank you for your application ({ref}). The committee was impressed and has placed you on the waiting list. If a place becomes available we will contact you before {start}.\n\nKind regards,\nSchool of Politics team", auto: false },
    { key: "rejected", name: "Not selected", subject: "Your application — School of Politics, Generation {gen}", body: "Dear {name},\n\nThank you for applying to Generation {gen} of the School of Politics. We received many strong applications for 30 places, and we are unable to offer you a place this year.\n\nWe encourage you to apply again for the next generation and to follow our public events.\n\nKind regards,\nSchool of Politics team", auto: false }
  ];

  /* ---------- Inbox ---------- */
  const messages = [
    { id: "m1", name: "Drita Berisha", email: "drita.b@example.com", subject: "Partnership on youth dialogue in Gjakova", body: "Hello PIPS team,\n\nI coordinate a youth centre in Gjakova and we followed the multiparty youth dialogue you held in September. We would like to explore hosting a follow-up session in spring. Could we schedule a call?\n\nBest,\nDrita", at: isoT(daysAgo(0, 8)), status: "new" },
    { id: "m2", name: "Thomas Keller", email: "t.keller@example.de", subject: "Request: copy of the Responsible Reporting brief in Serbian", body: "Dear colleagues,\n\nIs the policy brief on responsible reporting on dealing with the past available in Serbian? We would like to share it with partners in Belgrade.\n\nThank you,\nThomas Keller", at: isoT(daysAgo(1, 15)), status: "new" },
    { id: "m3", name: "Arben Hasani", email: "arben.h@example.com", subject: "Question about age limit for the School of Politics", body: "Hi, I am 36 — can I still apply for Generation 25? The page doesn't mention an age limit.\n\nThanks, Arben", at: isoT(daysAgo(1, 10)), status: "new" },
    { id: "m4", name: "Media Desk — Kallxo", email: "desk@example.net", subject: "Interview request: polarization and the presidential election", body: "We are preparing a feature on political polarization and would like to interview the Executive Director this week.", at: isoT(daysAgo(2, 12)), status: "replied" },
    { id: "m5", name: "Marija Stojković", email: "marija.s@example.rs", subject: "Regional seminar — participants list", body: "Could you share the list of participants from the regional transitional justice seminar for our report? Thanks!", at: isoT(daysAgo(4, 17)), status: "replied" },
    { id: "m6", name: "Valentina Luta", email: "v.luta@example.com", subject: "Alumni event in Brussels", body: "Several Gen 12–16 alumni are now in Brussels. Would PIPS support an informal alumni meetup in November?", at: isoT(daysAgo(6, 9)), status: "open" },
    { id: "m7", name: "SEO Services", email: "offers@spam.example", subject: "Rank #1 on Google guaranteed!!!", body: "Get your website to the top of Google in 7 days...", at: isoT(daysAgo(7, 3)), status: "spam" },
    { id: "m8", name: "Fitore Kurti", email: "fitore.k@example.com", subject: "Internship availability", body: "I'm a final-year political science student and would love to intern at PIPS. Are there openings?", at: isoT(daysAgo(9, 14)), status: "archived" }
  ];

  const SUB_NAMES = ["arta", "blerim", "dren", "elona", "flaka", "gentiana", "hekuran", "ina", "jon", "kreshnik", "lea", "mal", "nora", "orik", "pranvera", "qëndrim", "rita", "sokol", "tringa", "uran", "vesa", "xhevdet", "yll", "zgjim", "milan", "ivana", "emir", "nermin", "aylin", "jasmina"];
  const subscribers = SUB_NAMES.map((n, i) => ({
    email: `${n.normalize("NFD").replace(/[̀-ͯ]/g, "")}${int(1, 99)}@${pick(["example.com", "example.org", "mail.example", "example.net"])}`,
    lang: pick(["EN", "SQ", "SQ", "SQ", "SR"]), source: pick(["Footer", "News page", "Homepage band", "Apply form", "Import (DNN)"]),
    at: iso(daysAgo(Math.floor(i * 2.3))), status: i === 7 ? "Unsubscribed" : i === 13 ? "Bounced" : "Subscribed"
  }));

  /* ---------- Careers ---------- */
  const positions = [
    { id: "j1", title: "Project Officer", type: "Full-time", summary: "Coordinate the Quality Governance programme's monitoring work and municipal partnerships.", deadline: "2026-10-20", status: "Open", posted: "2026-09-29", applicants: 7 },
    { id: "j2", title: "Communications Intern (6 months)", type: "Internship", summary: "Support social media, the newsletter and the launch of the new website.", deadline: "2026-09-15", status: "Closed", posted: "2026-08-20", applicants: 19 },
    { id: "j3", title: "Researcher — Energy & Environment", type: "Part-time", summary: "Desk research and policy briefs on energy efficiency for the GIZ-supported programme.", deadline: "2026-11-30", status: "Draft", posted: null, applicants: 0 }
  ];
  const jobApps = [
    { id: "ja1", name: "Erion Bajraktari", email: "erion.b@example.com", phone: "+383 44 512 330", role: "Project Officer", at: isoT(daysAgo(0, 7)), cv: "Erion_Bajraktari_CV.pdf", note: "Five years at a municipal transparency NGO; led two EU-funded monitoring projects.", status: "New" },
    { id: "ja2", name: "Lirije Shabani", email: "lirije.s@example.com", phone: "+383 49 220 118", role: "Project Officer", at: isoT(daysAgo(2, 13)), cv: "LShabani_CV.pdf", note: "", status: "New" },
    { id: "ja3", name: "Gent Rugova", email: "gent.r@example.com", phone: "+383 45 780 004", role: "Project Officer", at: isoT(daysAgo(3, 9)), cv: "Gent_Rugova_CV.docx", note: "Generation 21 alumnus. Currently at the Ministry of Local Government.", status: "Shortlisted" },
    { id: "ja4", name: "Nora Gjinovci", email: "nora.g@example.com", phone: "+383 44 909 770", role: "General / Open Call", at: isoT(daysAgo(5, 18)), cv: "Nora_Gjinovci_Resume.pdf", note: "Interested in research roles on gender and disinformation.", status: "Talent pool" },
    { id: "ja5", name: "Stefan Ilić", email: "stefan.i@example.rs", phone: "+383 49 115 220", role: "Project Officer", at: isoT(daysAgo(6, 11)), cv: "Stefan_Ilic_CV.pdf", note: "Speaks Albanian and Serbian; worked on inter-community dialogue in Gračanica.", status: "Shortlisted" },
    { id: "ja6", name: "Ardian Krasniqi", email: "ardian.k@example.com", phone: "+383 43 321 654", role: "Project Officer", at: isoT(daysAgo(8, 16)), cv: "Ardian_CV.pdf", note: "", status: "Rejected" },
    { id: "ja7", name: "Blerina Topalli", email: "blerina.t@example.com", phone: "+383 44 654 987", role: "General / Open Call", at: isoT(daysAgo(14, 10)), cv: "BTopalli_CV.pdf", note: "Data analyst, open to part-time.", status: "Talent pool" }
  ];

  /* ---------- Alumni directory (back-office records) ---------- */
  const BG = ["Politics", "Journalism", "Law", "Economics", "Business", "Civil Society", "Media", "Academia"];
  const alumni = [];
  for (let i = 0; i < 60; i++) {
    const female = rnd() < 0.5;
    const gen = int(1, 23);
    alumni.push({
      id: "al" + i, name: `${female ? pick(F_FIRST.slice(0, 22)) : pick(M_FIRST.slice(0, 21))} ${pick(LAST)}`,
      generation: gen, year: 2002 + gen, background: pick(BG),
      role: pick(["Member of the Assembly", "Deputy Minister", "Journalist", "Lawyer", "Executive Director of an NGO", "University lecturer", "Municipal Director", "Diplomat", "Entrepreneur", "Policy analyst"]),
      visible: rnd() < 0.8, featured: rnd() < 0.06, consent: rnd() < 0.85 ? "Given" : "Pending"
    });
  }

  /* ---------- Audit log ---------- */
  const audit = [
    { at: isoT(daysAgo(0, 9)), by: "u1", action: "Signed in", target: "2FA · Chrome on macOS · Pristina, XK", kind: "auth" },
    { at: isoT(daysAgo(0, 8)), by: "u3", action: "Viewed passport details", target: "SOP-2027 application · reason: visa pre-check for Strasbourg", kind: "pii" },
    { at: isoT(daysAgo(0, 8)), by: "u3", action: "Moved 3 applications to Shortlisted", target: "Generation 25", kind: "sop" },
    { at: isoT(daysAgo(1, 16)), by: "u2", action: "Published activity", target: "Dialogue and Exchange between Kosovo and Finland", kind: "content" },
    { at: isoT(daysAgo(1, 15)), by: "u2", action: "Uploaded 6 files", target: "Media library / 2026-09", kind: "content" },
    { at: isoT(daysAgo(1, 11)), by: "u1", action: "Exported applications (CSV, without ID fields)", target: "Generation 25 · 32 rows", kind: "pii" },
    { at: isoT(daysAgo(2, 10)), by: "u1", action: "Changed role", target: "Arta Gashi → Reviewer", kind: "users" },
    { at: isoT(daysAgo(3, 19)), by: "u4", action: "Scored 6 applications", target: "Generation 25", kind: "sop" },
    { at: isoT(daysAgo(4, 9)), by: "u3", action: "Opened application cycle", target: "Generation 25 · closes 15 Nov 2026", kind: "sop" },
    { at: isoT(daysAgo(5, 14)), by: "u5", action: "Updated integration", target: "Newsletter → Brevo (API key rotated)", kind: "settings" },
    { at: isoT(daysAgo(8, 12)), by: "u1", action: "Auto-deleted expired applicant data", target: "Generation 22 rejected applicants (retention 24 months)", kind: "pii" },
    { at: isoT(daysAgo(12, 11)), by: "u5", action: "Failed sign-in (wrong 2FA code)", target: "dev@agency.example · 2 attempts", kind: "auth" }
  ];

  const notifications = [
    { at: isoT(daysAgo(0, 9)), text: "4 new applications since yesterday", link: "#/applications?stage=new", unread: true, icon: "file" },
    { at: isoT(daysAgo(0, 8)), text: "Drita Berisha sent a message: Partnership on youth dialogue in Gjakova", link: "#/inbox", unread: true, icon: "mail" },
    { at: isoT(daysAgo(1, 9)), text: "Project Officer closes in 9 days — 7 applicants", link: "#/careers", unread: true, icon: "clock" },
    { at: isoT(daysAgo(1, 16)), text: "Jon Krasniqi published an activity", link: "#/content/activities", unread: false, icon: "check" },
    { at: isoT(daysAgo(3, 19)), text: "Arta Gashi finished 6 reviews", link: "#/applications?stage=review", unread: false, icon: "star" }
  ];

  return { TODAY: isoT(TODAY), users, roles, permissions, applications, cycle, pastCycles, templates, messages, subscribers, subscriberTotal: 1284, positions, jobApps, alumni, alumniBackgrounds: BG, audit, notifications, STAGES, LEVELS };
})();
