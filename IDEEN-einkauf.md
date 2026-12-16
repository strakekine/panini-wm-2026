# Einkaufsapp — Planstand (noch nichts gebaut)

Stand 15.12.2026, mit dem Nutzer besprochen. **Noch in Planung, vom Nutzer: „Bau noch nichts.“**
Designvorschläge (Entwürfe, nicht klickbar): https://claude.ai/artifact/JsWpUvC2AGkHEBwLit9pdw

## Ausgangslage: was die großen Apps können und wo sie scheitern

Durchgesehen: Bring!, AnyList, OurGroceries, Listonic, Apple Erinnerungen (Listentyp Einkauf).
Viele „Bestenlisten“ stammen von den Herstellern selbst (Listonic kürt sich überall zum Sieger).

- Gewertet wird nach drei Dingen: wie schnell man einträgt, ob die Liste im Laden in der richtigen
  Reihenfolge steht, ob das Teilen zuverlässig klappt.
- Beschwert wird sich fast nur über Werbung, Abos, Kontozwang, Überladung (Bring!: Rezepte,
  Prospekte, Angebote) und **hängenden Abgleich** (häufigste Klage; „Liste löschen, neu teilen“).
- Apple Erinnerungen: gratis, sortiert nach Abteilung, aber doppelte Kategorien in geteilten
  Listen, keine Reihenfolge je Laden, keine Mengen.

## Entscheidungen bisher

**Gemeinsam** — die Familie schreibt mit, mehrere Handys. Braucht einen Server:
Cloudflare-Worker + D1 im Konto des Nutzers (wie beim Fußball). Jedes Handy hat eine Kopie und
geht offline (Laden ohne Netz), Abgleich sobald Netz da. Zugang per Familien-Link mit langem
Geheimcode, kein Konto. **Jede Änderung einzeln schicken** („Milch abgehakt“), nicht die ganze
Liste — sonst geht bei gleichzeitigem Tippen etwas verloren. Offen: wie viele Leute, Android dabei?
Soll man sehen, wer etwas eingetragen hat?

**Läden** (Cactus, Leclerc, Delhaize, Aldi, Lidl, DM …): der Laden steht nicht vorher fest, er ergibt
sich aus der Liste. Darum:
- **eine** Liste ohne Laden beim Aufschreiben;
- Artikel wissen, wo es sie gibt (meist überall; manche nur bei DM o. ä.) — gelernt daraus, wo
  abgehakt wurde, selten von Hand;
- „Ich bin bei …“ zeigt, was es hier gibt, darunter grau „gibt es nicht bei Lidl → DM, Cactus“;
  nicht Gekauftes bleibt auf der Liste;
- „Wohin heute?“ zählt nur („Lidl: 11 von 14, fehlt …“), **keine Rangliste**, keine Empfehlung.

**Reihenfolge im Laden: NICHT aus der Abhak-Reihenfolge lernen** — vom Nutzer: er hakt oft viele
auf einmal ab. Stattdessen **feste Abteilungen** (Obst & Gemüse, Brot, Kühlregal, Fleisch/Fisch,
Tiefkühl, Vorrat, Getränke, Drogerie, Haushalt); Reihenfolge der Abteilungen je Laden einmal von
Hand verschiebbar. Laden lernen beim Sammel-Abhaken: im Modus „Ich bin bei …“ automatisch, sonst
einmal „Wo eingekauft?“ für alle zusammen (überspringbar).

**Artikel:** allgemein („Joghurt“) **und** bestimmtes Produkt („Danone Nature 4×125 g“), beides in
derselben Zeile; Menge und Zusatz („2×“, „Bio“). Vervollständigen aus dem eigenen Verlauf,
„Oft gekauft“ zum Antippen.

