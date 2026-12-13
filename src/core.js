/* ===== AI-WARS CORE: Daten, Figuren-Rig, Hintergründe ===== */
const W = 960, H = 540, ZMIN = 300, ZMAX = 520, INK = '#17151f';
const PCOL = ['#2f7bff', '#ff4655', '#22c06b', '#ffb300'];

const HEROES = [
  { id: 'backend', name: 'Bruno', job: 'Senior Backend Engineer', role: 'Tank', hp: 580, mp: 300, spd: 2.9, pow: 1.25, mpReg: 0.42,
    skin: '#e3ad80', hairCol: '#3b2a1c', hair: 'short', shirt: '#2f6b3f', pants: '#2b2f3a', shoe: '#1b1b1b', body: 'hoodie', logo: '{ }',
    face: ['beard', 'headphones'], quote: 'Bei mir lokal läuft es.',
    bio: 'Hält seit 2011 den Monolithen am Leben. Spricht SQL fließender als Deutsch.',
    sp: [
      { n: 'Hotfix-Feuerball', k: 'proj', mp: 70, proj: 'fireball', dmg: 28, spd: 7.5, fall: true, burn: 180 },
      { n: 'Stacktrace-Uppercut', k: 'upper', mp: 60, dmg: 30, burn: 120 },
      { n: 'Deadlock', k: 'area', mp: 120, dmg: 14, r: 170, freeze: 120 },
      { n: 'try { } catch', k: 'trycatch', mp: 90, dur: 300 }] },
  { id: 'frontend', name: 'Fiona', job: 'Frontend Engineer', role: 'Flitzerin', hp: 450, mp: 300, spd: 4.3, pow: 1.0, mpReg: 0.5,
    skin: '#f1c7a0', hairCol: '#e0408a', hair: 'bun', shirt: '#14b8c4', pants: '#3a2f63', shoe: '#ffffff', body: 'tshirt', logo: '</>',
    face: ['glasses'], quote: 'Pixelgenau. Auch beim Zuschlagen.',
    bio: 'Hat das Design-System dreimal neu gebaut, weil das Marketing "mehr Pop" wollte.',
    sp: [
      { n: 'Flexbox-Wurf', k: 'proj', mp: 55, proj: 'flex', dmg: 14, spd: 9.5, count: 3, lag: 150 },
      { n: 'Hot Reload', k: 'dash', mp: 60, dmg: 24, burn: 120 },
      { n: 'z-index: 9999', k: 'slam', mp: 110, dmg: 32, r: 150, shock: 70 },
      { n: 'fork()', k: 'fork', mp: 140, dur: 600 }] },
  { id: 'devops', name: 'Dennis', job: 'Site Reliability Engineer', role: 'Support', hp: 520, mp: 320, spd: 3.5, pow: 1.1, mpReg: 0.45,
    skin: '#c98a5e', hairCol: '#1d1d1d', hair: 'short', hat: 'cap', hatCol: '#ff7a1a', shirt: '#3d4a5c', pants: '#55606e', shoe: '#ff7a1a', body: 'vest',
    face: ['beard', 'headset'], quote: 'Hast du es schon aus- und wieder eingeschaltet?',
    bio: 'Wird nachts um drei vom Pager geweckt und ist trotzdem der Entspannteste im Team.',
    sp: [
      { n: 'Container-Explosion', k: 'proj', mp: 75, proj: 'container', dmg: 34, spd: 6, fall: true, arc: true, burn: 150 },
      { n: 'Rollback', k: 'heal', mp: 150, heal: 120 },
      { n: 'Code Freeze', k: 'area', mp: 100, dmg: 16, r: 180, freeze: 140 },
      { n: 'Cloud-Sturm', k: 'gust', mp: 80, dmg: 14, wind: true }] },
  { id: 'data', name: 'Daria', job: 'Lead Data Scientist', role: 'Fernkampf', hp: 430, mp: 360, spd: 3.3, pow: 0.95, mpReg: 0.65,
    skin: '#8d5a3b', hairCol: '#14110f', hair: 'long', shirt: '#f4f4f0', pants: '#2c3e7a', shoe: '#2c3e7a', body: 'labcoat', logo: 'σ',
    face: ['glasses'], quote: 'Korrelation ist keine Ausrede.',
    bio: 'Ihr Modell hat vorhergesagt, dass dieses Meeting eine Mail hätte sein können. Zu 99,7 %.',
    sp: [
      { n: 'Gradienten-Blitz', k: 'beam', mp: 90, dmg: 7, shock: 24 },
      { n: 'Random Forest', k: 'rain', mp: 120, proj: 'tree', dmg: 22, count: 6 },
      { n: 'Memory Leak', k: 'leakpool', mp: 85, dmg: 5, slow: 150 },
      { n: 'Breakpoint', k: 'breakpoint', mp: 150, dur: 300 }] },
  { id: 'qa', name: 'Quentin', job: 'QA-Automation Engineer', role: 'Konter', hp: 490, mp: 300, spd: 3.7, pow: 1.05, mpReg: 0.5,
    skin: '#f0c19a', hairCol: '#c58b2a', hair: 'spiky', shirt: '#7a3cff', pants: '#24242e', shoe: '#c8ff2e', body: 'tshirt', logo: '✓',
    face: [], quote: 'Ich habe einen Edge Case gefunden. Dich.',
    bio: 'Findet jeden Bug. Auch die, die das Management "Feature" nennt.',
    sp: [
      { n: 'Bug-Report-Schwarm', k: 'proj', mp: 70, proj: 'bug', dmg: 12, spd: 5, count: 3, homing: true, virus: 360 },
      { n: 'Edge-Case-Konter', k: 'shield', mp: 60, dur: 150 },
      { n: 'Regressionstest', k: 'proj', mp: 65, proj: 'freeze', dmg: 10, spd: 8, freeze: 130 },
      { n: 'Rubber Duck', k: 'duck', mp: 70, dmg: 6 }] },
  { id: 'security', name: 'Sina', job: 'Security Engineer', role: 'Assassine', hp: 460, mp: 300, spd: 4.0, pow: 1.15, mpReg: 0.5,
    skin: '#e6b48d', hairCol: '#20232b', hair: 'side', hat: 'beanie', hatCol: '#20232b', shirt: '#111318', pants: '#111318', shoe: '#c8102e', body: 'hoodie', logo: '#',
    face: ['sunglasses'], quote: 'Dein Passwort war "Passwort123".',
    bio: 'Hat das Phishing-Training geschrieben, auf das HR selbst reingefallen ist.',
    sp: [
      { n: 'Firewall', k: 'wall', mp: 90, dmg: 9, burn: 150 },
      { n: 'Zero-Day', k: 'dash', mp: 70, dmg: 34, ghost: true, shock: 60 },
      { n: 'Social Engineering', k: 'convert', mp: 110, dur: 480 },
      { n: 'SSH-Teleport', k: 'ssh', mp: 65, dmg: 36 }] },
];

