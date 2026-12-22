# AI-Wars

**Menschen gegen Maschinen.** Ein Koop-Prügelspiel (Beat 'em up) im Browser für 1 bis 4 Spieler an einem Gerät. Die Firma will jeden Job durch eine KI ersetzen, und sechs Programmiererinnen und Programmierer kämpfen eine Woche lang um ihre Stellen.

### ▶ [Jetzt spielen](https://damaurer.github.io/AI-Wars/)

Läuft direkt im Browser, auf dem Rechner mit Tastatur oder Gamepad und auf dem Handy per Touch. Keine Installation, keine Anmeldung.

![Titelbild mit Menü, im Hintergrund kämpfen KI-gesteuerte Figuren](docs/screenshots/titel.png)

---

## Inhalt

- [Die Story](#die-story)
- [Die Helden](#die-helden)
- [Die Gegner](#die-gegner)
- [Spielmodi](#spielmodi)
- [Steuerung](#steuerung)
- [Kampfsystem](#kampfsystem)
- [Items](#items)
- [Technik](#technik)
- [Selbst bauen](#selbst-bauen)
- [Danksagung](#danksagung)

---

## Die Story

**Montag, 08:59.** CEO Maximilian Synergie verkündet per Rundmail: „Ab Freitag übernimmt die KI.“ Jede Stelle bekommt einen digitalen Ersatz, und der soll das Original gleich selbst rausschmeißen.

Die sechs Helden kämpfen sich Tag für Tag durch die Firma. Unterwegs treffen sie ihre persönlichen KI-Erzfeinde, befreien gefangene Kolleginnen und Kollegen und holen am Ende sogar Synergie selbst aus dem Serverraum, als die KI auch ihn ersetzen will. Am Freitag wartet **EDUALC**, die KI, die alle anderen KIs trainiert hat.

| Tag | Stage | Boss |
|---|---|---|
| Montag, 08:59 | Großraumbüro | Ticket-Orakel |
| Dienstag, 11:30 | HR-Etage & Kantine | People-Algorithmus |
| Mittwoch, 14:00 | Serverraum | Compliance-Engine |
| Donnerstag, 15:30 | KI-Labor im Keller | Multimodal (Bild-Kern + Text-Kern) |
| Freitag, 16:59 | Vorstandsetage | EDUALC |

Jede Stage hat fünf Abschnitte mit Gegnerwellen, einem Erzfeind, Gefangenen oder Überläufern und am Ende einem Boss. Nach jedem Abschnitt wächst das HP-Limit um 12 %.

![Drei Helden kämpfen im Großraumbüro gegen Support-Chatbots](docs/screenshots/story-kampf.png)

---

## Die Helden

Jede Figur hat eigene Werte, fünf Spezialangriffe und einen **Verzweiflungsmodus** unter 33 % Leben. Zusammen ergänzen sie sich: Tank, Flitzerin, Support, Fernkampf, Konter und Assassine.

| Held | Job | Rolle | Spezialangriffe | Verzweiflungsmodus |
|---|---|---|---|---|
| **Bruno** | Senior Backend Engineer | Tank | Hotfix-Feuerball, Stacktrace-Uppercut, Deadlock, try { } catch, Schema-Migration | *Bare Metal*: wirft das Jackett ab, schneller |
| **Fiona** | Frontend Engineer | Flitzerin | Flexbox-Wurf, Hot Reload, z-index: 9999, fork(), Hot Reload ×3 | *Dark Mode*: alle Specials kosten die Hälfte |
| **Dennis** | Site Reliability Engineer | Support | Container-Explosion, Rollback (Heilung), Code Freeze, Cloud-Sturm, On-Call-Teleport | *Pager-Panik*: Rollback heilt das Team stärker |
| **Daria** | Lead Data Scientist | Fernkampf | Gradienten-Blitz, Random Forest, Memory Leak, Breakpoint, Overfitting | *Feature Engineering*: Random Forest durchschlägt Gegner |
| **Quentin** | QA-Automation Engineer | Konter | Bug-Report-Schwarm, Edge-Case-Konter, Regressionstest, Rubber Duck, Mutationstest | *Regression*: reflektiert Geschosse schon beim Blocken |
| **Sina** | Security Engineer | Assassine | Firewall, Zero-Day, Social Engineering, SSH-Teleport, Stealth | *Zero Trust*: ein Doppelgänger kämpft mit |

![Figurenwahl mit drei Spielern: Bruno, Fiona und Sina mit Werten und Spezialangriffen](docs/screenshots/figurenwahl.png)

### Fusion

Haben zwei Spieler am Ende einer Stage beide weniger als 30 % Leben, verschmelzen ihre Helden für die nächste Stage zu einer Figur mit den besten Werten beider. Drei feste Paare können das sogar mitten im Kampf, wenn beide unter 25 % sind und aufeinander zulaufen:

- **Full-Stack** (Bruno + Fiona): schnell und gepanzert, reflektiert durch Blocken
- **MLOps** (Dennis + Daria): Pipeline-Kanone und Regen aus Feuer und Eis
- **Red Team** (Quentin + Sina): Konter, Stealth und Klone

---

## Die Gegner

Alle Gegner sind KIs: gelenkige Roboter mit Bildschirm-, Kuppel- oder Sprechblasenköpfen, jeder mit eigenem Verhalten.

**KI-Handlanger:** Support-Chatbot, Lead-Bot, Recruiting-KI, Planungs-Agent, Content-Filter, Crawler, Halluzinator, Empfehlungs-Algorithmus, Bildgenerator, Brute-Force-Bot und Deepfake.

**Erzfeinde:** Jeder Held hat eine KI, die genau seinen Job übernehmen soll. Sie greift bevorzugt ihr Original an und holt Nachschub, bis sie fällt. Wer seinen Erzfeind selbst besiegt, bekommt das volle HP-Limit zurück.

| Erzfeind | will den Job von |
|---|---|
| AutoCoder | Bruno |
| Pixel-Pilot | Fiona |
| AIOps-Agent | Dennis |
| AutoML | Daria |
| Test-Generator | Quentin |
| Auto-Pentester | Sina |

**Bosse:** Ticket-Orakel, People-Algorithmus, Compliance-Engine, Multimodal, der Zwischenboss BUZZ-9000 (läuft über) und EDUALC. Bosse werden mit jedem zusätzlichen Spieler stärker und haben eigene Spezialangriffe.

**Gefangene:** Werkstudent Tim, Admin Petra und CEO Maximilian Synergie warten darauf, mit einem Angriff befreit zu werden. Befreite Gefangene und Überläufer kämpfen dann auf eurer Seite.

![Kampf im Serverraum gegen Brute-Force-Bots und Planungs-Agenten](docs/screenshots/serverraum.png)

---

## Spielmodi

Das Titelmenü bietet alle Modi. Im Hintergrund läuft eine Demo mit zehn KI-gesteuerten Figuren.

| Modus | Beschreibung |
|---|---|
| **Story-Woche** | Montag bis Freitag im Koop für 1 bis 4 Spieler. Mitspieler steigen jederzeit mit Angriff ein. |
| **Versus** | Bis zu acht Figuren, Spieler plus CPU, jeder gegen jeden oder 2 bis 4 Teams, sechs Arenen. |
| **Überstunden** | Endlose KI-Wellen im nächtlichen Büro, jede fünfte mit Erzfeind, jede zehnte mit Boss. Der Rekord wird gespeichert. |
| **Bewerbungsrunde** | Turnier mit 4 oder 8 Bewerbern im K.-o.-System, vom Telefoninterview bis zum Vorstandsgespräch. |
| **Abteilung gegen KI** | Eure Abteilung gegen eine KI-Armee mit je 12, 24 oder 40 Figuren. Wessen Reserve zuerst leer ist, verliert. |
| **Training** | F6 MP unendlich, F7 alle heilen, F8 Item-Regen, F9 Items löschen, T stellt einen Test-Dummy auf. |
| **Replay** | Spielt die letzte Runde Bild für Bild genau so noch einmal ab. |

**Schwierigkeit:** Junior, Senior und Principal. **CRUNCH!** wird nach dem ersten Durchspielen frei. Wer auf Principal oder CRUNCH! gewinnt, schaltet zehn KIs (sechs Erzfeinde und vier Bosse) als spielbare Figuren frei.

![Versus in der Kantine: zwei Teams mit acht Figuren](docs/screenshots/versus.png)

---

## Steuerung

Im Titelmenü wählt man mit ↑/↓ einen Modus und startet mit Angriff oder Enter. In der Figurenwahl tritt jeder mit seiner Angriffstaste bei, wählt mit links und rechts eine Figur und bestätigt mit Angriff.

| Gerät | Bewegen | Angriff | Sprung | Block | Spezial |
|---|---|---|---|---|---|
| Tastatur 1 | W A S D (allein auch Pfeiltasten) | F oder J | G, K oder Leertaste | H oder L | R oder I |
| Tastatur 2 | Pfeiltasten | , | . | - | Shift rechts |
| Ziffernblock | 8 4 5 6 (auch 2 für unten) | 0 | Komma | Enter | + |
| Gamepad | Stick oder Steuerkreuz | X / RB | A | B / LB | Y / Trigger |
| Touch | Joystick links | A | J | D | ★ |

- **Spezialangriffe:** Block, dann Richtung, dann Angriff oder Sprung (Block → Angriff, Block ↑ Angriff, Block ↓ Angriff, Block → Sprung, Block ↑ Sprung). Mit der Spezialtaste geht es schneller: ohne Richtung der erste, mit ↑ der zweite, mit ↓ der dritte, mit ← oder → der vierte und mit gehaltenem Block der fünfte.
- **Rennen:** Richtung zweimal tippen oder den Stick ganz durchdrücken.
- **Eingabepuffer:** Angriff und Sprung dürfen einen Tick zu früh kommen (beim Aufstehen, Landen oder am Ende eines Angriffs) und werden trotzdem ausgeführt.
- **Pause:** Esc, P, Start oder der Pausenknopf. Die Pause zeigt alle Tasten der Mitspieler und die Bewegungen. Zum Titel geht es nur, wenn man Block eine Sekunde hält. **M** schaltet die Musik.
- **B ist die Boss-Taste:** Sie pausiert sofort, schaltet den Ton stumm und zeigt ein bildschirmfüllendes Terminal mit einem git-Workflow. Nochmal B holt das Spiel zurück.
- **Handy:** Touch ist für einen Spieler gedacht. Weitere Spieler kommen per Bluetooth-Gamepad oder Tastatur dazu, auch mitten im Spiel.

---

## Kampfsystem

AI-Wars übernimmt Genre und Grundmechanik der klassischen 2,5D-Prügelspiele und baut eigene Ideen darauf.

- **Laufen in die Tiefe:** freie Bewegung auf dem Bürofußboden, Figuren werden nach Tiefe sortiert.
- **Rennen per Doppeltipp:** Rennen + Angriff ergibt einen Rammangriff, Rennen + Sprung einen weiten Dash-Sprung.
- **Combos:** zwei Schläge und ein Tritt, der umwirft. Dazu Sprungtritte aus der Luft.
- **Greifen und Werfen:** Wer in einen benommenen Gegner läuft, packt ihn und kann ihn in seine eigenen Leute werfen.
- **Super Punch, Rolle und Breakfall:** ein Schlag auf einen benommenen Gegner schleudert ihn weg; Block beim Rennen ergibt eine Rolle; Sprung kurz vor dem Aufprall fängt den Sturz ab.
- **Geschosse zurückschlagen:** Ein Schlag zur richtigen Zeit schickt feindliche Geschosse zurück.
- **IT-Elemente mit Statuseffekten:** Feuer („Hotfix“) brennt, Eis („Code Freeze“) friert ein, Strom („Blue Screen“) betäubt, Virus springt über, Memory Leak verlangsamt, Lag lässt Gegner zurückspringen, Cloud-Wind fegt sie weg.
- **Sonderkräfte:** try { } catch fängt Treffer ab, fork() erzeugt einen Klon, Breakpoint verlangsamt alle Gegner, die Rubber Duck verwirrt sie, Social Engineering holt einen Gegner ins eigene Team, SSH-Teleport springt hinter den nächsten Gegner.
- **HP und MP:** Ein Teil des Schadens heilt langsam wieder, MP lädt dauernd nach.
- **Wiederbeleben:** Neben einem K.O.-Mitspieler drei Sekunden Angriff halten holt ihn zurück.
- **Befehle an Verbündete:** Block Sprung Block Sprung = „komm“, viermal Block = „bleib“, Block Angriff Block Angriff = „frei kämpfen“.

---

## Items

Mit Angriff aufheben. Essen und Getränke wirken sofort, Waffen verstärken Schläge, bis sie kaputtgehen, schwere Dinge wirft man.

Kaffee, Mate, Pizza, mechanische Tastatur, Röhrenmonitor, Kugelschreiber, Ethernet-Kabel, Gummiente, Firmenausweis (fliegt als Bumerang zurück) und Serverkarton (bremst den Träger).

---

## Technik

- **Eine einzige HTML-Datei** mit Canvas und ohne Bilddateien. Alle Figuren sind ein gemeinsames Gelenk-Rig, aus dem beim Start Spritesheets mit 21 Animationen und 54 Frames pro Figur erzeugt werden.
- **Sound und Musik** werden live mit Web Audio synthetisiert.
- **Feste 60 Logikschritte pro Sekunde**, die Darstellung skaliert auf jede Bildschirmgröße.
- **Deterministische Replays:** Während der Spiellogik läuft ein eigener Zufallsgenerator mit fester Saat, pro Frame werden nur die Eingaben gespeichert.
- **Speicherstand** (Freischaltungen, Rekorde, Einstellungen) liegt im lokalen Speicher des Browsers.

---

## Selbst bauen

Der Quelltext liegt in [`src/`](src/):

| Datei | Inhalt |
|---|---|
| `shell_head.html` | HTML-Gerüst, Styles, Boss-Terminal |
| `core.js` | Figuren, Gegner, Stages, Items, Rig und Zeichnen (auch vom Konzept genutzt) |
| `game.js` | Spiellogik, Eingabe, Modi, KI, Sound |
| `concept_body.html` | Konzeptseite mit Platzhalter `/*CORE*/` |

```sh
./build.sh            # Spiel nach _site/index.html
KONZEPT=1 ./build.sh  # zusätzlich die Konzeptseite nach _site/konzept.html
```

Danach `_site/index.html` im Browser öffnen. Bei jedem Push auf `main` baut der Workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) das Spiel und veröffentlicht es auf GitHub Pages.

---

## Danksagung

AI-Wars ist ein eigenes Werk: Figuren, Grafiken, Namen und Sounds sind neu. Inspiriert von *Little Fighter 2* von Marti Wong und Starsky Wong (2000) und der Little-Fighter-Community. Danke!