**Dringlichkeit:** drei Stufen, Vorgabe normal — 🔴 dringend (immer oben, rot), normal,
⏳ irgendwann (im Laden unten zugeklappt). Dazu „bis …“: wird am Tag davor von selbst dringend.
Kein Verfall. Optional Knopf „Familie benachrichtigen“ beim Eintragen (Web Push, nur installierte
App, wie beim Fußball) — nie automatisch.

**Listen, drei Arten:**
- Einkaufslisten (Einkauf = Hauptliste, dazu Baumarkt, Geschenke, Ferien einkaufen). Im Laden zeigt
  „Ich bin bei …“ **alles aus allen offenen Listen**, mit Hinweis, aus welcher.
- Vorlagen (Wocheneinkauf, Grillabend, Raclette, Kindergeburtstag): antippen, auswählen was fehlt,
  nur das wandert in den Einkauf. Vorlage bleibt unverändert.
- Packlisten (Ferien): einpacken statt kaufen, wiederverwendbar, ohne Laden/Abteilung; „leer“ →
  mit einem Tipp in den Einkauf. „Ferienliste“ = beides (vom Nutzer).

**Kundenkarten:** speichern (Laden, Name, Nummer), als Strichcode/QR zeigen, für die ganze Familie.
Eintragen per Abtippen (sicher) oder Scannen. Händler-Apps (Lidl Plus): nur wenn der Code fest ist —
mit echten Karten ausprobieren.
**Helligkeit:** eine Web-App kann sie nicht hochdrehen (keine Schnittstelle, auch nicht vom
Home-Bildschirm). Entschieden (Nutzer: „Ja“): erst ohne Trick — groß, rein weißer Grund, breiter
Rand, Wake Lock, Hinweis aufs Kontrollzentrum; an den Kassen ausprobieren. Liest eine Kasse nicht:
iPhone-Kurzbefehl (Helligkeit 100 % + URL öffnen; öffnet Safari mit getrenntem Speicher). Apple
Wallet (wird automatisch hell) braucht Entwicklerkonto + Signatur-Server — nur, wenn es wirklich nervt.

**Scannen von Artikeln:** zweite Stufe, nicht am Anfang. Safari kann Strichcodes nicht selbst lesen →
Lesemodul in die Datei (derselbe Baustein wie Karte scannen). iOS fragt vermutlich bei jedem Start
nach der Kamera. Datenbank: **Open Food Facts** (frei, kein Konto; gut für Markenware, lückenhaft
bei Eigenmarken, nichts für lose Ware; Drogerie: Open Beauty Facts). Liefert auch die Kategorie →
Abteilung. Unbekannter Code: einmal benennen, die App merkt ihn sich. Lohnt vor allem für
„Packung leer → genau das wieder“.

**Bewusst nicht:** Preise je Laden (pflegt niemand), Angebote/Prospekte, Rezepte (vorerst),
Werbung, Konten.

## Erweiterung: Listen-App, nicht nur Einkauf (vom Nutzer, 15.12.2026)

Beispiel des Nutzers: 2 Restaurants und 1 Telefonnummer für die Ferien nächstes Jahr.
Vorschlag (noch nicht bestätigt): **wenige feste Listenarten**, die Art bestimmt die Funktionen —
**Einkauf** (Läden, Abteilungen, Dringlichkeit, Karten, Scannen), **Pack** (wiederverwendbar,
„→ in den Einkauf“), **Merken** (Eintrag + optional Notiz/Telefon/Adresse/Link → Anruf-Knopf,
„in Karten öffnen“; abhaken = erledigt/besucht). Keine freien Notizen mit Fließtext/Bildern
(das kann Apple Notizen besser). **Erinnerung nach Ort geht nicht** (Web-App, kein Standort im
Hintergrund auf iOS); **nach Zeit** ja: Liste bekommt ein Datum → Kalender-Export (einfach) oder
Mitteilung über den Server (nur installierte App). **Reihenfolge: Einkauf zuerst bauen**, Pack und
Merken nutzen dieselbe Grundlage.