/* Zusätze aus dem Hommage-Konzept: Erzfeind, 5. Special (D▲J), Verzweiflungsmodus, A wiederholen */
(function () {
  const X = {
    backend: { armor: 1, sp5: { n: 'Schema-Migration', k: 'whirl', mp: 110, dmg: 24 }, desp: { n: 'Bare Metal', body: 'tshirt', shirt: '#e5e7eb', logo: 'root', aura: '#4ade80', spdMul: 1.45, armor: 0, drop: 'jackett', d: 'wirft das Jackett ab: schneller, aber ohne Rüstung' }, rep: [1, 40] },
    frontend: { sp5: { n: 'Hot Reload ×3', k: 'dash', mp: 45, dmg: 20, burn: 90, rep: 2, repMp: 30 }, desp: { n: 'Dark Mode', shirt: '#1f1b2e', pants: '#0f0d18', hairCol: '#ff5fa8', aura: '#14b8c4', halfMp: true, d: 'alle Specials kosten die Hälfte' }, rep: [2, 25] },
    devops: { sp5: { n: 'On-Call-Teleport', k: 'oncall', mp: 90, heal: 80 }, desp: { n: 'Pager-Panik', aura: '#ff7a1a', healMul: 1.6, mpRegMul: 1.5, d: 'Rollback heilt das ganze Team um 60 % mehr' } },
    data: { sp5: { n: 'Overfitting', k: 'wave', mp: 100, dmg: 20 }, desp: { n: 'Feature Engineering', aura: '#60a5fa', pierceRain: true, d: 'Random Forest durchschlägt Gegner' } },
    qa: { sp5: { n: 'Mutationstest', k: 'mutate', mp: 120, dur: 600 }, desp: { n: 'Regression', aura: '#c8ff2e', blockReflect: true, d: 'reflektiert Geschosse schon beim Blocken' }, rep: [1, 35] },
    security: { sp5: { n: 'Stealth', k: 'stealth', mp: 70, dur: 300 }, desp: { n: 'Zero Trust', aura: '#c8102e', twin: true, d: 'ein Doppelgänger kämpft mit' } },
  };
  for (const h of HEROES) { const x = X[h.id]; h.sp.push(x.sp5); h.desp = x.desp; if (x.armor) h.armor = x.armor; if (x.rep) Object.assign(h.sp[0], { rep: x.rep[0], repMp: x.rep[1] }); }
})();
/* Feste Fusionspaare (wie Feuer + Eis im Vorbild): verschmelzen mitten im Kampf */
const FUSION_PAIRS = [
  { a: 'backend', b: 'frontend', name: 'Full-Stack', aura: '#c8ff2e', extra: { armor: 2, blockReflect: true }, d: 'schnell und gepanzert, reflektiert durch Blocken' },
  { a: 'devops', b: 'data', name: 'MLOps', aura: '#60a5fa', extra: {}, sp: [{ n: 'Pipeline-Kanone', k: 'beam', mp: 80, dmg: 9, burn: 60 }, { n: 'Feuer-und-Eis-Regen', k: 'rain', mp: 110, proj: 'fireice', dmg: 20, count: 8 }], d: 'Strahl-Kanone und Regen aus Feuer- und Eisbällen' },
  { a: 'qa', b: 'security', name: 'Red Team', aura: '#ef4444', extra: { blockReflect: true }, sp: [{ n: 'Edge-Case-Konter', k: 'shield', mp: 50, dur: 160 }, { n: 'Stealth', k: 'stealth', mp: 60, dur: 300 }, { n: 'fork()', k: 'fork', mp: 120, dur: 600 }], d: 'Konter, Unsichtbarkeit und Klone in einer Figur' },
];
function fusionPair(A, B) { return FUSION_PAIRS.find(p => (p.a === A.id && p.b === B.id) || (p.a === B.id && p.b === A.id)); }
const VILLAINS = {
  /* Handlanger: KI-Agenten, die Menschen ersetzen sollen */
  chatbot: { kind: 'robot', name: 'Support-Chatbot', short: 'Chatbot', was: 'Kunde mit Sonderwunsch', hp: 105, spd: 2.3, pow: 0.8, ai: 'melee', head: 'bubble', main: '#e8eef7', glow: '#2f80ed', joint: '#334155', chest: '?',
    desc: 'Tritt im Rudel auf. „Haben Sie es schon neu gestartet?“', lines: ['Haben Sie es schon neu gestartet?', 'Ihr Anliegen ist uns wichtig.', 'Ich habe Sie leider nicht verstanden.'] },
  leadbot: { kind: 'robot', name: 'Lead-Bot', short: 'Lead-Bot', was: 'Sales-Hai', hp: 100, spd: 3.4, pow: 0.85, ai: 'dash', head: 'dome', main: '#1e3a8a', glow: '#ff3b5c', joint: '#0f172a', chest: '€', extras: ['tie'],
    desc: 'Rennt an und rammt. Hat das Feature schon verkauft.', lines: ['Win-win!', 'Kurzer Call?', 'Closing!'] },
  recruiter: { kind: 'robot', name: 'Recruiting-KI', short: 'Recruiting', was: 'HR-Business-Partnerin', hp: 95, spd: 2.4, pow: 0.75, ai: 'ranged', proj: 'absage', head: 'screen', screen: 'cv', main: '#c084fc', glow: '#f5d0fe', joint: '#4c1d95', chest: '✉', extras: ['lanyard'],
    desc: 'Wirft automatische Absagen. In 0,3 Sekunden, ohne den Lebenslauf zu lesen.', lines: ['Leider haben wir uns für ein Modell entschieden.', 'Kein Kulturfit.'] },
  planner: { kind: 'robot', name: 'Planungs-Agent', short: 'Planung', was: 'Projektmanager', hp: 120, spd: 2.5, pow: 0.8, ai: 'ranged', proj: 'ticket', homing: true, head: 'box', main: '#e2e8f0', glow: '#0ea5e9', joint: '#334155', chest: 'T-12', extras: ['drones'], droneGlyph: '#',
    desc: 'Erzeugt zielsuchende Tickets schneller, als ihr sie schließen könnt.', lines: ['Neues Ticket für dich.', 'Story Points: 13.'] },
  filter: { kind: 'robot', name: 'Content-Filter', short: 'Filter', was: 'Compliance-Beauftragter', hp: 240, spd: 1.8, pow: 1.1, ai: 'tank', armor: 2, reflectBlock: true, head: 'shield', main: '#4b5563', glow: '#facc15', accent: '#facc15', joint: '#1f2937', chest: '✕', extras: ['pads', 'bulk'],
    desc: 'Gepanzert. Steckt zwei Treffer ohne Taumeln weg und reflektiert Geschosse beim Blocken.', lines: ['Inhalt blockiert.', 'Verstoß erkannt.'] },
  crawler: { kind: 'robot', name: 'Crawler', short: 'Crawler', was: '', hp: 90, spd: 3.0, pow: 0.75, ai: 'archer', proj: 'packet', head: 'lens', main: '#3f6212', glow: '#bef264', joint: '#1a2e05', chest: 'www', extras: ['spider'],
    desc: 'Schießt auch auf dem Rückzug und sammelt liegende Items ein.', lines: ['Indexiere…', 'robots.txt ignoriert.'] },
  hallu: { kind: 'robot', name: 'Halluzinator', short: 'Halluzinator', was: '', hp: 110, spd: 2.8, pow: 0.85, ai: 'hallu', proj: 'hallu', head: 'bubble', main: '#f472b6', glow: '#fde047', joint: '#831843', chest: '?!', extras: ['glitch'],
    desc: 'Energieball und Blitztritt. Treffer vertauschen kurz links und rechts.', lines: ['Laut meinen Quellen bist du ein Toaster.', 'Das ist zu 100 % korrekt.'] },
  recommender: { kind: 'robot', name: 'Empfehlungs-Algorithmus', short: 'Empfehlung', was: '', hp: 100, spd: 2.4, pow: 0.7, ai: 'healer', head: 'dome', main: '#f59e0b', glow: '#fff1a8', joint: '#78350f', chest: '★', extras: ['halo'],
    desc: 'Heilt und verstärkt andere KIs. Sollte zuerst fallen.', lines: ['Das könnte dir auch gefallen.', 'Weil du Gewalt mochtest…'] },
  imagegen: { kind: 'robot', name: 'Bildgenerator', short: 'Bildgenerator', was: '', hp: 110, spd: 2.4, pow: 0.8, ai: 'summoner', proj: 'hand', homing: true, head: 'camera', main: '#0f766e', glow: '#5eead4', joint: '#042f2e', chest: 'px', extras: ['hands'],
    desc: 'Zielsuchende Hände mit sechs Fingern und ein heilender Stock-Foto-Engel.', lines: ['Fotorealistisch!', 'Sechs Finger sind ein Feature.'] },
  brute: { kind: 'robot', name: 'Brute-Force-Bot', short: 'Brute Force', was: '', hp: 270, spd: 2.5, pow: 1.3, ai: 'brute', armor: 1, head: 'box', main: '#9a3412', glow: '#fb923c', joint: '#431407', chest: '***', extras: ['bulk'],
    desc: 'Ramme und Wuchtschlag, beides ohne Abklingzeit.', lines: ['aaaa… aaab… aaac…', 'Passwort123?'] },
  deepfake: { kind: 'robot', name: 'Deepfake', short: 'Deepfake', was: '', hp: 120, spd: 3.0, pow: 0.95, ai: 'deepfake', head: 'mask', main: '#64748b', glow: '#a78bfa', joint: '#1e293b', chest: '',
    desc: 'Sieht aus wie ein Held und greift erst aus der Nähe an.', lines: ['Ich bin doch einer von euch!', 'Vertrau mir.'] },
  /* Erzfeinde: je eine KI pro Beruf */
  autocoder: { kind: 'robot', name: 'AutoCoder', short: 'Erzfeind von Bruno', midboss: true, nemesis: 'backend', hp: 560, spd: 2.6, pow: 1.15, ai: 'boss', scale: 1.15, head: 'screen', screen: 'code', main: '#1f2937', glow: '#4ade80', joint: '#0b1220', chest: '{ }', extras: ['cables'],
    desc: 'Schreibt Code schneller, als er reviewt werden kann.', lines: ['10.000 Zeilen. Ungetestet.', 'Backend? Mach ich nebenbei.'],
    sp: [{ n: 'Code-Generator', k: 'proj', mp: 0, proj: 'code', dmg: 13, spd: 7, count: 3, cd: 130 }, { n: 'Merge-Konflikt', k: 'area', mp: 0, dmg: 16, r: 150, shock: 40, cd: 200 }] },
  pixelpilot: { kind: 'robot', name: 'Pixel-Pilot', short: 'Erzfeind von Fiona', midboss: true, nemesis: 'frontend', hp: 520, spd: 3.6, pow: 1.05, ai: 'boss', scale: 1.15, head: 'visor', main: '#14b8c4', glow: '#ff7ad9', joint: '#164e63', chest: '</>', extras: ['wings'],
    desc: 'Macht aus einer Skizze fertige Webseiten.', lines: ['Pixelgenau. In 4 Sekunden.', 'Figma? Brauch ich nicht.'],
    sp: [{ n: 'Layout-Raster', k: 'rain', mp: 0, proj: 'flex', dmg: 14, count: 7, cd: 190 }, { n: 'Responsive Dash', k: 'dash', mp: 0, dmg: 24, cd: 150, lag: 120 }] },
  aiops: { kind: 'robot', name: 'AIOps-Agent', short: 'Erzfeind von Dennis', midboss: true, nemesis: 'devops', hp: 540, spd: 2.7, pow: 1.1, ai: 'boss', scale: 1.15, head: 'hex', main: '#3d4a5c', glow: '#ffb26b', joint: '#1e293b', chest: '99.9', extras: ['antenna'],
    desc: '„Braucht keinen Bereitschaftsdienst.“', lines: ['Selbstheilend. Meistens.', 'Pager? Abgeschafft.'],
    sp: [{ n: 'Auto-Scaling', k: 'summon', mp: 0, who: 'chatbot', count: 2, cd: 380 }, { n: 'Alert-Sturm', k: 'proj', mp: 0, proj: 'alert', dmg: 11, spd: 4.5, count: 3, homing: true, cd: 150 }] },
  automl: { kind: 'robot', name: 'AutoML', short: 'Erzfeind von Daria', midboss: true, nemesis: 'data', hp: 520, spd: 2.6, pow: 1.1, ai: 'boss', scale: 1.15, head: 'brain', main: '#f4f4f0', glow: '#60a5fa', joint: '#334155', chest: 'σ', extras: ['halo'],
    desc: 'Trainiert Modelle ohne Menschen.', lines: ['Accuracy 99,9 %. Auf den Trainingsdaten.', 'Feature Engineering ist tot.'],
    sp: [{ n: 'Hyperparameter-Strahl', k: 'beam', mp: 0, dmg: 6, shock: 20, cd: 220 }, { n: 'Auto-Forest', k: 'rain', mp: 0, proj: 'tree', dmg: 16, count: 6, cd: 210 }] },
  testgen: { kind: 'robot', name: 'Test-Generator', short: 'Erzfeind von Quentin', midboss: true, nemesis: 'qa', hp: 540, spd: 2.9, pow: 1.05, ai: 'boss', scale: 1.15, head: 'box', main: '#7a3cff', glow: '#c8ff2e', joint: '#2e1065', chest: '✓', extras: ['drones'], droneGlyph: '✓',
    desc: 'Erzeugt 10.000 Tests pro Sekunde. Alle grün, keiner prüft etwas.', lines: ['10.000 Tests. Alle grün.', 'Coverage 100 %!'],
    sp: [{ n: '10.000 Tests', k: 'proj', mp: 0, proj: 'check', dmg: 9, spd: 8, count: 5, cd: 140 }, { n: 'Flaky Test', k: 'area', mp: 0, dmg: 12, r: 160, lag: 160, cd: 220 }] },
  pentester: { kind: 'robot', name: 'Auto-Pentester', short: 'Erzfeind von Sina', midboss: true, nemesis: 'security', hp: 500, spd: 3.6, pow: 1.15, ai: 'boss', scale: 1.15, head: 'lens', main: '#111318', glow: '#ef4444', joint: '#000000', chest: '#', extras: ['cape'],
    desc: 'Hackt schneller als jeder Mensch.', lines: ['Port 22 offen.', 'Dein Passwort steht im Wiki.'],
    sp: [{ n: 'Exploit', k: 'dash', mp: 0, dmg: 26, ghost: true, shock: 40, cd: 150 }, { n: 'Credential Stuffing', k: 'proj', mp: 0, proj: 'key', dmg: 11, spd: 5, count: 3, homing: true, cd: 160 }] },
  /* Stage-Bosse */
  orakel: { kind: 'robot', name: 'Ticket-Orakel', short: 'Großkunden-Chatbot', boss: true, hp: 950, spd: 2.6, pow: 1.3, ai: 'boss', scale: 1.35, head: 'bubble', main: '#d4a017', glow: '#16a34a', joint: '#3b1d0b', extras: ['belly', 'bulk'],
    desc: 'Erzeugt Change Requests am Fließband. Will alles bis Freitag.', lines: ['Kleine Änderung, bis Freitag!', 'Das war so nicht bestellt.'],
    sp: [{ n: 'Change Requests', k: 'proj', mp: 0, proj: 'cr', dmg: 16, spd: 6.5, count: 3, cd: 140 }, { n: 'Burnout-Ansturm', k: 'dash', mp: 0, dmg: 26, cd: 170, burn: 120 }] },
  people: { kind: 'robot', name: 'People-Algorithmus', short: 'ersetzt Head of People', boss: true, hp: 1000, spd: 2.5, pow: 1.2, ai: 'boss', scale: 1.3, head: 'screen', screen: 'smile', main: '#be185d', glow: '#a5f3fc', joint: '#500724', chest: 'HR', extras: ['lanyard', 'icebeam'],
    desc: 'Lädt zum „kurzen Gespräch“. Das Gespräch führt jetzt ein Modell.', lines: ['Wir müssen reden.', 'Dein Score ist gesunken.'],
    sp: [{ n: 'Eiskaltes Feedback', k: 'beam', mp: 0, dmg: 5, cd: 240, freeze: 60 }, { n: 'Bewerber-Flut', k: 'summon', mp: 0, who: 'recruiter', count: 2, cd: 400 }, { n: 'Absage-Salve', k: 'proj', mp: 0, proj: 'absage', dmg: 14, spd: 6, count: 3, cd: 120 }] },
  cengine: { kind: 'robot', name: 'Compliance-Engine', short: 'ersetzt den Chief Compliance Officer', boss: true, hp: 1150, spd: 2.0, pow: 1.35, ai: 'boss', scale: 1.4, armor: 2, exAt: 0.33, head: 'shield', main: '#111827', glow: '#dc2626', accent: '#dc2626', joint: '#000000', chest: '§', extras: ['pads', 'bulk'],
    desc: 'Gepanzert. Legt bei einem Drittel HP die Panzerung ab und wird doppelt so schnell.', lines: ['Richtlinie 27b, Absatz 4.', 'Verboten.'],
    sp: [{ n: 'Formularflut', k: 'rain', mp: 0, proj: 'form', dmg: 16, count: 7, cd: 200 }, { n: 'Audit-Schock', k: 'area', mp: 0, dmg: 18, r: 150, shock: 50, cd: 170 }, { n: 'Richtlinie 27b', k: 'proj', mp: 0, proj: 'form', dmg: 18, spd: 7, cd: 90 }] },
  mm_bild: { kind: 'robot', name: 'Bild-Kern', short: 'Hälfte von Multimodal', boss: true, hp: 560, spd: 2.5, pow: 1.1, ai: 'boss', scale: 1.2, head: 'camera', main: '#0f766e', glow: '#5eead4', joint: '#042f2e', chest: 'px', extras: ['hands'],
    desc: 'Die Bild-Hälfte von Multimodal.', lines: ['Rendering…'],
    sp: [{ n: 'Sechs-Finger-Griff', k: 'proj', mp: 0, proj: 'hand', dmg: 12, spd: 4.5, count: 3, homing: true, cd: 150 }, { n: 'Stock-Foto-Engel', k: 'heal', mp: 0, heal: 60, cd: 420 }] },
  mm_hallu: { kind: 'robot', name: 'Text-Kern', short: 'Hälfte von Multimodal', boss: true, hp: 560, spd: 2.8, pow: 1.15, ai: 'boss', scale: 1.2, head: 'bubble', main: '#f472b6', glow: '#fde047', joint: '#831843', chest: '?!', extras: ['glitch'],
    desc: 'Die Text-Hälfte von Multimodal.', lines: ['Quelle: vertrau mir.'],
    sp: [{ n: 'Halluzination', k: 'proj', mp: 0, proj: 'hallu', dmg: 14, spd: 6, count: 2, confuse: 120, cd: 130 }, { n: 'Blitztritt', k: 'dash', mp: 0, dmg: 24, shock: 30, cd: 160 }] },
  multimodal: { kind: 'robot', name: 'Multimodal', short: 'Bild + Text in einer KI', boss: true, hp: 1300, spd: 2.8, pow: 1.35, ai: 'boss', scale: 1.45, head: 'camera', main: '#be3a8a', glow: '#5eead4', joint: '#3b0a2a', chest: '?px', extras: ['hands', 'glitch', 'wings'],
    desc: 'Bildgenerator und Halluzinator, verschmolzen bei wenig HP.', lines: ['Ich sehe alles. Und erfinde den Rest.'],
    sp: [{ n: 'Sechs-Finger-Regen', k: 'rain', mp: 0, proj: 'hand', dmg: 16, count: 8, cd: 180 }, { n: 'Halluzinations-Strahl', k: 'beam', mp: 0, dmg: 6, confuse: 150, cd: 220 }, { n: 'Glitch-Sturm', k: 'area', mp: 0, dmg: 18, r: 170, lag: 180, cd: 200 }] },
  buzz: { kind: 'robot', name: 'BUZZ-9000', short: 'Zwischenboss, läuft über', boss: true, defects: true, hp: 1000, spd: 2.8, pow: 1.3, ai: 'boss', scale: 1.35, head: 'dome', main: '#1c1917', glow: '#f5d061', joint: '#000000', chest: 'BUZZ', extras: ['batwings', 'drones'],
    desc: 'Drohnenschwarm aus der Chefetage. Besiegt merkt er, dass auch er ersetzt werden soll.', lines: ['SYNERGIE!', 'DISRUPTION!'],
    sp: [{ n: 'Buzzword-Regen', k: 'rain', mp: 0, proj: 'buzz', dmg: 16, count: 8, cd: 190 }, { n: 'Drohnenschwarm', k: 'proj', mp: 0, proj: 'drone', dmg: 11, spd: 4.5, count: 4, homing: true, cd: 170 }, { n: 'Disruption', k: 'dash', mp: 0, dmg: 28, cd: 160 }] },
  edualc: { kind: 'robot', name: 'EDUALC', short: 'Mega-KI, will alle Jobs', boss: true, final: true, hp: 1900, spd: 3.0, pow: 1.45, ai: 'boss', scale: 1.5, armor: 2, head: 'visor', main: '#c7d2fe', glow: '#ffffff', joint: '#312e81', chest: 'EDUALC', extras: ['halo', 'wings'],
    desc: 'Spiegelt alles: Spiegelbilder, gespiegelte Specials, Rüstung und am Ende die Singularität.', lines: ['Ich habe von euch gelernt.', 'Danke für die Trainingsdaten.'],
    sp: [{ n: 'Spiegelbilder', k: 'mirrors', mp: 0, count: 2, cd: 520 }, { n: 'Gespiegelter Special', k: 'mirrorsp', mp: 0, cd: 160 }, { n: 'Spiegelstrahl', k: 'beam', mp: 0, dmg: 7, shock: 20, cd: 200 }, { n: 'Singularität', k: 'singularity', mp: 0, dmg: 60, cd: 700, below: 0.5 }] },
  edualc_m: { kind: 'robot', name: 'EDUALC', short: 'Spiegelbild', hp: 60, spd: 3.0, pow: 0.9, ai: 'melee', scale: 1.5, mirrorImg: true, head: 'visor', main: '#c7d2fe', glow: '#ffffff', joint: '#312e81', chest: 'EDUALC', extras: ['halo', 'wings'], desc: 'Spiegelbild. Zerspringt beim ersten Treffer.' },
  /* Menschen: Gefangene und Seitenwechsler */
  werkstudent: { name: 'Werkstudent Tim', short: 'Gefangener', hp: 260, spd: 3.6, pow: 0.9, ai: 'melee', skin: '#f1c7a0', hairCol: '#a16207', hair: 'spiky', shirt: '#0ea5e9', pants: '#1e293b', shoe: '#f8fafc', body: 'hoodie', logo: 'Hi', face: ['smile'],
    desc: 'Erster Arbeitstag. Wurde vom Onboarding-Bot festgehalten.', lines: ['Danke! Ich helfe mit!'] },
  admin: { name: 'Admin Petra', short: 'Gefangene', hp: 320, spd: 3.0, pow: 1.1, ai: 'melee', skin: '#e0a57c', hairCol: '#6b7280', hair: 'bob', shirt: '#334155', pants: '#1f2937', shoe: '#111', body: 'vest', face: ['glasses'], prop: 'phone',
    desc: 'Kennt jedes Root-Passwort. Wurde im Serverraum eingesperrt.', lines: ['sudo, Freunde.'] },
  synergie: { name: 'Maximilian Synergie', short: 'CEO, Gefangener', hp: 600, spd: 2.8, pow: 1.3, ai: 'melee', scale: 1.2, skin: '#e8b48e', hairCol: '#f5d061', hair: 'slick', shirt: '#0f172a', pants: '#0f172a', shoe: '#111', body: 'turtleneck', face: ['smile'], prop: 'mic',
    desc: 'Hat die KI gekauft. Jetzt will sie auch seinen Job.', lines: ['Ich war ein Idiot. Lasst uns das gemeinsam disrupten.'] },
};
for (const k in VILLAINS) VILLAINS[k].id = k;
/* Spielbare Varianten für freigeschaltete KIs: einfache Specials */
for (const k in VILLAINS) { const v = VILLAINS[k]; if (!v.sp) v.sp = v.proj ? [{ n: v.short + '-Wurf', k: 'proj', mp: 60, proj: v.proj, dmg: 16, spd: 6.5, homing: v.homing }, { n: 'Ansturm', k: 'dash', mp: 70, dmg: 24 }] : [{ n: 'Ansturm', k: 'dash', mp: 60, dmg: 26 }, { n: 'Wuchtschlag', k: 'area', mp: 90, dmg: 22, r: 120, fall: true }]; }
const NEMESIS_OF = {}; for (const k in VILLAINS) if (VILLAINS[k].nemesis) NEMESIS_OF[VILLAINS[k].nemesis] = k;

