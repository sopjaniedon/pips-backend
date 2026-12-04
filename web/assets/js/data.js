/* PIPS prototype data.
   All content comes from the scraped live site (research/site-content.md) and the
   screenshot notes (research/screenshots-notes.md). Albanian/Serbian-only items are
   translated to English; personal names are kept as written. Nothing is invented:
   unknown values are null or empty arrays. */
window.PIPS_DATA = (function () {
  "use strict";

  const IMG = "assets/img/photos/";
  const PARTNER = "assets/img/partners/";
  const DL = "https://pips-ks.org/DesktopModules/EasyDNNNews/DocumentDownload.ashx?portalid=0&moduleid=1446";
  const doc = (articleId, documentId) => `${DL}&articleid=${articleId}&documentid=${documentId}&localeCode=en-GB`;
  const NEWS = "https://pips-ks.org/Portals/0/EasyDNNnews/";
  const THUMB = "https://pips-ks.org/Portals/0/EasyDNNNews/";

  /* ------------------------------------------------------------------ */
  /* School of Politics: generations                                     */
  /* ------------------------------------------------------------------ */

  const gen24 = [
    { name: "Adriana Zyberi", role: "Master's student, Human Rights, International Criminal Law and Transitional Justice", org: null,
      bio: "Adriana Zyberi holds a degree in Political Science and is pursuing a Master's degree in Human Rights, International Criminal Law and Transitional Justice. She works with a non-governmental organization focused on inclusion, education and entrepreneurship programs for youth and local communities." },
    { name: "Albulena Kokollari", role: "Member of the Municipal Assembly of Suhareka; Chair of AAK Youth in Suhareka", org: "AAK",
      bio: "Albulena Kokollari is an ecologist completing her Master's studies in Energy Efficiency at the \"Hasan Prishtina\" University in Prishtina. She has held leadership positions in the Municipality of Suhareka, including Director of Inspection and Director for Culture, Youth, Sports and Diaspora." },
    { name: "Andrra Nurkollari", role: "Senior Policy Coordination Officer", org: "Office of the Prime Minister of Kosovo",
      bio: "Andrra Nurkollari is a Senior Policy Coordination Officer at the Office of the Prime Minister of the Republic of Kosovo, coordinating reforms and European integration processes. She is a lawyer specialized in digital governance, with a joint Master's in Global Economic Governance and Public Affairs (LUISS School of Government and CIFE)." },
    { name: "Andi Vllasolli", role: "Master's student; human rights and collective memory", org: "Humanitarian Law Fund Kosovo",
      bio: "Andi Vllasolli is pursuing a Master's degree in Human Rights, International Criminal Law and Transitional Justice at the University of Prishtina, where he also completed a Bachelor's in Sociology. He works on human rights and collective memory with the Humanitarian Law Fund Kosovo." },
    { name: "Anila Vrajolli", role: "International Relations Officer, Secretariat", org: "VETËVENDOSJE! Movement",
      bio: "Anila Vrajolli is a law professional and International Relations Officer at the Secretariat of the VETËVENDOSJE! Movement, and a member of the Presidency of VETËVENDOSJE! Youth (RVV). She was a youth coordinator in the 2021 and 2025 electoral campaigns." },
    { name: "Arlind Shefiku", role: "Officer", org: "Kosovo Security Force",
      bio: "Arlind Shefiku, born and raised in Vushtrri, studied Computer Science at the United States Military Academy \"West Point\" and serves as an officer in the Kosovo Security Force. He aims to join the KSF's cyber branch." },
    { name: "Arnisa Aliqkaj", role: "Psychologist; leads Myelin OPS", org: "Myelin OPS",
      bio: "Arnisa Aliqkaj is a psychologist with experience in organizational psychology and neuroscience applied to leadership. She leads Myelin OPS, providing services in leadership development, group dynamics and evidence-based company assessment." },
    { name: "Arton Bunjaku", role: "Project Manager and Business Developer", org: "UBO Consulting",
      bio: "Arton Bunjaku works in research, strategic communication and project development, and for five years has been Project Manager and Business Developer at UBO Consulting. Over the past year he led ten electoral campaigns at local and central level." },
    { name: "Asllan Zenunaj", role: "International relations professional (security and democratization)", org: null,
      bio: "Asllan Zenunaj is a young professional in international relations focused on security and democratization. He holds a Master's in International Relations and European Studies from the University of Florence, with a thesis on the role of NATO's KFOR mission in Kosovo's security architecture." },
    { name: "Besart Kastrati", role: "Diplomacy, economics and data analysis professional", org: null,
      bio: "Besart Kastrati combines public policy and strategic analysis in international relations, with experience in diplomacy, economics, statistics and data analysis. He holds a Master's in EU Trade & Climate Diplomacy from LUISS School of Government and CIFE." },
    { name: "Blerina Rexhepi", role: "Lawyer and public policy researcher", org: null,
      bio: "Blerina Rexhepi is a lawyer and public policy researcher working on human rights, social inclusion and institutional development in the civil society sector. She has supported the Strategic Planning Office of the Office of the Prime Minister in collaboration with the World Bank Group and UNDP Kosovo." },
    { name: "Bubulina Peni", role: "Journalist", org: null,
      bio: "Bubulina Peni is a journalist who has reported since 2020, mainly on human rights and dealing with the past. She has received journalism awards from the Peaceful Change Initiative and Caritas Switzerland in Kosovo." },
    { name: "Diar Statovci", role: "Mission Commander, Aviation Unit", org: "Kosovo Security Force",
      bio: "Diar Statovci is an officer in the Kosovo Security Force and a 2022 graduate of the Royal Military Academy Sandhurst. He serves as a Mission Commander in the Aviation Unit, responsible for planning and executing air operations." },
    { name: "Edison Hyseni", role: "Master's student in History; board member", org: "Arben Xhaferi Political Academy",
      bio: "Edison Hyseni is a Master's student in the Department of History and a board member of the Arben Xhaferi Political Academy. He has been involved with several local non-governmental organizations." },
    { name: "Egzona Hoxhaj", role: "Economist and civic activist; former Member of the Municipal Assembly of Prizren", org: null,
      bio: "Egzona Hoxhaj is an Economics graduate with extensive experience in civic engagement and civil society. She served as a Member of the Municipal Assembly in Prizren and advocates for the rights of persons with disabilities." },
    { name: "Elita Ferati", role: "Project Coordinator", org: "Balkan Green Foundation",
      bio: "Elita Ferati holds a Bachelor's in Environmental Engineering and is a Master's candidate in Hydrotechnical Engineering at the University of Prishtina. She is a Project Coordinator at the Balkan Green Foundation, working on energy transition, environmental protection and water treatment." },
    { name: "Erion Kameri", role: "Chair of LDK Youth, Gjakova", org: "LDK",
      bio: "Erion Kameri is a young political activist from Gjakova and Chair of the LDK Youth in the municipality. He studied Political Science at the Faculty of Philosophy, University of Prishtina." },
    { name: "Eroll Zekaj", role: "Senior Associate, commercial law", org: null,
      bio: "Eroll Zekaj is a lawyer specialized in commercial law and a Senior Associate at a law firm in Prishtina. He holds a Master's in European Economic Law from Stockholm University as a Swedish Institute scholar." },
    { name: "Freskim Radoniqi", role: "Member of the Municipal Assembly of Gjakova", org: "AAK",
      bio: "Freskim Radoniqi is a law graduate of the University of Prishtina and a Member of the Municipal Assembly in Gjakova representing AAK. Since 2022 he has worked as a Legal Consultant in the Municipality of Gjakova and has led Rotaract Club Gjakova since 2023." },
    { name: "Fuad-Meša Čičić", role: "Master's student in Law", org: "Constitutional Court of the Republic of Kosovo",
      bio: "Fuad-Meša Čičić graduated in Law from the University of Prishtina summa cum laude and is pursuing his Master's studies there, as a former fellow of the Konrad Adenauer Foundation. Professionally, he is engaged with the Constitutional Court of the Republic of Kosovo." },
    { name: "Gonxhe Sylaj", role: "Security Area Lead", org: "Quipu GmbH",
      bio: "Gonxhe Sylaj is a cybersecurity expert and Security Area Lead at Quipu GmbH, implementing security systems aligned with ISO/IEC 27001 and PCI standards. She is also active in empowering women in cybersecurity." },
    { name: "Gresa Musliu", role: "Senior Project Officer", org: "Council of Europe, Prishtina",
      bio: "Gresa Musliu has over 15 years of experience in freedom of expression and media development. She is a Senior Project Officer at the Council of Europe in Prishtina, leading projects that strengthen media freedom standards." },
    { name: "Jelena Simić", role: "Journalist", org: null,
      bio: "Jelena Simić Rašić is a journalist from Kosovo focusing on Serbian-language media. Her work covers digital threats, disinformation and the challenges faced by journalists, particularly in northern Kosovo." },
    { name: "Kreshnik Ymeri", role: "Policy Expert", org: "Duco Experts",
      bio: "Kreshnik Ymeri works in public policy, governance and civil society engagement, and is a Policy Expert at Duco Experts. He holds a Master's in Public Policy and Management from Corvinus University of Budapest." },
    { name: "Leila Arapi", role: "Human rights, public policy and peacebuilding professional", org: null,
      bio: "Leila Arapi works at the intersection of human rights, public policy and peacebuilding, and holds a Master's in Ethnicity and Minority Policy Studies from Eötvös Loránd University. She has served as a Strategic Communications Advisor at the Ministry of Environment, Spatial Planning and Infrastructure." },
    { name: "Miranda Molliqaj", role: "Head of the Project Office", org: "BGT",
      bio: "Miranda Molliqaj is Head of the Project Office at BGT in Prishtina, coordinating international education projects on digital education, environmental sustainability and youth cooperation. She represented Kosovo in the International Parliamentary Scholarship programme at the German Bundestag." },
    { name: "Rina Murseli", role: "Lawyer", org: "Ministry of Internal Affairs",
      bio: "Rina Murseli is a lawyer with studies in law and psychology, holding Master's degrees from the University of Prishtina and the University of Vienna. She works at the Ministry of Internal Affairs on policy and institutional processes." },
    { name: "Suzana Marić", role: "Secretariat, Commission for Diploma Verification", org: "Ministry of Education and Science",
      bio: "Suzana Marić is a final-year Balkanistics student at the University of Prishtina and serves in the Secretariat of the Commission for Diploma Verification at the Ministry of Education and Science. She is a recipient of the RYCO Harmony Hero Award for community-building." },
    { name: "Taulant Ferati", role: "Senior Policy Coordination Officer, Department for European Integration", org: "Office of the Prime Minister of Kosovo",
      bio: "Taulant Ferati holds a Master's in Political Science from the National and Kapodistrian University of Athens, specializing in Southeast European Studies. He works as a Senior Policy Coordination Officer in the Department for European Integration at the Office of the Prime Minister." },
    { name: "Tringë Shkodra", role: "Researcher", org: "Riinvest Institute",
      bio: "Tringë Shkodra is a researcher working on energy transition and economic policy at the Riinvest Institute. She has also contributed to analytical work on decarbonisation and energy governance with the Energy Community Secretariat." },
    { name: "Vesa Blyta", role: "Officer", org: "Kosovo Security Force",
      bio: "Vesa Blyta is an officer in the Kosovo Security Force who completed the Military Academy in Kosovo and studied at RIT Kosovo. Her interests are security, strategic analysis and public policy development." }
  ].map(p => Object.assign({ photo: null }, p));

  const BRIEF_GROWTH = "Kosovo and the EU Growth Plan: The Role of the EU Growth Facility in Advancing Reform and Integration";
  const BRIEF_APATHY = "The Rise of Political Apathy among Youth in Kosovo";
  const BRIEF_HATE = "Hate Speech and Disinformation Targeting Women in Kosovo";
  const gen23 = [
    ["Alma Bajramaj", BRIEF_GROWTH], ["Anila Ademi", BRIEF_GROWTH], ["Sara Dumani", BRIEF_GROWTH], ["Shend Blaku", BRIEF_GROWTH],
    ["Ardita Zeqiri", BRIEF_APATHY], ["Lekë Morina", BRIEF_APATHY], ["Gojart Sejdiu", BRIEF_APATHY], ["Donjeta Jashari", BRIEF_APATHY], ["Ridona Berisha", BRIEF_APATHY],
    ["Artiola Babuni", BRIEF_HATE], ["Nora Dragaj", BRIEF_HATE]
  ].map(([name, brief]) => ({
    name, role: "Participant, 23rd generation", org: null,
    bio: `Co-author of the policy brief "${brief}" (December 2025), presented at Policy Pitch Night 2025.`,
    photo: null
  }));

  const seminarsByYear = {
    2026: [
      { title: "Seminar I: Kosovo, Democracy and Statehood in a Changing Geopolitical Order", date: "17–19 Apr 2026", iso: "2026-04-17", place: null },
      { title: "Seminar II: Sustainable Development, Public Policy and the Rule of Law", date: "29–31 May 2026", iso: "2026-05-29", place: "Brezovica" },
      { title: "Seminar III: Peace, Diplomacy and Security", date: "3–5 Jul 2026", iso: "2026-07-03", place: null },
      { title: "Seminar IV: Responsible Leadership, Political Parties and Democratic Participation", date: "4–5 Sep 2026", iso: "2026-09-04", place: null },
      { title: "Seminar V: Political Communication and the Challenges of Populism and Disinformation", date: "9–10 Oct 2026", iso: "2026-10-09", place: null }
    ],
    2025: [
      { title: "Seminar II: Leadership and Political Communication", date: "May 2025", iso: "2025-05-29", place: null },
      { title: "Seminar III: Peace, Diplomacy and Security", date: "Jun 2025", iso: "2025-06-22", place: null },
      { title: "Seminar IV: Political Dialogue and Negotiation", date: "Sep 2025", iso: "2025-09-07", place: null },
      { title: "Seminar V: Transitional Justice and Peacebuilding", date: "Oct 2025", iso: "2025-10-20", place: null },
      { title: "World Forum for Democracy 2025: \"Democracy at Risk: How Can We Revive It?\"", date: "4–8 Nov 2025", iso: "2025-11-04", place: "Strasbourg" },
      { title: "Policy Pitch Night 2025", date: "12 Dec 2025", iso: "2025-12-12", place: null }
    ],
    2024: [
      { title: "Seminar I: Kosovo's Efforts to Strengthen the State in Polycrisis Times", date: "Apr 2024", iso: "2024-04-05", place: null },
      { title: "Seminar II: Transitional Justice and its Mechanisms", date: "May 2024", iso: "2024-05-15", place: null },
      { title: "Seminar III: Foreign Policy and National Security", date: "Jul 2024", iso: "2024-07-03", place: null },
      { title: "Regional Transitional Justice Seminar with BFPE (School of Politics Serbia)", date: "30 Aug–1 Sep 2024", iso: "2024-08-30", place: null },
      { title: "Seminar IV: Sustainable Development – Policies, Institutions and Governance", date: "Oct 2024", iso: "2024-10-02", place: null },
      { title: "Seminar V: Political Communication, Disinformation, and Participation", date: "Oct 2024", iso: "2024-10-10", place: null },
      { title: "Graduation ceremony of the 22nd generation", date: "18 Dec 2024", iso: "2024-12-18", place: null }
    ],
    2023: [
      { title: "Call for applications, 21st generation", date: "Jan 2023", iso: "2023-01-01", place: null },
      { title: "Graduation ceremony of the 21st generation", date: "6 Dec 2023", iso: "2023-12-06", place: null }
    ],
    2021: [
      { title: "Graduation ceremony of the 19th generation", date: "Dec 2021", iso: "2021-12-01", place: null }
    ],
    2020: [
      { title: "Closing event of the 18th generation", date: "Feb 2021", iso: "2021-02-01", place: null }
    ],
    2019: [
      { title: "World Forum for Democracy (17th generation)", date: "Nov 2019", iso: "2019-11-01", place: "Strasbourg" }
    ]
  };

  const generations = [];
  for (let n = 1; n <= 24; n++) {
    const year = 2002 + n;
    const g = { n, year, participants: [], partial: false, note: "Participant list to be provided by PIPS.", seminars: seminarsByYear[year] || [] };
    if (year === 2026) { g.participants = gen24; g.note = null; }
    if (year === 2025) {
      g.participants = gen23; g.partial = true;
      g.note = "Incomplete list: PIPS has not published the full 23rd generation. These 11 participants are named as co-authors of the generation's three policy briefs (December 2025). Full list to be provided by PIPS.";
    }
    generations.push(g);
  }

  /* ------------------------------------------------------------------ */
  /* Research (analytical outputs)                                       */
  /* ------------------------------------------------------------------ */

  const research = [
    { id: "responsible-reporting-dealing-with-the-past",
      title: "Responsible Reporting on Dealing with the Past and Media Challenges in Kosovo",
      kind: "Policy Brief", topic: "Transitional Justice", topics: ["Transitional Justice", "Gender & Disinformation", "Rule of Law"],
      date: "Jul 2026", iso: "2026-07-09", year: 2026,
      summary: "Examines the role of the media in reporting on dealing with the past, transitional justice and reconciliation in Kosovo, where journalists work amid political pressure, polarization and limited resources. Argues that stronger professional standards in reporting on transitional justice are essential for public trust in both media and justice processes. Produced under \"Building Bridges of Accountability: The Path to Reconciliation II\", with the financial support of the European Union.",
      authors: ["Besian Beha"], pdf: doc(4341, 4230), cover: NEWS + "4341/img-cover-eng.png", program: "governance" },
    { id: "kosovo-eu-growth-plan",
      title: BRIEF_GROWTH,
      kind: "Policy Brief", topic: "EU Integration", topics: ["EU Integration", "Governance"],
      date: "Dec 2025", iso: "2025-12-15", year: 2025,
      summary: "Developed by School of Politics Generation 23, this brief looks at how Kosovo can leverage the EU Growth Plan and its Growth Facility as a catalyst for reforms and European integration. It offers evidence-based analysis and concrete recommendations.",
      authors: ["Alma Bajramaj", "Anila Ademi", "Sara Dumani", "Shend Blaku"], pdf: doc(4334, 4220),
      cover: NEWS + "4334/img-Beige-Aesthetic-Photo-Collage-Moodboard-Instagram-Post-(1200-x-1700-px).png", program: "sop" },
    { id: "rise-of-political-apathy-youth",
      title: BRIEF_APATHY,
      kind: "Policy Brief", topic: "Governance", topics: ["Governance"],
      date: "Dec 2025", iso: "2025-12-15", year: 2025,
      summary: "Developed by School of Politics Generation 23, this brief addresses the decline of young people's political engagement in Kosovo beyond elections. It provides recommendations to strengthen civic participation.",
      authors: ["Ardita Zeqiri", "Lekë Morina", "Gojart Sejdiu", "Donjeta Jashari", "Ridona Berisha"], pdf: doc(4334, 4225),
      cover: NEWS + "4334/img-Beige-Aesthetic-Photo-Collage-Moodboard-Instagram-Post-(1200-x-1700-px).png", program: "sop" },
    { id: "hate-speech-disinformation-women",
      title: BRIEF_HATE,
      kind: "Policy Brief", topic: "Gender & Disinformation", topics: ["Gender & Disinformation", "Digital Governance"],
      date: "Dec 2025", iso: "2025-12-15", year: 2025,
      summary: "Developed by School of Politics Generation 23, this brief examines how to counter hate speech and disinformation targeting women in the digital and public sphere in Kosovo. It offers evidence-based analysis and concrete recommendations.",
      authors: ["Artiola Babuni", "Nora Dragaj"], pdf: doc(4334, 4219),
      cover: NEWS + "4334/img-Beige-Aesthetic-Photo-Collage-Moodboard-Instagram-Post-(1200-x-1700-px).png", program: "sop" },
    { id: "annual-review-foreign-policy-2024-25",
      title: "Annual Review of Kosovo's Foreign Policy (2024–25)",
      kind: "Report", topic: "Foreign Policy", topics: ["Foreign Policy", "EU Integration"],
      date: "Oct 2025", iso: "2025-10-01", year: 2025,
      summary: "Reviews the main developments in Kosovo's bilateral relations, efforts for new diplomatic recognitions, Euro-Atlantic integration and the dialogue with Serbia between 1 January 2024 and 15 March 2025. It also covers the work of the Ministry of Foreign Affairs and Diaspora, including internal reforms and engagement with the diaspora.",
      authors: [], pdf: doc(4323, 4214), cover: NEWS + "4323/img-vjetari-2025-sc-kopertina.JPG", program: "foreign-policy" },
    { id: "fourth-monitoring-report-energy-strategy",
      title: "Fourth Monitoring Report: Energy Strategy of the Republic of Kosovo 2022–2031",
      kind: "Report", topic: "Energy", topics: ["Energy", "EU Integration"],
      date: "May 2025", iso: "2025-05-29", year: 2025,
      summary: "The fourth report monitoring implementation of Kosovo's Energy Strategy 2022–2031, including measures left unfinished from previous years. Produced under the project \"Increasing public accountability in the European integration process\" with Lëvizja FOL, supported by the MATRA programme of the Embassy of the Kingdom of the Netherlands.",
      authors: [], pdf: doc(4315, 4210), cover: NEWS + "4315/img-Coveri-i-Raportit-(002)2.jpg", program: "energy" },
    { id: "third-monitoring-report-energy-strategy",
      title: "Third Monitoring Report: Energy Strategy of the Republic of Kosovo 2022–2031 (Period 2024)",
      kind: "Report", topic: "Energy", topics: ["Energy", "EU Integration"],
      date: "Feb 2025", iso: "2025-02-25", year: 2025,
      summary: "Monitors implementation of the Energy Strategy approved by the Assembly of Kosovo on 8 March 2023, which aims at security of supply, clean energy, energy efficiency and active citizen participation. The strategy foresees integrating Kosovo's electricity system into regional and pan-European markets, with emphasis on renewable energy sources.",
      authors: [], pdf: doc(4312, 4208), cover: NEWS + "4312/img-RAPORTI-III-MONITORUES-PIC.JPG", program: "energy" },
    { id: "suhareka-digital-services-guide",
      title: "Guide to Municipal Digital Services: Municipality of Suhareka",
      kind: "Report", topic: "Digital Governance", topics: ["Digital Governance", "Governance"],
      date: "Jan 2025", iso: "2025-02-03", year: 2025,
      summary: "A practical manual, produced with the Municipality of Suhareka, on using digital services such as eKosova and Ndreqe.com, identified in a recent survey as the services citizens use most. The survey also documented the difficulties citizens face with the municipal website. Available in Albanian.",
      authors: [], pdf: doc(4311, 4206), cover: NEWS + "4311/img-foto-1-2.JPG", program: "governance" },
    { id: "prishtina-dialogue-balkans-south-asia",
      title: "Prishtina Dialogue: Where the Balkans Meets South Asia",
      kind: "Report", topic: "Foreign Policy", topics: ["Foreign Policy"],
      date: "Jan 2025", iso: "2025-01-20", year: 2025,
      summary: "Summarises the findings of the Prishtina Dialogue held on 25 November 2024, which explored shared challenges and opportunities between Kosovo and South Asia (Bangladesh, India, Nepal, Pakistan and Sri Lanka). Findings are organised around three main pillars of inter-regional cooperation.",
      authors: [], pdf: doc(4310, 4205), cover: NEWS + "4310/img-dialogu-i-prishtines-sc2.JPG", program: "foreign-policy" },
    { id: "digitalization-suhareka-survey",
      title: "Digitalization in the Municipality of Suhareka: Survey Findings",
      kind: "Research Paper", topic: "Digital Governance", topics: ["Digital Governance", "Governance"],
      date: "Oct 2024", iso: "2024-10-02", year: 2024,
      summary: "To increase transparency and empower local officials in line with Public Administration Reform, a survey identified the challenges citizens face when using the municipal website. It also measures citizens' satisfaction with online services and how they prefer to be informed about them.",
      authors: [], pdf: doc(4297, 4203), cover: NEWS + "4297/img-PIPS_PUBLI_TUMBNAIL.png", program: "governance" },
    { id: "second-monitoring-report-energy-strategy",
      title: "Second Monitoring Report: Energy Strategy of the Republic of Kosovo 2022–2031 (Period 2023)",
      kind: "Report", topic: "Energy", topics: ["Energy", "EU Integration"],
      date: "Sep 2024", iso: "2024-09-12", year: 2024,
      summary: "The second report tracking implementation of the Energy Strategy approved by the Assembly of Kosovo on 8 March 2023. The strategy targets security of supply, clean energy, energy efficiency and active citizen participation, and regional market integration with emphasis on renewables.",
      authors: [], pdf: doc(4296, 4202), cover: NEWS + "4296/img-PIPS_RAPORTI-MONITORUES_2024-PIC1.JPG", program: "energy" },
    { id: "annual-review-foreign-policy-2023",
      title: "Annual Review of Kosovo's Foreign Policy (2023)",
      kind: "Report", topic: "Foreign Policy", topics: ["Foreign Policy"],
      date: "Jul 2024", iso: "2024-07-12", year: 2024,
      summary: "PIPS's annual review of Kosovo's foreign policy for 2023, published by the Foreign Policy Analysis Program in English and Albanian.",
      authors: [], pdf: doc(4292, 4197), cover: NEWS + "4292/img-Annual-Review-of-Kosovo's-Foreign-Policy-2023-pic1.JPG", program: "foreign-policy" },
    { id: "review-energy-strategy-2022-2031",
      title: "Review of the Energy Strategy of the Republic of Kosovo 2022–2031",
      kind: "Policy Brief", topic: "Energy", topics: ["Energy", "EU Integration"],
      date: "May 2024", iso: "2024-05-24", year: 2024,
      summary: "A comprehensive analysis of the content, structure and formal aspects of Kosovo's Energy Strategy, and of its alignment with EU membership requirements and Kosovo's specific needs. It closes with recommendations for improvements and conclusions on possible future developments.",
      authors: [], pdf: doc(4289, 4193), cover: NEWS + "4289/img-rishikimi-pic-1.JPG", program: "energy" },
    { id: "monitoring-report-energy-strategy-2023",
      title: "Monitoring Report: Energy Strategy of the Republic of Kosovo 2022–2031 (Period 2023)",
      kind: "Report", topic: "Energy", topics: ["Energy", "EU Integration"],
      date: "Apr 2024", iso: "2024-04-26", year: 2024,
      summary: "The first PIPS monitoring report on measures from Kosovo's Energy Strategy for 2023. Produced under the project \"Increasing public accountability in the process of European integration\" with the FOL Movement, supported by the MATRA programme financed by the Embassy of the Netherlands in Kosovo.",
      authors: [], pdf: doc(4286, 4195), cover: NEWS + "4286/img-raporti-capture-pic.JPG", program: "energy" }
  ];

  /* ------------------------------------------------------------------ */
  /* Institutional publications                                          */
  /* ------------------------------------------------------------------ */

  const publications = [
    { id: "open-call-website-2026", title: "Open Call for Website Design, Development and Content Migration Services",
      kind: "Open Call", year: 2026, date: "Sep 2026", iso: "2026-09-01",
      summary: "PIPS invites companies, agencies, development teams and individual professionals to submit proposals for a new institutional website. The new www.pips-ks.org should be modern, secure, accessible and multilingual (Albanian, English, Serbian), with a user-friendly CMS, searchable content, online forms and a dedicated School of Politics application system.",
      pdf: doc(4345, 4231), cover: NEWS + "4345/img-Blue-and-Pink-Creative-Website-Development-Poster.png" },
    { id: "school-of-politics-2026-generation-24", title: "School of Politics 2026 (Generation 24)",
      kind: "Brochure", year: 2026, date: "Apr 2026", iso: "2026-04-08",
      summary: "Meet the 24th generation: young professionals from state institutions, political parties, civil society, media and academia joining a year of discussions, workshops and exchanges on politics, democracy and leadership. The programme is built around five thematic modules and is supported by the Council of Europe, Demo Finland and Konrad-Adenauer-Stiftung Kosovo. Available in Albanian, English and Serbian.",
      pdf: `${DL}&articleid=4336&documentid=4228`, cover: NEWS + "4336/img-cover-shkolla1.JPG" },
    { id: "organisational-strategy-2025-2030", title: "PIPS Organisational Strategy 2025–2030",
      kind: "Strategy", year: 2025, date: "Dec 2025", iso: "2025-12-19",
      summary: "Amid growing polarization, social fragmentation and geopolitical uncertainty, the strategy reaffirms PIPS's role as a trusted, independent platform for political education, dialogue and leadership development. It focuses on youth engagement, social cohesion, interparty dialogue and evidence-based policymaking, building on an alumni network of more than 700 young professionals.",
      pdf: doc(4335, 4221), cover: NEWS + "4335/img-Screenshot-2026-02-04-140238.png" },
    { id: "open-call-conflict-sensitivity-strategy", title: "Open Call for Consultancy Services on a Conflict Sensitivity Strategy Development Process",
      kind: "Open Call", year: 2024, date: "Jun 2024", iso: "2024-06-13",
      summary: "PIPS, in collaboration with the PeaceNexus Foundation, sought consultants for an internal, participatory and conflict-sensitive strategy development process, aligning its strategic direction with Kosovo's evolving political landscape.",
      pdf: doc(4290, 4196), cover: NEWS + "4290/img-Open-Call.png" }
  ];

  /* ------------------------------------------------------------------ */
  /* Activities (newest first)                                           */
  /* ------------------------------------------------------------------ */

  const SOP_DONORS_2026 = ["Council of Europe", "Demo Finland", "Konrad-Adenauer-Stiftung"];
  const ACT = "https://pips-ks.org/en/Details/ArtMID/1444/ArticleID/";

  const activities = [
    { id: "finnish-delegation-dialogue-2026",
      title: "Dialogue and Exchange between Kosovo and Finland: Visit of the Finnish Delegation to Pristina",
      category: "Regional Event", program: "governance", date: "2 Oct 2026", iso: "2026-10-02", year: 2026, location: "Pristina",
      excerpt: "PIPS, in cooperation with Demo Finland, hosted a Finnish delegation in Pristina on 27–29 September 2026 to exchange experiences on parliamentary functioning, inter-party dialogue and political cooperation.",
      body: [
        "The Prishtina Institute for Political Studies (PIPS), in cooperation with Demo Finland, hosted a Finnish delegation in Pristina during its visit on 27–29 September 2026.",
        "The visit provided opportunities for exchanging experiences and discussing parliamentary functioning, inter-party dialogue, and strengthening a culture of political cooperation.",
        "As part of the visit, PIPS organised a dialogue between Members of the Assembly of Kosovo and the Finnish delegation."
      ],
      image: IMG + "2026-09-finnish-delegation-dialogue.jpg", gallery: [], donors: ["Demo Finland"],
      url: ACT + "4349/Dialogue-and-Exchange-between-Kosovo-and-Finland-Visit-of-the-Finnish-Delegation-to-Pristina-27-29-September" },
    { id: "joint-declaration-csos-2026",
      title: "Joint Declaration of Civil Society Organizations",
      category: "Press", program: "governance", date: "2 Oct 2026", iso: "2026-10-02", year: 2026, location: null,
      excerpt: "Political parties must reach an agreement on electing the President and ensure the functioning of institutions.",
      body: [
        "Political parties must reach an agreement on electing the President and ensure the functioning of institutions.",
        "We, the undersigned civil society organizations, believe that Kosovo should have functioning institutions with full mandates that fulfill their responsibilities towards citizens.",
        "The mandate entrusted by citizens carries a responsibility to respect the constitutional order and ensure the democratic functioning of institutions."
      ],
      image: NEWS + "4347/img-sc-2026.png", gallery: [], donors: [],
      url: ACT + "4347/Joint-Declaration-of-Civil-Society-Organizations" },
    { id: "sop-seminar-iv-political-communication-2026",
      title: "School of Politics Seminar IV: Political Communication, Media, Disinformation and the Integrity of Democratic Debate",
      category: "Seminar", program: "sop", date: "14 Sep 2026", iso: "2026-09-14", year: 2026, location: null,
      excerpt: "Across three days, Generation 24 explored the role of media in a democracy, the challenges of political communication, and how disinformation shapes citizens' understanding of political realities.",
      body: [
        "The Prishtina Institute for Political Studies (PIPS) concluded the fourth seminar of the School of Politics, dedicated to \"Political Communication, Media, Disinformation, and the Integrity of Democratic Debate.\"",
        "Across three days, participants explored the role of media in a democracy, the challenges of political communication, and the ways in which disinformation can shape how citizens understand political realities.",
        "The School of Politics is supported by the Council of Europe, Demo Finland and Konrad-Adenauer-Stiftung Kosovo."
      ],
      image: IMG + "2026-09-school-seminar-iv-political-communication.jpg", gallery: [], donors: SOP_DONORS_2026,
      url: ACT + "4348/-School-of-Politics-Seminar-IV-Political-Communication-Media-Disinformation-and-the-Integrity-of-Democratic-Debate" },
    { id: "multiparty-youth-dialogue-gjakova-2026",
      title: "Multiparty Dialogue with Young Political Representatives in Gjakova",
      category: "Roundtable", program: "governance", date: "10 Sep 2026", iso: "2026-09-10", year: 2026, location: "Gjakova",
      excerpt: "PIPS met young representatives of all parliamentary parties in Gjakova to discuss the trajectory of Albanian political thought and political organisation in Kosovo since 1918.",
      body: [
        "The Prishtina Institute for Political Studies (PIPS) held a meeting in Gjakova with young representatives of political parties.",
        "All parliamentary parties took part: Vetëvendosje Movement (LVV), Democratic Party of Kosovo (PDK), Democratic League of Kosovo (LDK) and Alliance for the Future of Kosovo (AAK).",
        "The meeting focused on the trajectory of Albanian political thought and political organisation in Kosovo, from 1918 onwards."
      ],
      image: IMG + "2026-09-multiparty-youth-dialogue-gjakova.jpg", gallery: [], donors: [],
      url: ACT + "4352/Multiparty-Dialogue-with-Young-Political-Representatives-in-Gjakova" },
    { id: "roundtable-responsible-reporting-2026",
      title: "Roundtable on the Publication 'Responsible Reporting on Dealing with the Past and Media Challenges in Kosovo'",
      category: "Roundtable", program: "governance", date: "15 Jul 2026", iso: "2026-07-15", year: 2026, location: null,
      excerpt: "PIPS presented its new policy brief on responsible media reporting and dealing with the past in Kosovo, followed by an open discussion with media professionals.",
      body: [
        "PIPS organised a discussion roundtable to present a publication on responsible media reporting and dealing with the past in Kosovo.",
        "During the roundtable, Besian Beha presented the key findings and recommendations of the Policy Brief, highlighting the importance of professional and responsible reporting when addressing issues related to the past, transitional justice, and reconciliation processes in Kosovo.",
        "Media professionals and representatives shared their professional experiences and perspectives, and the roundtable continued with an open and interactive discussion.",
        "The publication was produced as part of the project \"Building Bridges of Accountability: The Path to Reconciliation II\", implemented by PIPS with the financial support of the European Union."
      ],
      image: IMG + "2026-07-roundtable-responsible-reporting.jpg", gallery: [], donors: ["European Union"],
      url: ACT + "4343/Roundtable-and-statements-regarding-the-publication-Responsible-Reporting-on-Dealing-with-the-Past-and-Media-Challenges-in-Kosovo" },
    { id: "sop-seminar-iii-peace-diplomacy-security-2026",
      title: "Seminar III: Peace, Diplomacy and Security (Generation 24)",
      category: "Seminar", program: "sop", date: "13 Jul 2026", iso: "2026-07-13", year: 2026, location: null,
      excerpt: "The third School of Politics seminar focused on Kosovo's position in a changing world order and evolving geopolitical environment.",
      body: [
        "The Prishtina Institute for Political Studies (PIPS) organized the third seminar of the School of Politics, dedicated to \"Peace, Diplomacy and Security\", with a particular focus on Kosovo's position in a changing world order and evolving geopolitical environment.",
        "Across three days, participants discussed current developments in Kosovo's foreign policy, the country's international recognition process and Euro-Atlantic integration.",
        "The School of Politics is supported by the Council of Europe, Demo Finland and Konrad-Adenauer-Stiftung Kosovo."
      ],
      image: IMG + "2026-07-school-seminar-iii-peace-diplomacy-security.jpg", gallery: [], donors: SOP_DONORS_2026,
      url: ACT + "4342/Seminar-III-Peace-Diplomacy-and-Security-Generation-24" },
    { id: "regional-seminar-transitional-justice-2026",
      title: "Regional Seminar on Transitional Justice: From Dealing with the Past to Shaping the Future",
      category: "Regional Event", program: "sop", date: "22 Jun 2026", iso: "2026-06-22", year: 2026, location: null,
      excerpt: "Two days of regional dialogue bringing together young people from civil society, media professionals and academics from Kosovo, Serbia, Bosnia and Herzegovina and Croatia.",
      body: [
        "PIPS held the Regional Seminar on Transitional Justice \"From Dealing with the Past to Shaping the Future\", bringing together young people from civil society, media professionals and academics from Kosovo, Serbia, Bosnia and Herzegovina and Croatia for two days of regional dialogue.",
        "During the seminar, participants explored some of the most pressing issues facing the Western Balkans today, including how societies deal with competing narratives about the past.",
        "Through open dialogue and critical exchange, the seminar created space for participants to challenge assumptions. We are grateful to the experts from Kosovo and across the region who led these sessions.",
        "The activity was made possible with the assistance of the regional project \"EU Support to Confidence Building in the Western Balkans\"."
      ],
      image: IMG + "2026-06-regional-seminar-transitional-justice.jpg", gallery: [], donors: ["European Union", "UNDP"],
      url: ACT + "4340/Seminari-Rajonal-p235r-Drejt235si-TranzicionaleRegional-Seminar-on-Transitional-JusticeRegionalni-seminar-o-tranzicionoj-pravdi" },
    { id: "sop-seminar-ii-public-policy-2026",
      title: "School of Politics Seminar II: Public Policies, Rule of Law, and Sustainable Development",
      category: "Seminar", program: "sop", date: "2 Jun 2026", iso: "2026-06-02", year: 2026, location: "Brezovica",
      excerpt: "Held on 29–31 May in Brezovica, the second seminar examined the challenges of designing and implementing public policies in Kosovo.",
      body: [
        "PIPS held the 2nd Seminar of the School of Politics on 29–31 May in Brezovica, focusing on Public Policies, Rule of Law, and Sustainable Development.",
        "Over the course of three days, participants engaged in discussions, analysis, and practical exercises on the challenges of designing and implementing public policies in Kosovo.",
        "The sessions addressed state capacity, institutional accountability, sustainable development, energy policies and European integration.",
        "The School of Politics is supported by the Council of Europe, Demo Finland and Konrad-Adenauer-Stiftung Kosovo."
      ],
      image: IMG + "2026-06-school-seminar-ii-public-policy-brezovica.jpg", gallery: [], donors: SOP_DONORS_2026,
      url: ACT + "4339/School-of-Politics-Seminar-II-Public-Policies-Rule-of-Law-and-Sustainable-Development" },
    { id: "sop-seminar-i-democracy-statehood-2026",
      title: "First Seminar of the School of Politics: Kosovo, Democracy and Statehood in a Changing Geopolitical Order",
      category: "Seminar", program: "sop", date: "21 Apr 2026", iso: "2026-04-21", year: 2026, location: null,
      excerpt: "Summary of the three-day opening module of Generation 24, held on 17–19 April 2026.",
      body: [
        "The 24th generation of the School of Politics opened its programme with the first of five national modules: \"Kosovo, Democracy and Statehood in a Changing Geopolitical Order\", held on 17–19 April 2026.",
        "Each module is a three-day seminar combining lectures and policy discussions with experts, institutional representatives, diplomats and journalists.",
        "The School of Politics is supported by the Council of Europe, Demo Finland and Konrad-Adenauer-Stiftung Kosovo."
      ],
      image: IMG + "2026-04-school-seminar-i-democracy-statehood.jpg", gallery: [], donors: SOP_DONORS_2026,
      url: ACT + "4338/First-Seminar-of-the-School-of-Politics-Kosovo-Democracy-and-Statehood-in-a-Changing-Geopolitical-Order-Summary-of-Three-Days" },
    { id: "meeting-24th-generation-2026",
      title: "Meeting with the 24th Generation of the School of Politics",
      category: "Seminar", program: "sop", date: "7 Apr 2026", iso: "2026-04-07", year: 2026, location: null,
      excerpt: "The first meeting of Generation 24 let participants get to know each other and introduced the 2026 programme.",
      body: [
        "Today, we held the first meeting with the participants of the 24th Generation of the School of Politics, which served as an opportunity for the participants to get to know each other and to create the foundations of cooperation throughout the program.",
        "During this meeting, we presented in detail the School of Politics program for 2026, including the topics, structure and activities that will take place during the year.",
        "The full program and the participants' brochure are available in the publication \"School of Politics 2026 (Generation 24)\"."
      ],
      image: IMG + "2026-04-meeting-24th-generation.jpg", gallery: [], donors: SOP_DONORS_2026,
      url: ACT + "4337/Meeting-with-the-24th-Generation-of-the-School-of-Politics-Sastanak-sa-24-generacijom-%c5%a0kole-politi%c4%8dkih-nauka" },
    { id: "call-for-applications-24th-generation",
      title: "The Prishtina School of Politics Opens Applications for its 24th Generation",
      category: "Press", program: "sop", date: "16 Dec 2025", iso: "2025-12-16", year: 2025, location: null,
      excerpt: "Become part of a transformative experience through one of the first non-formal political education programmes in Kosovo.",
      body: [
        "Become part of a transformative experience through one of the first non-formal political education programs in Kosovo!",
        "The School of Politics, founded to empower leaders in the political, economic, social and cultural spheres, has opened its call for applications for its 24th generation.",
        "Built on the pillars of democracy, the programme runs from March to November and includes seminars, discussions and lectures that develop critical thinking and democratic values."
      ],
      image: NEWS + "4333/img-BANERI-PER-WEB-(1).png", gallery: [], donors: [],
      url: ACT + "4333/POLITI%c4%8cKA-%c5%a0KOLA-U-PRI%c5%a0TINI-RASPISALA-JE-KONKURS-ZA-UPIS-KANDIDATA-ZA-DVADESET-%c4%8cETVRTU-24-GENERACIJU" },
    { id: "policy-pitch-night-2025",
      title: "Policy Pitch Night 2025",
      category: "Conference", program: "sop", date: "12 Dec 2025", iso: "2025-12-12", year: 2025, location: null,
      excerpt: "Participants of the School of Politics 2025 presented the policy briefs they developed over the past months.",
      body: [
        "Prishtina Institute for Political Studies (PIPS) hosted the Policy Pitch Night, where participants of the School of Politics 2025 presented the Policy Briefs they have been developing over the past months.",
        "Through rigorous analysis and collaborative work, the groups addressed some of Kosovo's most pressing policy challenges, offering fresh perspectives and actionable recommendations.",
        "The three briefs covered the EU Growth Plan as a catalyst for reform, the rise of political apathy among youth, and hate speech and disinformation targeting women in Kosovo."
      ],
      image: IMG + "2025-12-policy-pitch-night.jpg", gallery: [], donors: [],
      url: ACT + "4332/Policy-Pitch-Night-2025" },
    { id: "world-forum-for-democracy-2025",
      title: "World Forum for Democracy 2025: School of Politics (Generation 23)",
      category: "Conference", program: "sop", date: "12 Nov 2025", iso: "2025-11-12", year: 2025, location: "Strasbourg",
      excerpt: "Generation 23 took part in the World Forum for Democracy 2025 in Strasbourg, held under the theme \"Democracy at Risk: How Can We Revive It?\"",
      body: [
        "The participants of the School of Politics, Generation 23, stayed in Strasbourg from November 4 to 8, where they took part in the World Forum for Democracy 2025, held this year under the theme \"Democracy at Risk: How Can We Revive It?\".",
        "It was a trip filled with valuable experiences, inspiring discussions, and plenty of positive energy from the Generation 23 group.",
        "The World Forum for Democracy is one of the most important activities of the School of Politics, bringing together Schools of Political Studies from all countries in Strasbourg every year."
      ],
      image: IMG + "2025-11-world-forum-democracy-strasbourg-gen23.jpg", gallery: [], donors: ["Council of Europe"],
      url: ACT + "4328/World-Forum-for-Democracy-2025-School-of-Politics-Generation-23" },
    { id: "sop-seminar-v-transitional-justice-2025",
      title: "The 5th Seminar of the School of Politics: Transitional Justice and Peacebuilding",
      category: "Seminar", program: "sop", date: "20 Oct 2025", iso: "2025-10-20", year: 2025, location: null,
      excerpt: "Over three days, participants explored the foundations, mechanisms and regional experiences of transitional justice.",
      body: [
        "The Prishtina Institute for Political Studies (PIPS) successfully concluded this year's Transitional Justice and Peacebuilding Seminar, held as part of the School of Politics Program.",
        "Over three days, participants explored the theoretical foundations, practical mechanisms, and regional experiences of transitional justice.",
        "They reflected on the importance of addressing the past to build sustainable peace in Kosovo and the Western Balkans."
      ],
      image: IMG + "2025-10-school-seminar-v-transitional-justice.jpg", gallery: [], donors: [],
      url: ACT + "4327/The-5th-Seminar-of-the-School-of-Politics-Transitional-Justice-and-Peacebuilding" },
    { id: "annual-review-foreign-policy-launch-2025",
      title: "Presentation of the Annual Review of Kosovo's Foreign Policy (2024–25)",
      category: "Roundtable", program: "foreign-policy", date: "1 Oct 2025", iso: "2025-10-01", year: 2025, location: null,
      excerpt: "PIPS launched its Annual Review of Kosovo's foreign policy, highlighting strained relations with key partners and stagnation in EU and NATO integration.",
      body: [
        "Today, the Prishtina Institute for Political Studies (PIPS) launched its Annual Review of Kosovo's foreign policy.",
        "The report highlights a period marked by strained relations with key partners, limited progress on multilateral engagement, and stagnation in the EU and NATO integration tracks.",
        "Despite the achievement of visa liberalization, Kosovo's diplomacy has faced major setbacks. The debate highlighted Kosovo's growing diplomatic passivity."
      ],
      image: NEWS + "4326/img-557635480_1222835206557686_4526850996401455646_n.jpg", gallery: [], donors: [],
      url: ACT + "4326/Presentation-of-the-Annual-Review-of-Kosovos-Foreign-Policy-2024-25" },
    { id: "youth-forums-joint-declaration-2025",
      title: "Youth Forums of Political Parties Sign a Joint Declaration",
      category: "Press", program: "governance", date: "22 Sep 2025", iso: "2025-09-22", year: 2025, location: null,
      excerpt: "Heads of the youth forums of Kosovo's political parties pledged a political culture of integrity, free of hate speech and disinformation during election campaigns.",
      body: [
        "On 22 September, the Prishtina Institute for Political Studies (PIPS) brought together the heads of the youth forums of political parties in Kosovo, who signed a Joint Declaration.",
        "They committed to a political culture of integrity, without hate speech and without disinformation during election campaigns.",
        "The declaration is a moral and political pledge that sends the message that politics can be done with respect, dignity and transparency."
      ],
      image: NEWS + "4322/img-DSC05754.JPG", gallery: [], donors: [],
      url: ACT + "4322/N235nshkrimi-i-Deklarat235s-s235-p235rbashk235t-nga-Forumet-Rinore-t235-Partive-Politike" },
    { id: "graduation-ceremony-gen22-2024",
      title: "Graduation Ceremony of the 22nd Generation of the School of Politics",
      category: "Conference", program: "sop", date: "18 Dec 2024", iso: "2024-12-18", year: 2024, location: null,
      excerpt: "In the presence of partners, alumni and friends, PIPS marked the graduation of the 22nd generation, closing another successful cycle of the School of Politics.",
      body: [
        "Last night, in the presence of partners, alumni and friends, the Prishtina Institute for Political Studies (PIPS) marked the graduation of the 22nd generation, closing another successful cycle of the School of Politics programme.",
        "The 2024 programme covered statebuilding in times of polycrisis, transitional justice, foreign policy and national security, sustainable development, and political communication and disinformation.",
        "All modules of the 22nd generation were made possible by the support of our long-standing partners: the Council of Europe, Konrad Adenauer Stiftung and UNDP."
      ],
      image: IMG + "2024-12-graduation-ceremony-gen22.jpg", gallery: [], donors: ["Council of Europe", "Konrad-Adenauer-Stiftung", "UNDP"],
      url: ACT + "4307" }
  ].sort((a, b) => b.iso.localeCompare(a.iso));

  /* ------------------------------------------------------------------ */
  /* People                                                              */
  /* ------------------------------------------------------------------ */

  const staff = [
    { name: "Leonora Kryeziu", role: "Executive Director", photo: THUMB + "34/300350c390EDNthumbimg-IMG_4147.JPG", email: null,
      linkedin: "https://al.linkedin.com/in/leonora-kryeziu-8408829", bio: null },
    { name: "Jon Krasniqi", role: "Project Manager/Researcher", photo: THUMB + "4213/300350c390EDNthumbimg-IMG_41822.JPG", email: null, linkedin: null, bio: null },
    { name: "Diella Muqolli", role: "Project Coordinator", photo: THUMB + "4214/300350c390EDNthumbimg-Diellushja.JPG", email: null, linkedin: null, bio: null }
  ];

  const board = [
    { name: "Lulzim Syla", role: "Chairman of the Board", photo: THUMB + "38/300350c391EDNthumbimg-Lulzim.jpg" },
    { name: "Pëllumb Kelmendi", role: "Board member", photo: THUMB + "39/300350c391EDNthumbimg-Pellumb.jpg" },
    { name: "Adri Nurellari", role: "Board member", photo: THUMB + "41/300350c391EDNthumbimg-nurellarii.jpg" },
    { name: "Ramadan Ilazi", role: "Board member", photo: THUMB + "42/300350c391EDNthumbimg-Ramadan.png" }
  ];

  // Gëzim Visoka: Albanian site lists him as board member, English site as associate.
  const associates = [
    { name: "Gëzim Visoka", role: "Associate", photo: THUMB + "43/300350c391EDNthumbimg-Visoka.jpg" },
    { name: "Gjylieta Mushkolaj", role: "Associate", photo: THUMB + "44/300350c391EDNthumbimg-Mushkolaj.jpg" },
    { name: "Neritan Sejamini", role: "Associate", photo: THUMB + "45/300350c391EDNthumbimg-sejamini.jpg" },
    { name: "Ermal Hasimja", role: "Associate", photo: THUMB + "46/300350c391EDNthumbimg-hasmijaa.png" },
    { name: "Artan Mustafa", role: "Associate", photo: THUMB + "47/300350c391EDNthumbimg-mustafa.png" },
    { name: "Artan Çollaku", role: "Associate", photo: THUMB + "48/300350c391EDNthumbimg-Web-pic.jpg" },
    { name: "Dastid Pallaska", role: "Associate", photo: THUMB + "51/300350c391EDNthumbimg-pallaska.jpg" },
    { name: "Adem Beha", role: "Associate", photo: THUMB + "52/300350c391EDNthumbimg-Adem_Beha.jpg" },
    { name: "Anton Vukpalaj", role: "Associate", photo: THUMB + "53/300350c391EDNthumbimg-auto_Anton-Vukpalaj15509518721.jpg" },
    { name: "Avni Sfishta", role: "Associate", photo: THUMB + "54/300350c391EDNthumbimg-Avni.png" },
    { name: "Butrint Berisha", role: "Associate", photo: THUMB + "4211/300350c391EDNthumbimg-Berisha.jpeg" }
  ];

  /* ------------------------------------------------------------------ */
  /* Donors and partners                                                 */
  /* ------------------------------------------------------------------ */

  const NL = "https://www.netherlandsandyou.nl/your-country-and-the-netherlands/kosovo/about-us/embassy-pristina";
  const donors = [
    // current = listed under "Actual donors" on the home page, plus funders credited on 2026 activities
    { name: "Embassy of the Kingdom of the Netherlands – MATRA programme", short: "MATRA", url: NL, logo: PARTNER + "matra-netherlands.jpg", current: true },
    { name: "Embassy of the Kingdom of the Netherlands", short: "Netherlands", url: NL, logo: PARTNER + "netherlands-embassy.png", current: true },
    { name: "GIZ Open Regional Fund for South-East Europe – Energy Efficiency", short: "GIZ ORF-EE", url: "https://www.giz.de/en/worldwide/31746.html", logo: PARTNER + "giz.png", current: true },
    { name: "Council of Europe – Schools of Political Studies", short: "CoE Schools", url: "https://www.coe.int/en/web/portal/home", logo: PARTNER + "council-of-europe-sps.png", current: true },
    { name: "Kosovo Foundation for Open Society", short: "KFOS", url: "https://kfos.org/", logo: PARTNER + "kfos.jpg", current: true },
    { name: "Konrad-Adenauer-Stiftung Kosovo", short: "KAS Kosovo", url: "https://www.kas.de/en/web/kosovo", logo: PARTNER + "konrad-adenauer-stiftung.png", current: true },
    { name: "Demo Finland", short: "Demo Finland", url: "https://demofinland.org/en/", logo: PARTNER + "demo-finland.png", current: true },
    { name: "European Union", short: "European Union", url: "https://www.eeas.europa.eu/delegations/kosovo_en", logo: null, current: true },
    { name: "PeaceNexus Foundation", short: "PeaceNexus", url: "https://peacenexus.org/", logo: PARTNER + "peacenexus.png", current: false },
    { name: "UNDP", short: "UNDP", url: "https://www.undp.org/kosovo", logo: null, current: false },
    { name: "Open Society Foundations – Western Balkans", short: "OSF W. Balkans", url: "https://www.opensocietyfoundations.org/", logo: null, current: false },
    { name: "Swiss Confederation", short: "Switzerland", url: "https://www.eda.admin.ch/kosovo", logo: null, current: false },
    { name: "Kosovar Civil Society Foundation (KCSF)", short: "KCSF", url: "https://www.kcsfoundation.org/", logo: null, current: false },
    { name: "Ministry for Foreign Affairs of Finland", short: "Finland MFA", url: "https://um.fi/frontpage", logo: null, current: false }
  ];

  /* ------------------------------------------------------------------ */
  /* Programs, about, school, testimonials, contact                      */
  /* ------------------------------------------------------------------ */

  const programs = [
    { key: "sop", name: "School of Politics", since: 2003,
      summary: "One of the first non-formal political education programmes in Kosovo and the oldest still active, implemented by PIPS under the umbrella of the Council of Europe. Each year up to 30 participants from political parties, public administration, civil society, media, minority groups, business and academia take part in five national modules and the World Forum for Democracy in Strasbourg." },
    { key: "foreign-policy", name: "Foreign Policy Analysis Program", since: 2014,
      summary: "Established in 2014 to analyse and support Kosovo's Euro-Atlantic integration, producing studies on regional, European and global developments and their effects on Kosovo's international position. It aims to increase transparency in Kosovo's foreign policy, inform decision-makers and strengthen Kosovar diplomacy, and is the first foreign policy research programme in Kosovo." },
    { key: "energy", name: "Energy and Environment", since: 2012,
      summary: "Since 2012 PIPS has been part of the Regional Public Dialogue Initiative, supported by the GIZ Open Regional Fund for South-East Europe – Energy Efficiency, raising public debate on energy efficiency and climate protection. Its work with Kosovo Assembly members helped establish the Green Group of Deputies in April 2019, and PIPS now monitors implementation of Kosovo's Energy Strategy 2022–2031." },
    { key: "eu", name: "European Integration", since: null,
      summary: "PIPS sees EU integration of Kosovo and the Western Balkans as a precondition for better lives and better-functioning institutions, and supports it through monitoring, recommendations and capacity-building. After promoting the Stabilization and Association Agreement, PIPS now oversees implementation of the European Reform Agenda, working with the EU Office in Pristina and the Ministry of European Integration." },
    { key: "governance", name: "Quality Governance", since: 2020,
      summary: "Designs and implements projects that monitor policy-making, decision-making and implementation by Kosovo institutions at national and local level. Since 2020, with the support of the Embassy of the Kingdom of the Netherlands and in partnership with Lëvizja FOL, PIPS has overseen implementation of the Government Program, with emphasis on public administration, European Agenda priorities and rule of law." }
  ];

  /* Policy Areas: thematic categories, not programmes. Activities and research are tagged with them by the
     rules below (programme, research topic, words in the title), so areas can be added, merged or renamed
     here without touching the pages. In the CMS this becomes a taxonomy editors assign directly. */
  const policyAreas = [
    { key: "multi-party-dialogue", name: "Multi-Party Dialogue & Political Cooperation", icon: "handshake",
      short: "Dialogue and cooperation between political parties, beyond party lines.",
      programs: [], topics: [], match: /multi-?party|inter-?party|cross-party|demo finland|finnish delegation|political dialogue/i,
      partner: "Demo Finland",
      hero: ["2026-09-multiparty-youth-dialogue-gjakova.jpg", "2026-09-finnish-delegation-dialogue.jpg"],
      page: {
        title: "Multi-Party Dialogue Platform",
        tagline: "Building dialogue and cooperation across political divides",
        activitiesIntro: "Explore the latest activities and developments related to multi-party dialogue and political cooperation.",
        intro: [
          "The Multi-Party Dialogue Platform, facilitated by the Prishtina Institute for Political Studies (PIPS), with the support of Demo Finland, brings together representatives of political parties in Kosovo from all levels to create opportunities for dialogue, exchange and cooperation beyond party lines.",
          "The platform provides a space where participants can share perspectives, discuss common political and societal challenges, exchange experiences and explore opportunities for joint initiatives. Through regular meetings, thematic discussions and collaborative activities, it seeks to strengthen relationships among political representatives and encourage a more constructive and cooperative political culture."
        ],
        sections: [
          { h: "A sustained commitment to political dialogue", p: [
            "Cross-party dialogue has long been part of PIPS's institutional work and approach. Through discussions, roundtables, exchanges and dialogue initiatives, PIPS has sought to create opportunities for political representatives to engage with one another, discuss issues of common interest and build channels of communication across party lines."
          ] },
          { h: "Partnership with Demo Finland", since: "Since January 2025", p: [
            "Since January 2025, PIPS has been cooperating with Demo Finland to strengthen multi-party dialogue and political cooperation in Kosovo.",
            "Through this cooperation, PIPS and Demo Finland support opportunities for political representatives to engage in dialogue, exchange experiences and develop stronger channels of cooperation across party lines.",
            "The partnership has contributed to the development and strengthening of the Multi-Party Dialogue Platform, related to political participation, democratic culture and cooperation among political parties.",
            "Drawing on experiences of multi-party cooperation, including those from Finland, this partnership also seeks to encourage constructive political engagement and contribute to a more inclusive and cooperative democratic environment in Kosovo."
          ] }
        ]
      } },
    { key: "eu-foreign-policy", name: "EU Integration & Foreign Policy", icon: "globe",
      short: "Kosovo's path to the EU and its place in Europe and the world.",
      programs: ["foreign-policy", "eu"], topics: ["Foreign Policy", "EU Integration"], match: /\bEU\b|european (integration|union|reform)|foreign polic/i },
    { key: "governance-cohesion", name: "Democratic Governance & Social Cohesion", icon: "landmark",
      short: "Accountable institutions, the rule of law and a society that holds together.",
      programs: ["governance"], topics: ["Governance", "Digital Governance", "Gender & Disinformation", "Transitional Justice", "Rule of Law"], match: /governance|social cohesion|transitional justice|rule of law/i },
    { key: "regional-cooperation", name: "Regional Cooperation", icon: "pin",
      short: "Working with neighbours across the Western Balkans and beyond.",
      programs: ["energy"], topics: ["Energy"], match: /regional|western balkans/i }
  ];
  const areasFor = (item, topics) => policyAreas.filter(a =>
    a.programs.includes(item.program) || (topics || []).some(t => a.topics.includes(t)) || a.match.test(`${item.title} ${item.excerpt || ""}`)).map(a => a.key);

  const about = {
    intro: "The Prishtina Institute for Political Studies (PIPS) is an independent non-governmental organization established in 2003, under the auspices of the Council of Europe. PIPS focuses on building political and institutional leadership capacities of young professionals from diverse backgrounds and on fostering interparty political dialogue. For more than 20 years, through its School of Politics (SPS) and research projects, PIPS has cemented its role as a key institution in political education. It is widely recognised as an essential platform for fostering democracy and offering valuable networking opportunities to young leaders. Its impact is evident in its alumni who hold influential positions across government, media, and civil society and who credit PIPS for having provided them with the knowledge and skills needed to practice inclusive and pragmatic leadership.",
    missionStatement: "Enable progressive leadership and dialogue across divides by providing high quality political education and platforms for inclusive policy debate and collaborative action.",
    vision: "Kosovo is an open, democratic and peaceful society, in which people enjoy equal rights and opportunities and embrace differences.",
    mission: "The Prishtina Institute for Political Studies (PIPS) is a Kosovar non-profit and nonpartisan organization with the mission to contribute to the quality of the political process in Kosovo through informal education, policy research and advocacy. PIPS works to promote democratic practices and decision-making, support Kosovo's integration into the Euro-Atlantic framework, advance energy efficiency policies, build networks among young leaders and strengthen political dialogue. It pursues these goals by providing a platform for public debate, capacity building, policy monitoring and research.",
    history: "PIPS is a non-governmental organization based in Prishtina, established in 2003. Its flagship School of Politics has run since 2003 under the umbrella of the Council of Europe, and over more than two decades PIPS has built an alumni network of more than 800 alumni. Its Organisational Strategy 2025–2030 focuses on youth engagement, social cohesion, interparty dialogue and evidence-based policymaking.",
    objectives: [
      "Enhance leadership capacities of young leaders within political parties, civil society, media and business",
      "Promote good governance and democratic decision-making practices",
      "Monitor the work of Kosovo institutions in implementing obligations deriving from the European agenda",
      "Improve policies on energy and environmental protection",
      "Support Kosovo's full integration into the Euro-Atlantic framework",
      "Advocate for the structural reform of Kosovo's public administration",
      "Strengthen political dialogue between socio-political actors in Kosovo and the region",
      "Promote regional cooperation"
    ]
  };

  const sop = {
    description: [
      "The School of Politics is one of the first non-formal political education programmes in Kosovo and the oldest one still active. Since 2003 it has been implemented by the Prishtina Institute for Political Studies with the support and under the umbrella of the Council of Europe.",
      "The School was established to empower political, economic, social and cultural leaders and to support Kosovo's transition towards a modern society and a democratic political culture, by offering a space for dialogue and exchange between current and future leaders. Participants come from political parties, public administration, civil society, media, minority groups, business and academia. Modules cover the democratic order, participation, representation and inclusiveness, good governance, human rights, security, foreign policy and international relations, development policies such as energy and the green agenda, political parties and the role of the media.",
      "Each academic year the School accepts up to 30 participants, selected on their professional skills while taking into account political, social, ethnic, gender and geographical balance. Many former participants hold key positions in Kosovo's political and social life. Lecturers are local and international experts, academics, institutional representatives, diplomats and journalists."
    ],
    since: 2003,
    perGeneration: 30,
    stats: { alumni: "800+", generations: 24 },
    network: "The Prishtina School of Politics is part of the Council of Europe's Schools of Political Studies Network, created in 2005 to exchange information, expertise and practice between the Schools, which today operate across Central, Eastern and South-Eastern Europe and the South Caucasus. It is also a member of the Association of Schools of Political Studies, founded in 2008 by the Schools' directors.",
    wfd: "The World Forum for Democracy (formerly the Summer University for Democracy) is one of the most important activities of the School of Politics, bringing together Schools of Political Studies from all countries in Strasbourg every year. Themes change each edition and have included power, social cohesion and inclusion, political elites, the new Europe, the Arab Spring, and media, gender representation and information. Over the years, more than 250 participants from the Prishtina School have attended.",
    motivationQuestions: [
      "What motivates you to take part in the School of Politics, and how does the programme fit your personal or professional aspirations?",
      "What is your vision for Kosovo over the next 10 years? How do you see yourself contributing to this vision through your current work and your participation in this programme?",
      "The School of Politics values inclusion and diversity. What do these values mean to you, and how would you promote them in your work or community?"
    ],
    apply: { status: "Applications for Generation 25 open soon" }
  };

  const testimonials = [
    { name: "Hana Ilazi",
      quote: "School for Political Studies offers an overview of topics of interest at the present time and insights on socio-political realities. School of Politics has created space for much more than mainly gaining knowledge and having open discussions, it has allowed us unhindered space to express discontent, critiques, and apprehending different forms of imposed thinking.",
      bio: "Hana Ilazi has been part of various initiatives promoting and advocating for human rights, democratization, dialogue and mediation. She is part of the Peer Educators Network/Innovations Lab Kosovo team, empowering youth to be change agents in their communities." },
    { name: "Mirlind Behluli",
      quote: "School of Politics is an experience similar to an academic one. Besides our theoretical and ideological discussions and clashes over ideas, we have built a space for debating without holding grudges. The School has served as a platform where youth representatives of political parties have debated about their own political beliefs, not retaining the rhetorical discourse of their parties' leaders.",
      bio: "Mirlind Behluli works as a Researcher at EdGuard Institute. He is a PhD candidate in International Relations at Istanbul Medeniyet University." }
  ];

  const contact = {
    address: "Str. Rexhep Luci 15/5, 10000 Pristina, Kosovo",
    phone: "+383 (0)38 224 577",
    emails: ["info@pips-ks.org", "shkolla.politike@gmail.com"],
    facebook: "https://www.facebook.com/pips2004/",
    linkedin: "https://www.linkedin.com/company/pips2004/",
    instagram: "https://www.instagram.com/shkollapolitike/",
    twitter: "https://twitter.com/ShkollaPolitike"
  };

  activities.forEach(a => { a.areas = areasFor(a); });
  research.forEach(r => { r.areas = areasFor(r, r.topics || [r.topic]); });
  return { generations, research, publications, activities, staff, board, associates, donors, programs, policyAreas, about, sop, testimonials, contact };
})();