## Grundregel Einfachheit (vom Nutzer, 16.12.2026)

„Wenn es zu komplex wird, wird es meine Frau nicht nutzen.“ → **Der Grundweg ist: App auf, eintippen,
abhaken.** Kein Pflichtschritt, keine Frage vorher, kein „Wohin gehst du?“. Alles andere ist nur da,
wenn man es sucht. Prüffrage für jede Idee: Merkt jemand davon etwas, der es nicht nutzt?
Damit **gestrichen**: „Ich bin bei …“ als Ladenwahl, Lernen des Ladens aus dem Abhaken, „Wohin
heute?“. Optional bleibt ein Knopf „Ich gehe einkaufen“ (ohne Laden) für die Mitteilung an den
Haushalt; Mitbringen = gemeinsame Liste + „für Leo“ am Artikel.

## Einkaufsansicht über alle Listen (vom Nutzer, 16.12.2026)

Problem aus Bring!: Listen dienen als Merkzettel (Westende, Putzfrau, nur DM), beim Einkaufen muss
man durch drei Listen blättern. Lösung:
- **Listen bleiben** wie gewohnt, jede mit Farbe.
- **Einkaufen** zeigt alles aus allen Listen in einer Ansicht, nach Abteilungen sortiert.
- **Laden am Artikel, nicht an der Liste** (vom Nutzer, 16.12.2026; ersetzt „Nur in einem Laden?“ je
  Liste): Listen sagen nur noch **wofür** (Westende, Putzfrau; farbiger Punkt, Hauptliste ohne),
  der Artikel sagt **wo**. Vorgabe „egal“; die App **merkt sich den Laden je Produkt** (einmal DM →
  nächstes Mal von selbst DM). Einstellen über Tippen auf den Artikel, beim Eintippen erscheint nichts.
  Eine „DM-Liste“ braucht es nicht mehr.
- Einkaufsansicht: „egal“-Artikel nach Abteilungen mit Listenpunkt; Artikel mit Laden im zugeklappten
  Block „Bei DM (n)“ unten, mit ihrem Listenpunkt (● Westende).
- **Zwei Stufen** (vom Nutzer, 16.12.2026):
  1. **In der Liste: „In der Einkaufsansicht“ ja/nein** — Eigenschaft der Liste, gilt für den ganzen
     Haushalt, Vorgabe ja. Nein = eigenständige Liste (z. B. Weihnachten), erscheint in der
     Einkaufsansicht gar nicht, auch nicht als Schalter; geöffnet über „Listen“.
  2. **In der Einkaufsansicht: Schalter** für die Listen auf „ja“, ein Tipp = an/aus, **nur auf dem
     eigenen Handy**, bleibt bis zur nächsten Änderung. Aus = grau mit Zahl („Putzfrau · aus 2“);
     auch die Hauptliste abschaltbar; Dringendes aus ausgeschalteten Listen steht trotzdem oben.
- „Fertig“ sortiert vor: „In die Westende-Tasche: …, Für die Putzfrau: …“.
- **Dringendes geht nie unter** (16.12.2026): Laden-Blöcke zeigen „(3 · 1 dringend)“ rot, und dringende
  Artikel stehen **zusätzlich** oben unter „Dringend“ mit kleinem „bei DM“. Kein automatisches
  Aufklappen per Standort (wäre wieder eine Frage beim Öffnen).
Ersetzt die frühere Idee „Artikel wissen, wo es sie gibt“ (gelernt) und „gibt es nicht bei Lidl“.

## Katalog, Sprachen, Abteilung (16.12.2026)