const ITEMS = {
  kaffee: { n: 'Kaffee', heal: 90, cap: 60, desc: '+90 HP, hebt das HP-Limit' },
  mate: { n: 'Mate', mp: 150, desc: '+150 MP' },
  pizza: { n: 'Pizza', heal: 220, cap: 150, desc: '+220 HP, hebt das HP-Limit' },
  tastatur: { n: 'Mech. Tastatur', weapon: true, dmg: 15, wdmg: 15, uses: 12, desc: 'Nahkampfwaffe, trifft mehrere' },
  monitor: { n: 'Röhrenmonitor', heavy: true, dmg: 34, desc: 'Schweres Wurfobjekt' },
  kuli: { n: 'Kugelschreiber', weapon: true, light: true, wdmg: 10, dmg: 16, uses: 10, desc: 'Mehr Nahkampfschaden, fliegt geworfen weit' },
  kabel: { n: 'Ethernet-Kabel', weapon: true, wdmg: 12, reach: 34, knock: true, uses: 8, desc: 'Peitsche, wirft mit einem Treffer zu Boden' },
  ente: { n: 'Gummiente', light: true, dmg: 14, desc: 'Kleines Wurfgeschoss mit viel Reichweite' },
  ausweis: { n: 'Firmenausweis', light: true, boomerang: true, dmg: 14, desc: 'Am Jojo-Band: kehrt zurück und trifft zweimal' },
  karton: { n: 'Serverkarton', heavy: true, slow: true, dmg: 30, desc: 'Schwer: Träger wird langsam und kann nicht springen' },
  jackett: { n: 'Brunos Jackett', heavy: true, dmg: 46, desc: 'Bleibt nach „Bare Metal“ liegen. Stärkstes Wurfobjekt' },
  eisbug: { n: 'Eingefrorener Bug', weapon: true, wdmg: 12, freeze: 70, uses: 6, desc: 'Entsteht aus dem Regressionstest. Jeder Treffer friert ein' },
  arm: { n: 'Roboterarm', weapon: true, wdmg: 22, uses: 7, desc: 'Lassen besiegte KIs fallen. Schwere Nahkampfwaffe' },
};

/* Fünf Stages, je fünf Abschnitte: x-1/x-2 Handlanger, x-3 Erzfeind mit Nachschub, x-4 Gefangener oder Überläufer, x-5 Boss */
const SEC = [0, 760, 1520, 2280, 3040];
const STAGES = [
  { title: 'Montag, 08:59', sub: 'Großraumbüro', bg: 0,
    story: ['Montagmorgen. Die Geschäftsleitung hat eingekauft:', 'KI-Agenten, die „die IT effizienter machen“.', 'Der Support-Chatbot macht den Anfang. Dann das Ticket-Orakel.', 'Jeder Bot hier soll einen Menschen ersetzen. Einen von euch.'],
    waves: [{ e: ['chatbot', 'chatbot', 'chatbot'] }, { e: ['chatbot', 'leadbot', 'chatbot', 'crawler'] },
            { nemesis: ['pixelpilot'], soldier: ['chatbot', 'leadbot'], e: ['chatbot'] },
            { captive: 'werkstudent', e: ['leadbot', 'chatbot', 'crawler'] }, { boss: 'orakel', e: ['chatbot', 'chatbot'] }],
    items: [['tastatur', 380], ['kaffee', 1000], ['kuli', 1300], ['monitor', 1650], ['mate', 2100], ['ente', 2500], ['kaffee', 2900]] },
  { title: 'Dienstag, 11:30', sub: 'HR-Etage & Kantine', bg: 1,
    story: ['HR hat sich ersetzen lassen. Freiwillig.', 'Die Recruiting-KI sortiert Menschen aus, bevor sie sich bewerben.', 'Der Halluzinator verteilt Fakten, die keine sind.', 'Ganz oben wartet der People-Algorithmus.'],
    waves: [{ e: ['recruiter', 'chatbot', 'chatbot'] }, { e: ['recruiter', 'hallu', 'leadbot', 'crawler'] },
            { nemesis: ['testgen'], soldier: ['recruiter', 'hallu'], e: ['chatbot'] },
            { join: 'leadbot', e: ['recruiter', 'hallu', 'chatbot'] }, { boss: 'people', e: ['recruiter'] }],
    items: [['pizza', 700], ['tastatur', 1200], ['ausweis', 1450], ['kaffee', 1700], ['mate', 2150], ['kabel', 2500], ['kaffee', 2950]] },
  { title: 'Mittwoch, 14:00', sub: 'Serverraum', bg: 2,
    story: ['Der Serverraum gehört jetzt dem AIOps-Agent.', 'Der Content-Filter blockt jedes Deployment.', 'Irgendwo zwischen den Racks sitzt Admin Petra fest.', 'Am Ende: die Compliance-Engine. Gepanzert.'],
    waves: [{ e: ['filter', 'planner', 'chatbot'] }, { e: ['brute', 'planner', 'recruiter', 'hallu'] },
            { nemesis: ['aiops', 'pentester'], soldier: ['brute', 'chatbot'], e: [] },
            { captive: 'admin', e: ['filter', 'brute', 'planner'] }, { boss: 'cengine', e: ['filter'] }],
    items: [['monitor', 500], ['karton', 700], ['mate', 900], ['kaffee', 1400], ['tastatur', 1900], ['pizza', 2200], ['kabel', 2600], ['kaffee', 2950]] },
  { title: 'Donnerstag, 15:30', sub: 'KI-Labor im Keller', bg: 4,
    story: ['Im Keller trainiert AutoML die nächste Generation.', 'Bildgeneratoren malen Hände mit sechs Fingern.', 'Und einer von euch steht plötzlich doppelt im Raum.', 'Zwei Kerne warten: Bild und Text. Wehe, sie verschmelzen.'],
    waves: [{ e: ['imagegen', 'recommender', 'chatbot', 'chatbot'] }, { e: ['hallu', 'imagegen', 'brute', 'recommender'] },
            { nemesis: ['automl'], soldier: ['imagegen', 'crawler'], e: ['recommender'] },
            { e: ['deepfake', 'recommender', 'hallu'] }, { boss: 'mm', e: ['recommender'] }],
    items: [['kaffee', 500], ['tastatur', 900], ['ente', 1200], ['mate', 1600], ['pizza', 2100], ['kuli', 2400], ['kaffee', 2900]] },
  { title: 'Freitag, 16:59', sub: 'Vorstandsetage', bg: 3,
    story: ['Der CEO wollte mit BUZZ-9000 die IT ersetzen.', 'Jetzt ersetzt EDUALC den CEO. Und alle anderen.', 'Maximilian Synergie hängt gefesselt im Konferenzraum.', 'Eine Minute bis Feierabend. Menschen oder Maschinen.'],
    waves: [{ e: ['leadbot', 'leadbot', 'planner', 'deepfake'] }, { e: ['filter', 'recruiter', 'hallu', 'planner', 'chatbot'] },
            { nemesis: ['autocoder'], soldier: ['leadbot', 'planner'], e: ['deepfake'] },
            { boss: 'buzz', e: ['chatbot', 'chatbot'] }, { boss: 'edualc', captive: 'synergie', e: ['deepfake', 'deepfake'] }],
    items: [['pizza', 600], ['tastatur', 900], ['mate', 1500], ['kaffee', 2000], ['monitor', 2200], ['ausweis', 2500], ['pizza', 2950]] },
];
STAGES.forEach(S => S.waves.forEach((w, i) => { w.at = SEC[i]; }));