/* Local copies of pips-ks.org images (the live server blocks cross-origin embedding). */
(function(){var M={"https://pips-ks.org/Portals/0/EasyDNNnews/4341/img-cover-eng.png":"assets/img/remote/portals-0-easydnnnews-4341-img-cover-eng.png","https://pips-ks.org/Portals/0/EasyDNNnews/4334/img-Beige-Aesthetic-Photo-Collage-Moodboard-Instagram-Post-(1200-x-1700-px).png":"assets/img/remote/nnnews-4334-img-beige-aesthetic-photo-collage-moodboard-instagram-post-1200-x-1700-px-.png","https://pips-ks.org/Portals/0/EasyDNNnews/4323/img-vjetari-2025-sc-kopertina.JPG":"assets/img/remote/portals-0-easydnnnews-4323-img-vjetari-2025-sc-kopertina.jpg","https://pips-ks.org/Portals/0/EasyDNNnews/4315/img-Coveri-i-Raportit-(002)2.jpg":"assets/img/remote/portals-0-easydnnnews-4315-img-coveri-i-raportit-002-2.jpg","https://pips-ks.org/Portals/0/EasyDNNnews/4312/img-RAPORTI-III-MONITORUES-PIC.JPG":"assets/img/remote/portals-0-easydnnnews-4312-img-raporti-iii-monitorues-pic.jpg","https://pips-ks.org/Portals/0/EasyDNNnews/4311/img-foto-1-2.JPG":"assets/img/remote/portals-0-easydnnnews-4311-img-foto-1-2.jpg","https://pips-ks.org/Portals/0/EasyDNNnews/4310/img-dialogu-i-prishtines-sc2.JPG":"assets/img/remote/portals-0-easydnnnews-4310-img-dialogu-i-prishtines-sc2.jpg","https://pips-ks.org/Portals/0/EasyDNNnews/4297/img-PIPS_PUBLI_TUMBNAIL.png":"assets/img/remote/portals-0-easydnnnews-4297-img-pips-publi-tumbnail.png","https://pips-ks.org/Portals/0/EasyDNNnews/4296/img-PIPS_RAPORTI-MONITORUES_2024-PIC1.JPG":"assets/img/remote/portals-0-easydnnnews-4296-img-pips-raporti-monitorues-2024-pic1.jpg","https://pips-ks.org/Portals/0/EasyDNNnews/4292/img-Annual-Review-of-Kosovo's-Foreign-Policy-2023-pic1.JPG":"assets/img/remote/portals-0-easydnnnews-4292-img-annual-review-of-kosovo-s-foreign-policy-2023-pic1.jpg","https://pips-ks.org/Portals/0/EasyDNNnews/4289/img-rishikimi-pic-1.JPG":"assets/img/remote/portals-0-easydnnnews-4289-img-rishikimi-pic-1.jpg","https://pips-ks.org/Portals/0/EasyDNNnews/4286/img-raporti-capture-pic.JPG":"assets/img/remote/portals-0-easydnnnews-4286-img-raporti-capture-pic.jpg","https://pips-ks.org/Portals/0/EasyDNNnews/4345/img-Blue-and-Pink-Creative-Website-Development-Poster.png":"assets/img/remote/portals-0-easydnnnews-4345-img-blue-and-pink-creative-website-development-poster.png","https://pips-ks.org/Portals/0/EasyDNNnews/4336/img-cover-shkolla1.JPG":"assets/img/remote/portals-0-easydnnnews-4336-img-cover-shkolla1.jpg","https://pips-ks.org/Portals/0/EasyDNNnews/4335/img-Screenshot-2026-02-04-140238.png":"assets/img/remote/portals-0-easydnnnews-4335-img-screenshot-2026-02-04-140238.png","https://pips-ks.org/Portals/0/EasyDNNnews/4290/img-Open-Call.png":"assets/img/remote/portals-0-easydnnnews-4290-img-open-call.png","https://pips-ks.org/Portals/0/EasyDNNnews/4347/img-sc-2026.png":"assets/img/remote/portals-0-easydnnnews-4347-img-sc-2026.png","https://pips-ks.org/Portals/0/EasyDNNnews/4333/img-BANERI-PER-WEB-(1).png":"assets/img/remote/portals-0-easydnnnews-4333-img-baneri-per-web-1-.png","https://pips-ks.org/Portals/0/EasyDNNnews/4326/img-557635480_1222835206557686_4526850996401455646_n.jpg":"assets/img/remote/portals-0-easydnnnews-4326-img-557635480-1222835206557686-4526850996401455646-n.jpg","https://pips-ks.org/Portals/0/EasyDNNnews/4322/img-DSC05754.JPG":"assets/img/remote/portals-0-easydnnnews-4322-img-dsc05754.jpg","https://pips-ks.org/Portals/0/EasyDNNNews/34/300350c390EDNthumbimg-IMG_4147.JPG":"assets/img/remote/portals-0-easydnnnews-34-300350c390ednthumbimg-img-4147.jpg","https://pips-ks.org/Portals/0/EasyDNNNews/4213/300350c390EDNthumbimg-IMG_41822.JPG":"assets/img/remote/portals-0-easydnnnews-4213-300350c390ednthumbimg-img-41822.jpg","https://pips-ks.org/Portals/0/EasyDNNNews/4214/300350c390EDNthumbimg-Diellushja.JPG":"assets/img/remote/portals-0-easydnnnews-4214-300350c390ednthumbimg-diellushja.jpg","https://pips-ks.org/Portals/0/EasyDNNNews/38/300350c391EDNthumbimg-Lulzim.jpg":"assets/img/remote/portals-0-easydnnnews-38-300350c391ednthumbimg-lulzim.jpg","https://pips-ks.org/Portals/0/EasyDNNNews/39/300350c391EDNthumbimg-Pellumb.jpg":"assets/img/remote/portals-0-easydnnnews-39-300350c391ednthumbimg-pellumb.jpg","https://pips-ks.org/Portals/0/EasyDNNNews/41/300350c391EDNthumbimg-nurellarii.jpg":"assets/img/remote/portals-0-easydnnnews-41-300350c391ednthumbimg-nurellarii.jpg","https://pips-ks.org/Portals/0/EasyDNNNews/42/300350c391EDNthumbimg-Ramadan.png":"assets/img/remote/portals-0-easydnnnews-42-300350c391ednthumbimg-ramadan.png","https://pips-ks.org/Portals/0/EasyDNNNews/43/300350c391EDNthumbimg-Visoka.jpg":"assets/img/remote/portals-0-easydnnnews-43-300350c391ednthumbimg-visoka.jpg","https://pips-ks.org/Portals/0/EasyDNNNews/44/300350c391EDNthumbimg-Mushkolaj.jpg":"assets/img/remote/portals-0-easydnnnews-44-300350c391ednthumbimg-mushkolaj.jpg","https://pips-ks.org/Portals/0/EasyDNNNews/45/300350c391EDNthumbimg-sejamini.jpg":"assets/img/remote/portals-0-easydnnnews-45-300350c391ednthumbimg-sejamini.jpg","https://pips-ks.org/Portals/0/EasyDNNNews/46/300350c391EDNthumbimg-hasmijaa.png":"assets/img/remote/portals-0-easydnnnews-46-300350c391ednthumbimg-hasmijaa.png","https://pips-ks.org/Portals/0/EasyDNNNews/47/300350c391EDNthumbimg-mustafa.png":"assets/img/remote/portals-0-easydnnnews-47-300350c391ednthumbimg-mustafa.png","https://pips-ks.org/Portals/0/EasyDNNNews/48/300350c391EDNthumbimg-Web-pic.jpg":"assets/img/remote/portals-0-easydnnnews-48-300350c391ednthumbimg-web-pic.jpg","https://pips-ks.org/Portals/0/EasyDNNNews/51/300350c391EDNthumbimg-pallaska.jpg":"assets/img/remote/portals-0-easydnnnews-51-300350c391ednthumbimg-pallaska.jpg","https://pips-ks.org/Portals/0/EasyDNNNews/52/300350c391EDNthumbimg-Adem_Beha.jpg":"assets/img/remote/portals-0-easydnnnews-52-300350c391ednthumbimg-adem-beha.jpg","https://pips-ks.org/Portals/0/EasyDNNNews/53/300350c391EDNthumbimg-auto_Anton-Vukpalaj15509518721.jpg":"assets/img/remote/portals-0-easydnnnews-53-300350c391ednthumbimg-auto-anton-vukpalaj15509518721.jpg","https://pips-ks.org/Portals/0/EasyDNNNews/54/300350c391EDNthumbimg-Avni.png":"assets/img/remote/portals-0-easydnnnews-54-300350c391ednthumbimg-avni.png","https://pips-ks.org/Portals/0/EasyDNNNews/4211/300350c391EDNthumbimg-Berisha.jpeg":"assets/img/remote/portals-0-easydnnnews-4211-300350c391ednthumbimg-berisha.jpeg"};(function w(o){if(Array.isArray(o)){for(var i=0;i<o.length;i++){if(typeof o[i]==="string"&&M[o[i]])o[i]=M[o[i]];else w(o[i]);}}else if(o&&typeof o==="object"){for(var k in o){if(typeof o[k]==="string"&&M[o[k]])o[k]=M[o[k]];else w(o[k]);}}})(window.PIPS_DATA);})();