Quellen: (1) **eigener Grundkatalog** in der App (ca. 600–1000 Alltagsartikel, je mit Abteilung,
offline), von Claude zusammengestellt — nicht akafs Katalog; (2) **Open Food Facts nur beim Scannen**
(Marke + Kategorie → Abteilung; zum Tippen ungeeignet, Millionen Einträge); (3) **eigene Einträge**
des Haushalts (nach ein paar Wochen die wichtigste Quelle: Laden, Sorte, Menge, Abteilung).
Abteilung für Unbekanntes: Katalog → Wortteile („…käse“ → Kühlregal) → sonst „Sonstiges“; einmal
verschoben, gilt es für den ganzen Haushalt. **Keine KI** zum Zuordnen (bezahlter Zugang, Netz).
**Sprachen durcheinander** (vom Nutzer: „wenn einem das Wort nicht einfällt“): Katalog kennt DE/FR/LB
je Produkt als dasselbe (Kartoffeln = pommes de terre = Gromperen). Auf der Liste steht, **was getippt
wurde**; Doppelte werden trotzdem erkannt („Steht schon drauf: Gromperen“). Eigene Wörter einmal
zuordnen → gilt für alle. Akzente/Groß-klein egal. **Luxemburgisch:** Claude schreibt nur sichere
Wörter, markiert unsichere; die Familie sieht die Tabelle einmal durch.

## Antworten Fragebogen (16.12.2026)

- **2–5 Leute, alle iPhone** (kein Android nötig; Rückfall „Gerät verbinden“ bleibt trotzdem).
- **Artikel-Blatt: Reihenfolge Menge · Sorte · Laden · Eile passt**, kein weiteres Feld (kein Foto, kein Preis).
- **Rezepte: erst mal nicht.**
- **Technik bestätigt:** ~~Passkey (Face ID)~~ → **geändert (16.12.): Anmelden nur mit Name, Gerät bleibt per
  geheimem Schlüssel angemeldet, neue Geräte per Code, Rettungscode** (siehe Bauplan). Cloudflare-Worker + D1 im Konto des Nutzers,
  **eigenes Repo** für die App.
- **Merklisten: Datum je Liste reicht** (vom Nutzer).
- Bauplan: `BAUPLAN-einkauf.md`.

## Konten und Haushalt (vom Nutzer, 16.12.2026)

Wunsch: einloggen und seine Listen haben; einem **Haushalt** beitreten per generiertem Code oder
Einladung; **je Liste wählbar, ob privat** oder für den Haushalt.
Vorschlag Claude (offen):
- Anmelden mit **Passkey** (Face ID, kein Passwort, über iCloud-Schlüsselbund auf allen Geräten;
  geht in Safari und in Home-Bildschirm-Apps). Rückfall: **Gerät verbinden** per 6-stelligem Code,
  den ein angemeldetes Gerät anzeigt. Bewusst nicht: E-Mail-Link (öffnet Safari, nicht die
  Home-Bildschirm-App — getrennte Speicher), Passwort, „Mit Apple anmelden“ (Entwicklerkonto).
- Haushalt: Beitritt per Code (z. B. 8 Zeichen, 48 h gültig) oder Einladungslink. Alle Mitglieder
  gleich, wer den Haushalt angelegt hat, kann jemanden entfernen. Austreten: private Listen gehen mit.
- Liste: privat / Haushalt; einzelne Liste mit jemandem außerhalb teilen (Ferien mit Freunden) —
  zu klären.
- **Eigenes Repo** (wie Einmaleins), nicht hier: Konten, Worker und Daten gehören nicht in ein
  Repo namens panini-wm-2026.

## Brainstorm „was fehlt“ (16.12.2026, Vorschläge, nichts entschieden)

Siehe Chat; Kurzliste: „Ich gehe einkaufen“-Signal an den Haushalt, Wer-hat-was (Verlauf,
rückgängig), mehrere Artikel auf einmal eintragen/einfügen („Milch, Eier, 2 Butter“, Text aus
WhatsApp), Siri über Kurzbefehl (diktieren → Worker), Wiederkehrendes/„müsste mal wieder“,
Vorschläge der Kinder (Wunsch → Eltern bestätigen), Suche über alle Listen, Archiv, Sicherung/
Export, Konto löschen. Nicht möglich als Web-App: Home-Bildschirm-Widget, Apple Watch,
Erinnerung nach Ort.