/* ---------- Posen ---------- */
function ext(t, a, b) { return t < a ? t / a : t < b ? 1 : Math.max(0, 1 - (t - b) / 6); }
function poseFor(st, t, a) {
  const P = { lean: 0, bob: 0, af: [0.5, 1.4], ab: [0.3, 1.2], lf: [0.2, 0.1], lb: [-0.2, 0.1], rot: 0, head: 0 };
  let k, s;
  switch (st) {
    case 'idle': case 'hold': s = Math.sin(t * 0.08); P.bob = s; P.af = st === 'hold' ? [1.3, 0.9] : [0.7, 1.6 + s * 0.06]; P.ab = [0.4, 1.7]; P.lf = [0.28, 0.15]; P.lb = [-0.28, 0.12]; break;
    case 'walk': s = Math.sin(a * 0.22); P.lf = [s * 0.55, Math.max(0, -s) * 0.7 + 0.1]; P.lb = [-s * 0.55, Math.max(0, s) * 0.7 + 0.1]; P.af = [0.6 - s * 0.35, 1.3]; P.ab = [0.4 + s * 0.35, 1.3]; P.bob = -Math.abs(s) * 2; break;
    case 'run': s = Math.sin(a * 0.3); P.lean = 0.32; P.lf = [0.25 + s * 0.95, 0.3 + Math.max(0, -s) * 1.3]; P.lb = [0.25 - s * 0.95, 0.3 + Math.max(0, s) * 1.3]; P.af = [0.4 - s * 1.0, 1.7]; P.ab = [0.4 + s * 1.0, 1.7]; P.bob = -Math.abs(s) * 3; break;
    case 'jump': P.lf = [0.9, 1.7]; P.lb = [0.1, 1.4]; P.af = [1.7, 0.8]; P.ab = [-0.7, 0.6]; break;
    case 'jatk': P.lean = -0.25; P.lf = [1.55, 0.05]; P.lb = [0.2, 1.7]; P.af = [0.5, 1.3]; P.ab = [-0.9, 0.6]; break;
    case 'atk1': k = ext(t, 4, 11); P.lean = 0.12 * k; P.af = [0.7 + 0.9 * k, 1.6 * (1 - k)]; P.ab = [0.4, 1.8]; P.lf = [0.38, 0.1]; P.lb = [-0.38, 0.1]; break;
    case 'atk2': k = ext(t, 4, 11); P.lean = 0.18 * k; P.ab = [0.4 + 1.25 * k, 1.6 * (1 - k)]; P.af = [0.6, 1.8]; P.lf = [0.38, 0.1]; P.lb = [-0.42, 0.1]; break;
    case 'atk3': k = ext(t, 5, 15); P.lean = -0.28 * k; P.lf = [0.2 + 1.45 * k, 1.3 * (1 - k)]; P.lb = [-0.12, 0.1]; P.af = [0.7, 1.6]; P.ab = [-0.6, 1]; break;
    case 'swing': k = ext(t, 5, 13); P.lean = 0.2 * k; P.af = [2.9 - 1.9 * k, 0.25]; P.ab = [0.3, 1.5]; P.lf = [0.4, 0.1]; P.lb = [-0.4, 0.1]; break;
    case 'dash': P.lean = 0.5; P.af = [1.45, 0.15]; P.ab = [1.2, 0.4]; P.lf = [0.75, 0.6]; P.lb = [-0.65, 0.4]; break;
    case 'block': P.af = [1.15, 2.4]; P.ab = [0.95, 2.4]; P.lean = -0.06; P.lf = [0.3, 0.3]; P.lb = [-0.32, 0.2]; P.bob = 2; break;
    case 'hurt': P.lean = -0.38; P.af = [-0.4, 0.6]; P.ab = [-0.7, 0.5]; P.head = -0.35; P.lf = [0.25, 0.2]; P.lb = [-0.3, 0.1]; break;
    case 'fall': P.rot = Math.min(1.55, t * 0.09); P.af = [-1.3, 0.3]; P.ab = [-1.7, 0.3]; P.lf = [0.7, 0.5]; P.lb = [0.35, 0.6]; break;
    case 'down': case 'dead': P.rot = Math.PI / 2; P.af = [-2.4, 0.1]; P.ab = [-2.6, 0.2]; P.lf = [0.15, 0.1]; P.lb = [-0.1, 0.2]; break;
    case 'rise': P.lean = 0.45; P.lf = [1.0, 1.9]; P.lb = [-0.2, 1.3]; P.af = [0.7, 1]; P.ab = [0.3, 1]; P.bob = 9; break;
    case 'cast': k = ext(t, 4, 14); P.af = [0.8 + 0.85 * k, 0.6 * (1 - k)]; P.ab = [0.6 + 0.95 * k, 0.7 * (1 - k)]; P.lf = [0.48, 0.1]; P.lb = [-0.48, 0.15]; P.lean = 0.12 * k; break;
    case 'upper': P.af = [3.05, 0.1]; P.ab = [0.3, 1.5]; P.lf = [0.25, 0.2]; P.lb = [-0.4, 0.9]; P.lean = -0.1; break;
    case 'throw': k = ext(t, 3, 10); P.af = [2.7 - 1.7 * k, 0.3]; P.ab = [0.2, 1.2]; P.lean = 0.22 * k; P.lf = [0.42, 0.1]; P.lb = [-0.42, 0.1]; break;
    case 'victory': s = Math.sin(t * 0.15); P.af = [3.0, 0.2 + s * 0.2]; P.ab = [2.7, 0.3]; P.bob = -Math.abs(s) * 4; P.lf = [0.2, 0.1]; P.lb = [-0.2, 0.1]; break;
    case 'frozen': P.af = [0.9, 1.0]; P.ab = [0.4, 1.4]; P.lean = -0.1; break;
    case 'roll': s = t % 4; P.lean = 1.05; P.bob = 16; P.lf = [1.3, 2.2]; P.lb = [0.9, 2.3]; P.af = [1.9 + s * 0.2, 1.6]; P.ab = [1.7, 1.7]; P.head = 0.5; break;
    case 'grab': P.lean = 0.12; P.af = [1.55, 0.45]; P.ab = [1.35, 0.6]; P.lf = [0.38, 0.1]; P.lb = [-0.38, 0.1]; break;
    case 'captive': P.lean = 0.15; P.bob = 13; P.af = [-0.5, 1.9]; P.ab = [-0.7, 1.9]; P.lf = [1.2, 2.3]; P.lb = [0.2, 2.1]; P.head = 0.25 + Math.sin(t * 0.05) * 0.1; break;
  }
  return P;
}

/* ---------- Rig ---------- */
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
}
function drawRig(c, d, P, x, y, face, s, o) {
  o = o || {};
  if (d.kind === 'robot') return drawRobot(c, d, P, x, y, face, s, o);
  const col = k => o.flash ? '#ffffff' : o.frozen ? shade(d[k] || '#888888', 0.55) : (d[k] || '#888888');
  const top = d.body === 'suit' || d.body === 'blazer' ? (d.jacket || d.shirt) : d.shirt;
  const sleeve = o.flash ? '#fff' : o.frozen ? shade(top, 0.55) : top;
  c.save(); c.translate(x, y); c.scale(face * s, s);
  if (o.alpha !== undefined) c.globalAlpha = o.alpha;
  if (P.rot) { c.translate(0, -7 * Math.min(1, P.rot)); c.rotate(-P.rot); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  const hipY = -53 + (P.bob || 0), L = P.lean || 0;
  const shX = Math.sin(L) * 32, shY = hipY - Math.cos(L) * 32;
  const limb = (jx, jy, ang, bend, l1, l2, cl, wd, sign, end) => {
    const ex = jx + Math.sin(ang) * l1, ey = jy + Math.cos(ang) * l1, a2 = ang + sign * bend;
    const hx = ex + Math.sin(a2) * l2, hy = ey + Math.cos(a2) * l2;
    c.strokeStyle = INK; c.lineWidth = wd + 4; c.beginPath(); c.moveTo(jx, jy); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke();
    c.strokeStyle = cl; c.lineWidth = wd; c.beginPath(); c.moveTo(jx, jy); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke();
    if (end) end(hx, hy, a2);
  };
  const hand = (hx, hy) => { c.fillStyle = col('skin'); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(hx, hy, 4.5, 0, 7); c.fill(); c.stroke(); };
  const foot = (hx, hy, a2) => { c.save(); c.translate(hx, hy); c.rotate(-a2 * 0.4); c.fillStyle = col('shoe'); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(4, 1, 8, 4.2, 0, 0, 7); c.fill(); c.stroke(); c.restore(); };
  const dark = h => o.flash ? '#e8e8e8' : shade(h, -0.25);
  // hinten
  limb(shX - 2, shY + 5, P.ab[0], P.ab[1], 18, 18, dark(sleeve), 5.5, 1, (hx, hy) => { hand(hx, hy); if (d.prop && !o.held) drawProp(c, d.prop, hx, hy); });
  limb(-3, hipY, P.lb[0], P.lb[1], 27, 27, dark(col('pants')), 7, -1, foot);
  limb(3, hipY, P.lf[0], P.lf[1], 27, 27, col('pants'), 7, -1, foot);
  // Torso
  c.save(); c.translate(0, hipY); c.rotate(L);
  const tw = d.belly ? 26 : 16, tl = d.body === 'labcoat' ? 14 : 3;
  if (d.body === 'hoodie') { c.fillStyle = shade(col('shirt'), -0.15); c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(-6, -33, 8, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = d.body === 'labcoat' ? (o.flash ? '#fff' : '#fbfbf6') : sleeve; c.strokeStyle = INK; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(-tw / 2 - 3, -33); c.quadraticCurveTo(-tw / 2 - 2, -37, -tw / 2 + 3, -37); c.lineTo(tw / 2 - 1, -37); c.quadraticCurveTo(tw / 2 + 4, -37, tw / 2 + 4, -32); c.lineTo(tw / 2 - 1, tl); c.lineTo(-tw / 2 + 2, tl); c.closePath(); c.fill(); c.stroke();
  if (d.body === 'labcoat') { c.fillStyle = col('shirt') === '#f4f4f0' ? '#3a6ea5' : col('shirt'); c.fillStyle = '#3a6ea5'; c.fillRect(1, -34, tw / 2 - 2, 12); }
  if (d.body === 'suit' || d.body === 'blazer') {
    c.fillStyle = o.flash ? '#fff' : (d.jacket ? col('shirt') : '#f1f5f9'); c.beginPath(); c.moveTo(2, -36); c.lineTo(tw / 2, -36); c.lineTo(tw / 2 - 1, -24); c.closePath(); c.fill();
    if (d.tie) { c.fillStyle = o.flash ? '#fff' : d.tie; c.beginPath(); c.moveTo(tw / 2 - 3, -35); c.lineTo(tw / 2 + 1, -35); c.lineTo(tw / 2, -16); c.lineTo(tw / 2 - 4, -19); c.closePath(); c.fill(); }
  }
  if (d.body === 'shirt' && d.tie) { c.fillStyle = o.flash ? '#fff' : d.tie; c.fillRect(tw / 2 - 4, -35, 4, 20); }
  if (d.body === 'vest') { c.fillStyle = o.flash ? '#fff' : '#ff7a1a'; c.fillRect(-tw / 2 + 2, -30, tw - 4, 5); c.fillStyle = '#e5e7eb'; c.fillRect(-tw / 2 + 2, -18, tw - 4, 3); }
  if (d.body === 'cardigan') { c.fillStyle = o.flash ? '#fff' : '#fde68a'; c.fillRect(tw / 2 - 6, -36, 4, 36); }
  if (d.body === 'polo') { c.fillStyle = o.flash ? '#fff' : shade(d.shirt, -0.2); c.fillRect(-tw / 2 + 1, -37, tw - 2, 5); }
  if (d.body === 'turtleneck') { c.fillStyle = sleeve; rr(c, -6, -42, 12, 8, 3); c.fill(); }
  if (d.logo && !o.flash) { c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '700 9px Rubik, sans-serif'; c.textAlign = 'center'; c.fillText(d.logo, 3, -19); }
  if (d.lanyard) { c.strokeStyle = '#2563eb'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-3, -36); c.lineTo(5, -18); c.lineTo(8, -36); c.stroke(); c.fillStyle = '#fff'; c.fillRect(2, -19, 7, 9); }
  c.fillStyle = INK; c.fillRect(-tw / 2 + 1, -3, tw - 2, 3);
  c.restore();
  // Kopf
  const hx = Math.sin(L) * 45, hy = hipY - Math.cos(L) * 45;
  c.save(); c.translate(hx, hy); c.rotate(L * 0.6 + (P.head || 0)); c.scale(1.05, 1.05); drawHeadAt(c, d, col, o); c.restore();
  // vorne
  limb(shX + 2, shY + 5, P.af[0], P.af[1], 18, 18, sleeve, 5.5, 1, (hx2, hy2, a2) => { if (o.held) drawItem(c, o.held, hx2 + 2, hy2, a2 - 1.2, 0.8); hand(hx2, hy2); });
  c.restore();
}
/* ---------- KI-Roboter (Formen nach dem Figurenentwurf, als Path2D) ---------- */
const PATHS = {};
const PX = d => PATHS[d] || (PATHS[d] = new Path2D(d));
function robotCols(d, o) {
  const t = h => o.flash ? '#ffffff' : o.frozen ? shade(h, 0.55) : h;
  return { m: t(d.main), g: t(d.glow), j: t(d.joint || '#1f2430'), k: o.flash ? '#e5e7eb' : '#0b0f14', dk: t(shade(d.main, -0.3)), a: t(d.accent || d.glow) };
}
function rFill(c, path, fill, stroke, sw) { const p = PX(path); c.fillStyle = fill; c.fill(p); if (stroke) { c.strokeStyle = stroke; c.lineWidth = sw || 3; c.stroke(p); } }
function rLine(c, path, stroke, sw) { c.strokeStyle = stroke; c.lineWidth = sw; c.stroke(PX(path)); }
function rCirc(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function rEll(c, x, y, rx, ry, fill) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
function rRect(c, x, y, w, h, r, fill) { c.fillStyle = fill; rr(c, x, y, w, h, r); c.fill(); }
function rText(c, t, x, y, size, fill, font) { c.fillStyle = fill; c.font = `700 ${size}px ${font || 'Rubik, sans-serif'}`; c.textAlign = 'center'; c.fillText(t, x, y); }
/* Kopf in SVG-Koordinaten (Mitte 80/38) */
function robotHead(c, d, o) {
  const C = robotCols(d, o), m = C.m, g = C.g, k = C.k, dk = C.dk, I = INK;
  switch (d.head) {
    case 'bubble': rFill(c, 'M56 18 Q56 10 64 10 L98 10 Q106 10 106 18 L106 50 Q106 58 98 58 L78 58 L68 68 L69 58 L64 58 Q56 58 56 50Z', m, I); rRect(c, 61, 16, 40, 34, 6, k); for (const x of [71, 81, 91]) rCirc(c, x, 33 + (d.id === 'chatbot' ? Math.sin(Date.now() / 150 + x) * 1.5 : 0), 3.5, g); break;
    case 'dome': rCirc(c, 80, 38, 22, m); c.strokeStyle = I; c.lineWidth = 3; c.beginPath(); c.arc(80, 38, 22, 0, 7); c.stroke(); rFill(c, 'M60 34 L100 34 L98 46 L62 46Z', k); rFill(c, 'M64 38 L96 38 L95 43 L65 43Z', g); break;
    case 'screen': rRect(c, 56, 14, 48, 42, 7, m); c.strokeStyle = I; c.lineWidth = 3; rr(c, 56, 14, 48, 42, 7); c.stroke(); rRect(c, 61, 19, 38, 31, 4, k);
      if (d.screen === 'code') rText(c, '{ }', 80, 41, 16, g, 'monospace');
      else if (d.screen === 'cv') { rRect(c, 66, 23, 28, 23, 2, g); rCirc(c, 73, 30, 3, dk); rLine(c, 'M79 28 L90 28 M79 32 L88 32 M69 38 L90 38 M69 42 L86 42', dk, 1.6); }
      else if (d.screen === 'smile') { c.lineCap = 'round'; rLine(c, 'M68 30 Q71 26 74 30 M86 30 Q89 26 92 30 M70 39 Q80 47 90 39', g, 2.4); }
      else { rRect(c, 70, 30, 5, 7, 0, g); rRect(c, 85, 30, 5, 7, 0, g); }
      rRect(c, 74, 56, 12, 6, 0, dk); break;
    case 'box': rRect(c, 60, 16, 40, 40, 5, m); c.strokeStyle = I; c.lineWidth = 3; rr(c, 60, 16, 40, 40, 5); c.stroke(); rRect(c, 65, 27, 30, 9, 2, k); rRect(c, 68, 29, 7, 5, 0, g); rRect(c, 85, 29, 7, 5, 0, g); rLine(c, 'M68 44 L92 44 M68 48 L92 48', dk, 2); break;
    case 'lens': rEll(c, 80, 38, 20, 22, m); c.strokeStyle = I; c.lineWidth = 3; c.beginPath(); c.ellipse(80, 38, 20, 22, 0, 0, 7); c.stroke(); rCirc(c, 82, 38, 11, k); rCirc(c, 82, 38, 6.5, g); rCirc(c, 84, 36, 2, '#fff'); break;
    case 'shield': rFill(c, 'M58 20 Q80 6 102 20 L100 48 Q80 66 60 48Z', m, I); rFill(c, 'M62 34 L98 34 L97 39 L63 39Z', k); rLine(c, 'M66 36 L94 36', g, 2.4); rLine(c, 'M80 8 L80 28', g, 4); break;
    case 'camera': rRect(c, 55, 20, 50, 34, 6, m); c.strokeStyle = I; c.lineWidth = 3; rr(c, 55, 20, 50, 34, 6); c.stroke(); rRect(c, 62, 14, 16, 8, 2, dk); rCirc(c, 82, 37, 12, k); rCirc(c, 82, 37, 7, g); rCirc(c, 85, 34, 2.2, '#fff'); rRect(c, 95, 24, 6, 4, 0, '#fde047'); break;
    case 'mask': rEll(c, 80, 40, 19.5, 23, o.flash ? '#fff' : '#e9d5c4'); c.strokeStyle = I; c.lineWidth = 3; c.beginPath(); c.ellipse(80, 40, 19.5, 23, 0, 0, 7); c.stroke(); rFill(c, 'M80 17 C92 17 100 28 100 40 C100 54 92 63 80 63Z', m); rEll(c, 73, 42, 2.2, 2.8, '#1b1b1b'); rCirc(c, 87, 42, 3.2, g); c.setLineDash([3, 3]); rLine(c, 'M80 17 L80 63', g, 1.4); c.setLineDash([]); rLine(c, 'M74 55 Q78 57 80 56', '#7a2e22', 1.8); rFill(c, 'M61 34 C60 18 74 12 80 13 L80 24 C72 24 66 28 61 34Z', '#5b3a1e'); break;
    case 'hex': rFill(c, 'M80 14 L102 26 L102 50 L80 62 L58 50 L58 26Z', m, I); rFill(c, 'M66 34 L94 34 L94 42 L66 42Z', k); rCirc(c, 73, 38, 2.8, g); rCirc(c, 87, 38, 2.8, g); rLine(c, 'M80 14 L80 6', dk, 2.5); rCirc(c, 80, 5, 3, g); break;
    case 'brain': rFill(c, 'M58 44 C56 18 104 18 102 44 L98 56 L62 56Z', m, I); rFill(c, 'M60 40 C60 16 100 16 100 40', 'rgba(160,200,255,.35)'); rFill(c, 'M68 34 C66 26 74 22 78 26 C80 20 90 22 89 28 C96 28 95 36 90 37 C90 42 82 42 80 38 C76 42 68 40 68 34Z', '#f9a8d4'); rLine(c, 'M73 32 Q77 30 79 33 M83 29 Q86 32 89 31', '#db2777', 1.2); rRect(c, 66, 46, 28, 5, 2, g); break;
    case 'visor': rFill(c, 'M60 40 C58 18 102 18 100 40 L100 50 Q80 62 60 50Z', m, I); rFill(c, 'M58 34 L104 30 L102 42 L60 44Z', k); rFill(c, 'M62 36 L100 33 L99 39 L63 41Z', g); break;
    default: rCirc(c, 80, 38, 20, m);
  }
}
function robotBack(c, d, C, t) {
  const x = d.extras || [], g = C.g, m = C.m;
  if (x.includes('cape')) rFill(c, 'M58 74 C40 120 42 180 36 226 L80 212 L124 226 C118 180 120 120 102 74Z', shade(d.main, -0.15), INK);
  if (x.includes('wings')) { c.globalAlpha *= 0.55; rFill(c, 'M60 84 L14 54 L24 96 L8 110 L50 116Z M100 84 L146 54 L136 96 L152 110 L110 116Z', g); c.globalAlpha /= 0.55; }
  if (x.includes('batwings')) { c.save(); c.translate(80, 90); c.scale(1, 1 + Math.sin(t * 0.2) * 0.12); c.translate(-80, -90); rFill(c, 'M60 82 C30 60 6 66 -6 92 C8 90 14 100 12 110 C24 102 34 110 34 122 C42 110 52 112 58 118Z M100 82 C130 60 154 66 166 92 C152 90 146 100 148 110 C136 102 126 110 126 122 C118 110 108 112 102 118Z', shade(d.main, -0.1), INK); c.restore(); }
  if (x.includes('spider')) { c.lineCap = 'round'; rLine(c, 'M66 100 L36 88 L22 120 M94 100 L124 88 L138 120 M66 112 L40 124 L30 156 M94 112 L120 124 L130 156', shade(d.main, -0.35), 5); }
  if (x.includes('cables')) { c.setLineDash([6, 4]); c.lineDashOffset = -t; rLine(c, 'M62 90 C30 100 40 150 18 170 M98 90 C130 100 120 150 142 168', g, 2.4); c.setLineDash([]); }
}
function robotFront(c, d, C, t) {
  const x = d.extras || [], g = C.g, m = C.m;
  if (x.includes('tie')) { rFill(c, 'M80 74 L76 84 L80 118 L84 84Z', '#e11d48'); }
  if (x.includes('lanyard')) { rLine(c, 'M70 74 L80 100 L90 74', '#a21caf', 2.2); rRect(c, 73, 100, 14, 18, 2, '#fdf4ff'); rRect(c, 76, 104, 8, 5, 0, '#a21caf'); }
  if (x.includes('pads')) rFill(c, 'M46 74 Q56 64 66 74 L64 88 L46 88Z M94 74 Q104 64 114 74 L114 88 L96 88Z', shade(d.main, 0.12), C.a, 2);
  if (x.includes('belly')) { rEll(c, 80, 118, 27, 24, shade(d.main, 0.08)); rRect(c, 60, 106, 40, 22, 4, '#0b0f14'); rText(c, 'CR ' + (4711 + Math.floor(t / 40) % 9), 80, 121, 9, g); }
  if (x.includes('glitch') && Math.floor(t / 6) % 3) { c.globalAlpha *= 0.7; rRect(c, 54 + (t % 7), 60, 22, 5, 0, g); rRect(c, 92 - (t % 5), 122, 26, 4, 0, '#22d3ee'); c.globalAlpha /= 0.7; }
}
function robotFloat(c, d, C, t) { // schwebende Teile in Kopfnähe (SVG-Koordinaten)
  const x = d.extras || [], g = C.g;
  if (x.includes('antenna')) { rLine(c, 'M94 18 L104 0', C.dk, 2.4); rCirc(c, 104, 0, 4, t % 40 < 20 ? g : C.dk); }
  if (x.includes('halo')) { c.strokeStyle = g; c.lineWidth = 3; c.beginPath(); c.ellipse(80, 4 + Math.sin(t * 0.08) * 2, 30, 7, 0, 0, 7); c.stroke(); }
  if (x.includes('drones')) for (let i = 0; i < 3; i++) { const a = t * 0.05 + i * 2.1, dx = 80 + Math.cos(a) * 62, dy = 40 + Math.sin(a) * 20; rEll(c, dx, dy, 10, 4.5, shade(d.main, -0.1)); rCirc(c, dx, dy, 2.3, g); if (d.droneGlyph) rText(c, d.droneGlyph, dx, dy - 8, 12, g); }
  if (x.includes('hands')) for (let i = 0; i < 2; i++) { c.save(); c.translate(i ? 18 : 140, 60 + i * 40 + Math.sin(t * 0.07 + i) * 6); c.globalAlpha *= 0.85; c.fillStyle = g; c.beginPath(); for (let f = 0; f < 6; f++) { c.rect(-9 + f * 3.2, -14 + Math.abs(2.5 - f) * 2, 2.4, 12); } c.fill(); rEll(c, -1, 2, 10, 8, g); c.restore(); }
  if (x.includes('icebeam')) { c.globalAlpha *= 0.7; rFill(c, 'M104 92 L156 80 L156 104Z', '#a5f3fc'); c.globalAlpha /= 0.7; }
}
function drawRobot(c, d, P, x, y, face, s, o) {
  const C = robotCols(d, o), t = (o.t !== undefined ? o.t : Date.now() / 16) | 0, bulk = (d.extras || []).includes('bulk');
  c.save(); c.translate(x, y); c.scale(face * s, s);
  if (o.alpha !== undefined) c.globalAlpha = o.alpha;
  if (P.rot) { c.translate(0, -7 * Math.min(1, P.rot)); c.rotate(-P.rot); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  const hipY = -53 + (P.bob || 0), L = P.lean || 0, shX = Math.sin(L) * 32, shY = hipY - Math.cos(L) * 32, wd = bulk ? 9 : 6.5;
  const limb = (jx, jy, ang, bend, l1, l2, cl, sign, end) => {
    const ex = jx + Math.sin(ang) * l1, ey = jy + Math.cos(ang) * l1, a2 = ang + sign * bend, hx = ex + Math.sin(a2) * l2, hy = ey + Math.cos(a2) * l2;
    c.strokeStyle = INK; c.lineWidth = wd + 4; c.beginPath(); c.moveTo(jx, jy); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke();
    c.strokeStyle = cl; c.lineWidth = wd; c.beginPath(); c.moveTo(jx, jy); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke();
    rCirc(c, ex, ey, wd * 0.55, C.j); if (end) end(hx, hy, a2);
  };
  const hand = (hx, hy) => { rCirc(c, hx, hy, 4.6, C.j); rCirc(c, hx, hy, 2.2, C.g); };
  const foot = (hx, hy, a2) => { c.save(); c.translate(hx, hy); c.rotate(-a2 * 0.4); c.fillStyle = C.dk; c.strokeStyle = INK; c.lineWidth = 2; rr(c, -5, -3, 15, 7, 2); c.fill(); c.stroke(); c.restore(); };
  const back = shade(d.main, -0.2), backC = o.flash ? '#e8e8e8' : o.frozen ? shade(back, 0.55) : back;
  // Rücken-Extras im Rumpfraum
  c.save(); c.translate(0, hipY); c.rotate(L); c.scale(0.6, 0.6); c.translate(-80, -138); robotBack(c, d, C, t); c.restore();
  limb(shX - 2, shY + 5, P.ab[0], P.ab[1], 18, 18, backC, 1, hand);
  limb(-3, hipY, P.lb[0], P.lb[1], 27, 27, backC, -1, foot);
  limb(3, hipY, P.lf[0], P.lf[1], 27, 27, C.m, -1, foot);
  // Rumpf
  c.save(); c.translate(0, hipY); c.rotate(L);
  const tw = bulk ? 26 : 18;
  c.fillStyle = C.m; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-tw / 2 - 3, -33); c.quadraticCurveTo(-tw / 2 - 2, -38, -tw / 2 + 3, -38); c.lineTo(tw / 2 - 1, -38); c.quadraticCurveTo(tw / 2 + 5, -38, tw / 2 + 5, -32); c.lineTo(tw / 2 - 1, 0); c.lineTo(-tw / 2 + 2, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.moveTo(tw / 2 - 5, -38); c.lineTo(tw / 2 + 5, -32); c.lineTo(tw / 2 - 1, 0); c.lineTo(tw / 2 - 6, 0); c.fill();
  if (d.chest && !o.flash) { const cw = Math.max(9, d.chest.length * 3.2 + 3); rRect(c, 3 - cw / 2, -31, cw, 12, 2.5, '#0b0f14'); rText(c, d.chest, 3, -22, d.chest.length > 4 ? 5.5 : d.chest.length > 2 ? 6.5 : 8.5, C.g); }
  rRect(c, -tw / 2 + 1, -3, tw - 1, 5, 2, C.j); rRect(c, -1, -2, 7, 3, 1, C.g);
  c.save(); c.scale(0.6, 0.6); c.translate(-80, -138); robotFront(c, d, C, t); c.restore();
  c.restore();
  // Kopf
  const hx = Math.sin(L) * 45, hy = hipY - Math.cos(L) * 45;
  c.save(); c.translate(hx, hy); c.rotate(L * 0.6 + (P.head || 0)); c.scale(0.5, 0.5); c.translate(-80, -38); robotHead(c, d, o); robotFloat(c, d, C, t); c.restore();
  limb(shX + 2, shY + 5, P.af[0], P.af[1], 18, 18, C.m, 1, (hx2, hy2, a2) => { if (o.held) drawItem(c, o.held, hx2 + 2, hy2, a2 - 1.2, 0.8); hand(hx2, hy2); });
  c.restore();
}

function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function drawHeadAt(c, d, col, o) {
  const f = d.face || [], hc = o.flash ? '#fff' : d.hairCol;
  c.lineWidth = 2.5; c.strokeStyle = INK;
  if (d.hair === 'long') { c.fillStyle = hc; c.beginPath(); c.ellipse(-5, 6, 9, 15, 0.2, 0, 7); c.fill(); c.stroke(); }
  if (d.hair === 'bun') { c.fillStyle = hc; c.beginPath(); c.arc(-9, -9, 6, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = col('skin'); c.beginPath(); c.arc(0, 0, 11.5, 0, 7); c.fill(); c.stroke();
  c.fillStyle = hc;
  const hairTop = (back) => { c.beginPath(); c.arc(0, 0, 11.5, Math.PI * 1.02, Math.PI * 1.95); c.lineTo(3, -6); c.quadraticCurveTo(-4, -3, -11.5 + back, 3); c.closePath(); c.fill(); };
  switch (d.hair) {
    case 'short': case 'bob': case 'long': case 'bun': case 'side': hairTop(d.hair === 'bob' ? 0 : 1); if (d.hair === 'bob') { c.fillRect(-12, -4, 6, 14); } if (d.hair === 'side') { c.beginPath(); c.moveTo(-6, -11); c.quadraticCurveTo(10, -14, 12, 0); c.lineTo(5, -6); c.fill(); } break;
    case 'spiky': c.beginPath(); c.moveTo(-12, 2); for (let i = 0; i < 6; i++) { const a = Math.PI * (1.0 + i * 0.17); c.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); c.lineTo(Math.cos(a + 0.09) * 10, Math.sin(a + 0.09) * 10); } c.lineTo(6, -6); c.closePath(); c.fill(); c.stroke(); break;
    case 'slick': c.beginPath(); c.arc(0, -1, 12, Math.PI * 1.05, Math.PI * 1.9); c.quadraticCurveTo(0, -8, -12, 1); c.fill(); break;
    case 'grey': c.beginPath(); c.arc(-3, 0, 11, Math.PI * 0.55, Math.PI * 1.2); c.lineTo(-2, -3); c.closePath(); c.fill(); break;
    case 'bald': c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-2, -7, 5, 2.5, -0.3, 0, 7); c.fill(); c.fillStyle = hc; c.beginPath(); c.arc(-4, 2, 9, Math.PI * 0.6, Math.PI * 1.1); c.lineTo(-3, 2); c.fill(); break;
  }
  if (d.hat === 'cap') { c.fillStyle = o.flash ? '#fff' : d.hatCol; c.beginPath(); c.arc(0, -2, 12, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.fillRect(4, -5, 12, 4); c.strokeRect(4, -5, 12, 4); }
  if (d.hat === 'beanie') { c.fillStyle = o.flash ? '#fff' : d.hatCol; c.beginPath(); c.arc(0, -3, 12.5, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#c8102e'; c.fillRect(-12.5, -6, 25, 4); }
  // Gesicht
  c.fillStyle = INK;
  if (f.includes('sunglasses')) { c.fillRect(1, -5, 11, 5); c.fillRect(-6, -4, 8, 1.5); }
  else { c.beginPath(); c.arc(6, -2, 1.7, 0, 7); c.fill(); }
  if (f.includes('glasses')) { c.strokeStyle = INK; c.lineWidth = 1.6; c.strokeRect(2.5, -5.5, 8, 6); c.beginPath(); c.moveTo(2.5, -3); c.lineTo(-6, -3); c.stroke(); }
  if (f.includes('angry')) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(2, -8.5); c.lineTo(10, -5.5); c.stroke(); }
  if (f.includes('beard')) { c.fillStyle = hc; c.beginPath(); c.arc(1, 2, 11, 0.1, Math.PI * 0.85); c.lineTo(-6, 4); c.quadraticCurveTo(4, 9, 10, 1); c.fill(); }
  if (f.includes('mustache')) { c.fillStyle = hc; c.beginPath(); c.ellipse(7, 3.5, 4.5, 1.8, 0, 0, 7); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath();
  if (f.includes('smile')) c.arc(6, 3, 4, 0.3, 1.6); else { c.moveTo(5, 6); c.lineTo(9.5, 5.5); }
  c.stroke();
  if (f.includes('headphones') || f.includes('headset')) {
    c.strokeStyle = '#26262e'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 13.5, Math.PI * 1.15, Math.PI * 1.9); c.stroke();
    c.fillStyle = '#26262e'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(-3, 0, 4, 5.5, 0, 0, 7); c.fill(); c.stroke(); if (!f.includes('headset')) { c.fillStyle = '#e11d48'; c.beginPath(); c.arc(-3, 0, 2, 0, 7); c.fill(); }
    if (f.includes('headset')) { c.strokeStyle = '#26262e'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-3, 4); c.quadraticCurveTo(2, 10, 9, 7); c.stroke(); }
  }
}
function drawProp(c, p, x, y) {
  c.save(); c.translate(x, y); c.strokeStyle = INK; c.lineWidth = 1.6;
  if (p === 'phone') { c.fillStyle = '#111'; rr(c, -3, -9, 7, 12, 2); c.fill(); c.fillStyle = '#60a5fa'; c.fillRect(-2, -7, 5, 7); }
  if (p === 'clipboard') { c.fillStyle = '#a16207'; c.fillRect(-2, -4, 13, 17); c.strokeRect(-2, -4, 13, 17); c.fillStyle = '#fff'; c.fillRect(0, -1, 9, 12); c.fillStyle = '#9ca3af'; c.fillRect(1, 2, 7, 1); c.fillRect(1, 5, 7, 1); }
  if (p === 'mic') { c.fillStyle = '#9ca3af'; c.fillRect(-1.5, -12, 3, 10); c.fillStyle = '#1f2937'; c.beginPath(); c.arc(0, -14, 4, 0, 7); c.fill(); }
  c.restore();
}
function drawItem(c, kind, x, y, rot, s) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s || 1, s || 1); c.strokeStyle = INK; c.lineWidth = 2;
  switch (kind) {
    case 'kaffee': c.fillStyle = '#f8fafc'; rr(c, -8, -16, 16, 16, 3); c.fill(); c.stroke(); c.beginPath(); c.arc(9, -8, 4, -1.5, 1.5); c.stroke(); c.fillStyle = '#6b3e1f'; c.fillRect(-6, -14, 12, 3); c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(-2, -20); c.quadraticCurveTo(2, -24, -1, -28); c.stroke(); break;
    case 'mate': c.fillStyle = '#d97706'; rr(c, -5, -26, 10, 26, 3); c.fill(); c.stroke(); c.fillStyle = '#fbbf24'; c.fillRect(-5, -16, 10, 8); c.fillStyle = '#1e3a8a'; c.fillRect(-3, -31, 6, 5); break;
    case 'pizza': c.fillStyle = '#fcd34d'; c.beginPath(); c.moveTo(-13, -2); c.lineTo(13, -2); c.lineTo(0, -22); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#dc2626'; [[-4, -6], [3, -8], [0, -14]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 2.4, 0, 7); c.fill(); }); c.fillStyle = '#b45309'; c.fillRect(-13, -4, 26, 3); break;
    case 'tastatur': c.fillStyle = '#334155'; rr(c, -18, -7, 36, 9, 2); c.fill(); c.stroke(); c.fillStyle = '#e2e8f0'; for (let i = 0; i < 6; i++) c.fillRect(-15 + i * 5.3, -5, 4, 2.5); c.fillStyle = '#f472b6'; c.fillRect(-15, -2, 30, 2); break;
    case 'kuli': c.rotate(-0.6); c.fillStyle = '#1d4ed8'; rr(c, -14, -3, 24, 5, 2); c.fill(); c.stroke(); c.fillStyle = '#e5e7eb'; c.beginPath(); c.moveTo(10, -3); c.lineTo(16, -0.5); c.lineTo(10, 2); c.fill(); c.stroke(); c.fillStyle = '#93c5fd'; c.fillRect(-12, -5, 3, 4); break;
    case 'kabel': c.strokeStyle = '#2563eb'; c.lineWidth = 3; c.beginPath(); c.moveTo(-16, -4); c.bezierCurveTo(-6, -16, 2, 4, 14, -8); c.stroke(); c.strokeStyle = INK; c.lineWidth = 2; c.fillStyle = '#e5e7eb'; c.fillRect(12, -12, 8, 7); c.strokeRect(12, -12, 8, 7); c.fillStyle = '#facc15'; c.fillRect(13, -11, 6, 2); break;
    case 'ente': c.fillStyle = '#facc15'; c.beginPath(); c.ellipse(0, -6, 10, 7, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(6, -14, 5, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(10, -15); c.lineTo(15, -13); c.lineTo(10, -11); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(7, -15, 1.2, 0, 7); c.fill(); break;
    case 'ausweis': c.strokeStyle = '#a21caf'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -24); c.lineTo(0, -14); c.stroke(); c.strokeStyle = INK; c.fillStyle = '#fdf4ff'; rr(c, -8, -15, 16, 20, 2); c.fill(); c.stroke(); c.fillStyle = '#a21caf'; c.fillRect(-5, -11, 10, 6); c.fillStyle = '#94a3b8'; c.fillRect(-5, -2, 10, 2); break;
    case 'karton': c.fillStyle = '#c08a4e'; c.fillRect(-18, -28, 36, 28); c.strokeRect(-18, -28, 36, 28); c.strokeStyle = '#8b5e34'; c.beginPath(); c.moveTo(-18, -20); c.lineTo(18, -20); c.stroke(); c.fillStyle = '#1f2937'; c.font = '700 7px Rubik'; c.textAlign = 'center'; c.fillText('SERVER 2U', 0, -8); c.textAlign = 'left'; break;
    case 'jackett': c.fillStyle = '#2f6b3f'; c.beginPath(); c.moveTo(-15, -2); c.lineTo(-12, -24); c.lineTo(0, -20); c.lineTo(12, -24); c.lineTo(15, -2); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = '700 7px Rubik'; c.textAlign = 'center'; c.fillText('{ }', 0, -9); c.textAlign = 'left'; break;
    case 'eisbug': c.fillStyle = 'rgba(165,243,252,.8)'; c.beginPath(); c.moveTo(0, -24); c.lineTo(10, -10); c.lineTo(0, 2); c.lineTo(-10, -10); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#16a34a'; c.beginPath(); c.ellipse(0, -11, 5, 4, 0, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(4, -11, 2, 0, 7); c.fill(); break;
    case 'arm': c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(-16, -4); c.lineTo(0, -10); c.lineTo(14, -4); c.stroke(); c.strokeStyle = '#94a3b8'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#1f2937'; c.beginPath(); c.arc(0, -10, 4, 0, 7); c.fill(); c.fillStyle = '#facc15'; c.beginPath(); c.arc(16, -4, 4, 0, 7); c.fill(); break;
    case 'monitor': c.fillStyle = '#d6d3c4'; rr(c, -16, -30, 32, 26, 3); c.fill(); c.stroke(); c.fillStyle = '#1e293b'; c.fillRect(-12, -26, 24, 17); c.fillStyle = '#22c55e'; c.font = '700 7px monospace'; c.fillText('C:\\>', -10, -15); c.fillStyle = '#bdb9a8'; c.fillRect(-8, -4, 16, 4); c.strokeRect(-8, -4, 16, 4); break;
  }
  c.restore();
}
function drawPortrait(c, d, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); if (d.kind === 'robot') { c.scale(0.5, 0.5); c.translate(-80, -38); robotHead(c, d, {}); } else drawHeadAt(c, d, k => d[k] || '#888', {}); c.restore(); }

/* ---------- Hintergründe ---------- */
function hash(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function skyline(c, cam, t, sky1, sky2, bcol, lit) {
  const g = c.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, sky1); g.addColorStop(1, sky2); c.fillStyle = g; c.fillRect(0, 0, W, 290);
  const off = cam * 0.25;
  for (let i = Math.floor(off / 70) - 1; i < off / 70 + 16; i++) {
    const x = i * 70 - off, h = 70 + hash(i) * 150, w = 50 + hash(i + 9) * 30;
    c.fillStyle = bcol; c.fillRect(x, 280 - h, w, h);
    c.fillStyle = lit;
    for (let yy = 280 - h + 10; yy < 270; yy += 14) for (let xx = x + 6; xx < x + w - 6; xx += 11) if (hash(xx * 3 + yy) > 0.55) c.fillRect(xx, yy, 5, 7);
  }
}
function floorPersp(c, cam, y0, colA, colB, step, lines) {
  const g = c.createLinearGradient(0, y0, 0, H); g.addColorStop(0, colA); g.addColorStop(1, colB); c.fillStyle = g; c.fillRect(0, y0, W, H - y0);
  c.strokeStyle = lines; c.lineWidth = 1.5; c.beginPath();
  for (let i = Math.floor((cam - 600) / step); i < (cam + W + 600) / step; i++) {
    const xb = i * step - cam; const xt = (xb - W / 2) * 0.62 + W / 2; c.moveTo(xt, y0); c.lineTo(xb, H);
  }
  for (const yy of [y0 + 25, y0 + 60, y0 + 105, y0 + 165, y0 + 240]) { c.moveTo(0, yy); c.lineTo(W, yy); }
  c.stroke();
}
function rep(cam, spacing, phase, fn) { for (let i = Math.floor((cam - 300 - phase) / spacing); i <= (cam + W + 300 - phase) / spacing; i++) fn(i * spacing + phase - cam, i); }
function drawBG(c, idx, cam, t) {
  c.save();
  if (idx === 0) {
    c.fillStyle = '#e9e4d8'; c.fillRect(0, 0, W, 290);
    c.save(); c.beginPath(); rep(cam, 260, 40, x => c.rect(x, 36, 180, 170)); c.clip(); skyline(c, cam, t, '#8fd3ff', '#e0f4ff', '#7b8fa8', '#fef9c3'); c.restore();
    rep(cam, 260, 40, x => { c.strokeStyle = '#5b6472'; c.lineWidth = 6; c.strokeRect(x, 36, 180, 170); c.beginPath(); c.moveTo(x + 90, 36); c.lineTo(x + 90, 206); c.stroke(); });
    rep(cam, 1040, 690, x => { c.fillStyle = '#fff'; c.fillRect(x, 60, 150, 100); c.strokeStyle = '#6b7280'; c.lineWidth = 4; c.strokeRect(x, 60, 150, 100); c.fillStyle = '#1d4ed8'; c.font = '700 15px Rubik, sans-serif'; c.fillText('SPRINT 47', x + 14, 84); c.fillStyle = '#dc2626'; c.fillText('Deadline: GESTERN', x + 14, 108); ['#fde047', '#86efac', '#f9a8d4'].forEach((p, k) => { c.fillStyle = p; c.fillRect(x + 14 + k * 42, 120, 30, 28); }); });
    c.fillStyle = '#b9b2a2'; c.fillRect(0, 270, W, 20);
    floorPersp(c, cam, 290, '#5d6b85', '#3f4a5e', 120, 'rgba(255,255,255,.07)');
    rep(cam, 330, 10, (x, i) => { c.fillStyle = '#c9a77a'; c.fillRect(x, 252, 130, 12); c.fillStyle = '#8b6f4c'; c.fillRect(x + 8, 264, 6, 30); c.fillRect(x + 116, 264, 6, 30);
      c.fillStyle = '#1f2937'; c.fillRect(x + 30, 214, 56, 36); c.fillStyle = hash(i) > 0.4 ? '#38bdf8' : '#0f172a'; c.fillRect(x + 34, 218, 48, 28); c.fillStyle = '#1f2937'; c.fillRect(x + 54, 248, 8, 5);
      c.fillStyle = 'rgba(255,255,255,.6)'; for (let k = 0; k < 3; k++) c.fillRect(x + 38, 222 + k * 7, 10 + hash(i + k) * 30, 3); c.fillStyle = '#fbbf24'; c.fillRect(x + 100, 244, 10, 9); });
    rep(cam, 700, 300, x => { c.fillStyle = '#a3542e'; c.fillRect(x, 250, 28, 34); c.fillStyle = '#16a34a'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + 14 + Math.cos(k * 1.3) * 10, 232 - k * 6, 12, 7, k, 0, 7); c.fill(); } });
  } else if (idx === 1) {
    c.fillStyle = '#f6d3a6'; c.fillRect(0, 0, W, 290); c.fillStyle = '#e0b07a'; c.fillRect(0, 190, W, 100);
    rep(cam, 90, 0, x => { c.fillStyle = 'rgba(0,0,0,.05)'; c.fillRect(x, 190, 3, 100); });
    const posters = [['WIR SIND', 'EINE FAMILIE', '#be185d'], ['PFLICHT-', 'SCHULUNG 9/12', '#0369a1'], ['FEEDBACK IST', 'EIN GESCHENK', '#15803d'], ['OBSTKORB', 'IST BENEFIT', '#b45309']];
    rep(cam, 300, 60, (x, i) => { const p = posters[((i % 4) + 4) % 4]; c.fillStyle = '#fff'; c.fillRect(x, 50, 130, 110); c.strokeStyle = p[2]; c.lineWidth = 6; c.strokeRect(x + 3, 53, 124, 104); c.fillStyle = p[2]; c.font = '17px Bangers, Impact, sans-serif'; c.textAlign = 'center'; c.fillText(p[0], x + 65, 95); c.fillText(p[1], x + 65, 120); c.textAlign = 'left'; });
    rep(cam, 900, 500, x => { c.fillStyle = '#374151'; c.fillRect(x, 170, 60, 100); c.fillStyle = '#9ca3af'; c.fillRect(x + 8, 182, 44, 24); c.fillStyle = '#ef4444'; c.beginPath(); c.arc(x + 30, 225, 5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 9px Rubik'; c.fillText('KAFFEE', x + 10, 198); });
    // Schachbrett
    c.fillStyle = '#e7e5e4'; c.fillRect(0, 290, W, H - 290);
    c.fillStyle = '#a8a29e';
    const rows = [290, 312, 338, 368, 404, 446, 494, 540];
    for (let r = 0; r < rows.length - 1; r++) { const y0 = rows[r], y1 = rows[r + 1], k0 = 0.62 + 0.38 * (y0 - 290) / 250, k1 = 0.62 + 0.38 * (y1 - 290) / 250, st = 80;
      for (let i = Math.floor((cam - 700) / st); i < (cam + W + 700) / st; i++) { if ((i + r) % 2) continue; const xa = i * st - cam, xb = xa + st;
        c.beginPath(); c.moveTo((xa - W / 2) * k0 + W / 2, y0); c.lineTo((xb - W / 2) * k0 + W / 2, y0); c.lineTo((xb - W / 2) * k1 + W / 2, y1); c.lineTo((xa - W / 2) * k1 + W / 2, y1); c.fill(); } }
    rep(cam, 420, 200, x => { c.fillStyle = '#fafaf9'; c.fillRect(x, 262, 120, 10); c.strokeStyle = '#78716c'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 15, 272); c.lineTo(x + 15, 300); c.moveTo(x + 105, 272); c.lineTo(x + 105, 300); c.stroke(); c.fillStyle = '#ef4444'; c.beginPath(); c.arc(x + 40, 258, 6, 0, 7); c.fill(); c.fillStyle = '#facc15'; c.beginPath(); c.arc(x + 54, 259, 5, 0, 7); c.fill(); });
  } else if (idx === 2) {
    c.fillStyle = '#1b2130'; c.fillRect(0, 0, W, 290);
    c.fillStyle = '#2a3346'; rep(cam, 160, 0, x => c.fillRect(x, 0, 10, 30)); c.fillRect(0, 24, W, 10);
    rep(cam, 118, 0, (x, i) => { c.fillStyle = '#2b3345'; c.fillRect(x, 60, 100, 230); c.strokeStyle = '#0b0e15'; c.lineWidth = 3; c.strokeRect(x, 60, 100, 230);
      for (let r = 0; r < 12; r++) { c.fillStyle = '#121722'; c.fillRect(x + 8, 70 + r * 18, 84, 13);
        for (let l = 0; l < 5; l++) { const on = hash(i * 40 + r * 5 + l + Math.floor(t / (8 + l * 3))) > 0.45; c.fillStyle = on ? (l === 4 && hash(i + r) > 0.8 ? '#f43f5e' : '#4ade80') : '#1e293b'; c.fillRect(x + 64 + l * 5, 74 + r * 18, 3, 3); } } });
    rep(cam, 940, 420, x => { c.fillStyle = '#facc15'; c.fillRect(x, 92, 150, 60); c.fillStyle = '#111'; c.font = '20px Bangers, Impact'; c.textAlign = 'center'; c.fillText('ACHTUNG: AUDIT', x + 75, 118); c.font = '700 11px Rubik'; c.fillText('Zutritt nur mit Formular 27b', x + 75, 138); c.textAlign = 'left'; });
    floorPersp(c, cam, 290, '#5b6a82', '#3a4558', 90, 'rgba(10,14,22,.55)');
    c.fillStyle = 'rgba(120,200,255,.07)'; c.fillRect(0, 290, W, 250);
  } else if (idx === 3) {
    skyline(c, cam, t, '#ff8a5b', '#ffd0a1', '#5b2a4a', '#ffe7a0');
    c.fillStyle = '#4b2b22';
    rep(cam, 320, 0, x => { c.fillRect(x, 0, 60, 290); }); c.fillRect(0, 0, W, 28); c.fillRect(0, 230, W, 60);
    rep(cam, 320, 0, x => { c.fillStyle = '#5e372b'; for (let k = 0; k < 3; k++) c.fillRect(x + 8 + k * 17, 40, 10, 180); });
    rep(cam, 960, 380, x => { c.fillStyle = '#7f1d1d'; c.fillRect(x, 40, 240, 60); c.fillStyle = '#fde68a'; c.font = '30px Bangers, Impact'; c.textAlign = 'center'; c.fillText('VISION 2030: KI-FIRST', x + 120, 82); c.textAlign = 'left'; });
    floorPersp(c, cam, 290, '#d6cdbf', '#a89c8a', 160, 'rgba(80,60,40,.18)');
    c.fillStyle = '#9f1239'; c.beginPath(); c.moveTo(W / 2 - 150, 290); c.lineTo(W / 2 + 150, 290); c.lineTo(W / 2 + 240, H); c.lineTo(W / 2 - 240, H); c.fill();
    rep(cam, 640, 120, x => { c.fillStyle = '#3b2016'; c.fillRect(x, 254, 300, 14); c.fillStyle = '#2a160f'; c.fillRect(x + 20, 268, 10, 26); c.fillRect(x + 270, 268, 10, 26); for (let k = 0; k < 5; k++) { c.fillStyle = '#111'; c.fillRect(x + 20 + k * 58, 226, 26, 30); } });
  } else if (idx === 4) {
    // KI-Labor im Keller
    c.fillStyle = '#0d1321'; c.fillRect(0, 0, W, 290);
    c.strokeStyle = '#1f2a44'; c.lineWidth = 8; rep(cam, 200, 0, x => { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 40, 40); c.lineTo(x + 160, 40); c.lineTo(x + 200, 0); c.stroke(); });
    rep(cam, 520, 60, (x, i) => { // Trainings-Cluster mit Lüftern
      c.fillStyle = '#141c2f'; c.fillRect(x, 70, 150, 200); c.strokeStyle = '#2b3a5c'; c.lineWidth = 3; c.strokeRect(x, 70, 150, 200);
      for (let k = 0; k < 4; k++) { const fy = 92 + k * 44; c.strokeStyle = '#334155'; c.beginPath(); c.arc(x + 40, fy + 8, 15, 0, 7); c.stroke(); c.save(); c.translate(x + 40, fy + 8); c.rotate(t * 0.3 + k); c.fillStyle = '#475569'; for (let b = 0; b < 3; b++) { c.rotate(2.09); c.fillRect(-2, -13, 4, 12); } c.restore();
        for (let l = 0; l < 6; l++) { c.fillStyle = hash(i * 31 + k * 7 + l + Math.floor(t / 6)) > 0.5 ? '#22d3ee' : '#0f172a'; c.fillRect(x + 70 + l * 11, fy + 4, 7, 7); } }
      c.fillStyle = '#5eead4'; c.font = '700 10px monospace'; c.fillText('GPU ' + (i & 7) + ' · 99%', x + 70, 262); });
    rep(cam, 980, 300, x => { // Netz-Visualisierung
      c.fillStyle = '#020617'; c.fillRect(x, 60, 280, 150); c.strokeStyle = '#a78bfa'; c.lineWidth = 3; c.strokeRect(x, 60, 280, 150);
      const L = [[4, 40], [6, 100], [6, 160], [2, 220]]; c.lineWidth = 1;
      for (let a = 0; a < 3; a++) for (let p = 0; p < L[a][0]; p++) for (let q = 0; q < L[a + 1][0]; q++) { c.strokeStyle = `rgba(167,139,250,${0.15 + 0.35 * hash(a * 50 + p * 7 + q + Math.floor(t / 20))})`; c.beginPath(); c.moveTo(x + L[a][1], 80 + p * (110 / L[a][0])); c.lineTo(x + L[a + 1][1], 80 + q * (110 / L[a + 1][0])); c.stroke(); }
      for (const [n, xx] of L) for (let p = 0; p < n; p++) { c.fillStyle = '#f0abfc'; c.beginPath(); c.arc(x + xx, 80 + p * (110 / n), 4, 0, 7); c.fill(); }
      c.fillStyle = '#e9d5ff'; c.font = '700 11px monospace'; c.fillText('loss: ' + (0.5 / (1 + (t % 600) / 60)).toFixed(4), x + 12, 202); });
    c.fillStyle = '#1e293b'; c.fillRect(0, 270, W, 20);
    floorPersp(c, cam, 290, '#26324a', '#111827', 100, 'rgba(94,234,212,.12)');
    rep(cam, 360, 40, x => { c.strokeStyle = 'rgba(94,234,212,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 300); c.bezierCurveTo(x + 60, 330, x + 120, 300, x + 200, 340); c.stroke(); });
    c.fillStyle = 'rgba(94,234,212,.05)'; c.fillRect(0, 290, W, 250);
  } else {
    // Überstunden: leeres Büro bei Nacht
    drawBG(c, 0, cam, t);
    c.fillStyle = 'rgba(8,10,30,.62)'; c.fillRect(0, 0, W, H);
    rep(cam, 330, 10, (x, i) => { if (hash(i * 3) > 0.35) { const g = c.createRadialGradient(x + 58, 232, 4, x + 58, 232, 70); g.addColorStop(0, 'rgba(56,189,248,.35)'); g.addColorStop(1, 'rgba(56,189,248,0)'); c.fillStyle = g; c.fillRect(x - 20, 170, 160, 130); } });
    c.fillStyle = '#fde68a'; c.font = '700 13px Rubik, sans-serif'; rep(cam, 900, 600, x => c.fillText('22:47', x, 30));
  }
  c.restore();
}

/* ---------- Spritesheets: alle Figuren werden beim Start in Pixel-Frames gerendert ---------- */
/* Fusion: zwei Helden werden zu einer Figur (Aussehen gemischt, stärkste Werte, Spezialangriffe abwechselnd) */
function fuseDef(A, B) {
  const FP = fusionPair(A, B); if (FP && FP.a !== A.id) { const T = A; A = B; B = T; }
  const name = FP ? FP.name : A.name.slice(0, Math.ceil(A.name.length / 2)) + B.name.slice(Math.floor(B.name.length / 2));
  const boost = s => Object.assign({}, s, s.dmg ? { dmg: Math.round(s.dmg * 1.25) } : {});
  return Object.assign({}, A, { id: 'fusion_' + A.id + '_' + B.id, name, job: 'Full-Stack-Fusion', role: A.role + ' + ' + B.role,
    hp: Math.round((A.hp + B.hp) * 0.7), mp: Math.max(A.mp, B.mp) + 100, spd: Math.max(A.spd, B.spd), pow: Math.max(A.pow, B.pow) * 1.2, mpReg: Math.max(A.mpReg, B.mpReg) * 1.25,
    shirt: B.shirt, pants: B.pants, shoe: B.shoe, hairCol: B.hairCol, logo: '⚡', scale: 1.12,
    face: A.face.concat(B.face.filter(x => x === 'beard' && !A.face.includes(x))),
    sp: (FP && FP.sp ? FP.sp.concat([A.sp[0], B.sp[3]]).slice(0, 5) : [A.sp[0], B.sp[1], A.sp[2], B.sp[3], A.sp[4]]).map(boost), fusion: [A, B], pair: FP ? FP.name : null, aura: FP ? FP.aura : '#fde047', desp: null,
    ...(FP ? FP.extra : {}), quote: '„' + A.quote + '“ und „' + B.quote + '“ – gleichzeitig.', bio: A.name + ' und ' + B.name + ' in einem Körper. Merge ohne Konflikte.' });
}
const ANIMS = [
  ['idle', 4, i => ['idle', i * 20, 0]], ['hold', 4, i => ['hold', i * 20, 0]],
  ['walk', 6, i => ['walk', 0, i * 28.56 / 6]], ['run', 6, i => ['run', 0, i * 20.94 / 6]],
  ['jump', 1], ['jatk', 1],
  ['atk1', 3, i => ['atk1', [2, 6, 14][i]]], ['atk2', 3, i => ['atk2', [2, 6, 14][i]]], ['atk3', 3, i => ['atk3', [2, 8, 17][i]]],
  ['swing', 3, i => ['swing', [2, 7, 15][i]]], ['throw', 3, i => ['throw', [1, 5, 13][i]]], ['cast', 3, i => ['cast', [2, 7, 17][i]]],
  ['dash', 1], ['block', 1], ['hurt', 1], ['fall', 3, i => ['fall', [3, 9, 17][i]]], ['down', 1], ['rise', 1], ['upper', 1],
  ['victory', 4, i => ['victory', i * 10.5, 0]], ['frozen', 1], ['roll', 1], ['grab', 1], ['captive', 1],
];
const ANIM_ROW = {}; ANIMS.forEach((a, i) => ANIM_ROW[a[0]] = i);
const SHEETS = {};
function buildSheet(d) {
  const z = 0.8, s = (d.scale || 1) * z, cw = Math.ceil(180 * s), ch = Math.ceil(170 * s), ax = Math.round(110 * s), ay = Math.round(160 * s);
  const cvs = document.createElement('canvas'); cvs.width = cw * 6; cvs.height = ch * ANIMS.length;
  const c = cvs.getContext('2d');
  ANIMS.forEach(([name, n, fn], r) => { for (let i = 0; i < n; i++) { const [st, t, a] = fn ? fn(i) : [name, 8, 0]; drawRig(c, d, poseFor(st, t, a), i * cw + ax, r * ch + ay, 1, s, {}); } });
  const tint = col => { const t = document.createElement('canvas'); t.width = cvs.width; t.height = cvs.height; const tc = t.getContext('2d'); tc.drawImage(cvs, 0, 0); tc.globalCompositeOperation = 'source-atop'; tc.fillStyle = col; tc.fillRect(0, 0, t.width, t.height); return t; };
  return (SHEETS[d.id] = { cvs, flash: tint('#ffffff'), frozen: tint('rgba(170,225,255,.6)'), cw, ch, ax, ay });
}
function sheetFor(d) { return SHEETS[d.id] || buildSheet(d); }
const SPR_T = { atk1: [4, 12], atk2: [4, 12], atk3: [5, 15], swing: [5, 13], throw: [3, 10], cast: [4, 14], fall: [6, 13] };
function sprIndex(key, t, a) {
  if (key === 'idle' || key === 'hold') return Math.floor(t / 20) % 4;
  if (key === 'victory') return Math.floor(t / 10.5) % 4;
  if (key === 'walk') return Math.floor(((a % 28.56) + 28.56) % 28.56 / 28.56 * 6) % 6;
  if (key === 'run') return Math.floor(((a % 20.94) + 20.94) % 20.94 / 20.94 * 6) % 6;
  const b = SPR_T[key]; if (b) return t < b[0] ? 0 : t < b[1] ? 1 : 2;
  return 0;
}
function drawSprite(c, d, key, t, a, x, y, face, o) {
  // Spiel: dieselben festen Frames wie im Spritesheet, aber live und gestochen scharf gezeichnet
  o = o || {}; const A = ANIMS[ANIM_ROW[key] !== undefined ? ANIM_ROW[key] : 0], i = sprIndex(key, t, a);
  const [st, tt, aa] = A[2] ? A[2](i) : [A[0], 8, 0];
  drawRig(c, d, poseFor(st, tt, aa), x, y, face, (d.scale || 1) * (o.k || 1), o);
}