## Vorbild akaf.lu (vom Nutzer gezeigt, 16.12.2026)

Gelesen: Code und alle Texte (nicht die laufende App). Web-App aus Luxemburg, Firebase (Google),
Sprachen lb/fr/de/en/pt, gratis 2 Personen je Haushalt, Premium „gratis während der Testphase“.
Anmelden: Google oder E-Mail+Passwort; Haushalt per Einladungscode (7 Tage gültig).
Bemerkenswert, Kandidaten zum Übernehmen (nur Ideen, kein Code/Katalog):
- **„Jedem seine Liste“**: jeder schreibt auf eigene Liste; wer einkaufen geht, sieht, was die anderen
  in diesem Laden brauchen → „Mitbringen“, die anderen sehen „X bringt es mit“. **Geklärt (Nutzer,
  16.12.): keine eigene Listenart nötig** — unser Modell (private + gemeinsame Listen) reicht, wenn jeder
  Artikel weiß, **für wen** er ist (= wer ihn eingetragen hat). Übernommen wird der Ablauf: beim
  Einkaufen „X braucht bei Lidl noch …“ → Mitbringen; private Listen erscheinen dort nie.
- Einkauf als Vorgang: „Einkaufen gehen“ → „Wohin?“ → „Einkauf fertig (n)“ räumt Abgehaktes weg;
  Abhaken ohne Einkauf fragt „Sind Sie einkaufen?“. Mitteilungen „X kauft gerade bei Lidl ein“,
  „während deines Einkaufs kam etwas für dich dazu“, „X hat Milch für dich mitgebracht“.
- Produktkatalog mehrsprachig (Gromperen = pommes de terre = Kartoffeln), Suche in jeder Sprache,
  eigene Produkte übersetzen lassen.
- Mengen beim Tippen („2 l Milch“, „Milch x2“, „1,5 kg …“), ＋/−, Standardmenge je Produkt.
- Laden je Produkt: **Überall / Lieblingsladen (vorgeschlagen) / Nur in diesem Laden** — einfacher als
  unser Lernen aus dem Abhaken.
- Doppelte über Listen hinweg („steht schon auf der Liste von X“).
- Scannen: Open Food Facts, sonst **Etikett fotografieren** (KI liest, Tageslimit), Code wird gemerkt.
- Kundenkarten: Karte „nur für mich“; an der Kasse automatisch die Karte des aktuellen Ladens, offline.
  Helligkeit auch dort nur als Hinweis.
- Auswählen + in andere Liste verschieben; „Was ihr sonst kauft“ aus dem Kaufverlauf; Statuszeile
  (live / nicht erreichbar, Änderungen folgen / nur auf diesem Gerät); Konto löschen mit klarer
  Folge für geteilte Listen; Weiterempfehlen getrennt von Einladen.
Fehlt bei akaf: Dringlichkeit, Pack-/Merklisten, Vorlagen, Zählung je Laden, Datum/Erinnerung.

## Design (Entwürfe)

A „Klar“ (hell, Abteilungen, Laden-Chips oben), B „Kacheln“ (dunkel, wie Bring! ohne Bilder),
C „Großschrift“ (Laden-Ansicht mit Fortschritt, Karte-Knopf, „Fertig – Rest bleibt“).
Claudes Vorschlag: **A als Grundlage, C als Laden-Ansicht**, aus B höchstens „Oft gekauft“.
Noch nicht entschieden.

## Offen

- Wie viele schreiben mit, alle iPhone oder auch Android? Wer-hat's-eingetragen anzeigen?
- Designrichtung.
- Rezepte-Anbindung (Zutaten aus Pizza-/Brotplaner auf die Liste)?
