# Einkaufs- und Listen-App — Bauplan (Entwurf, 16.12.2026)

Grundlage: `IDEEN-einkauf.md` (alle Entscheidungen mit Begründung). Hier steht nur, **wie** gebaut wird.
Noch nichts gebaut. Zieht mit der App ins eigene Repo um, sobald es das gibt.

## 1. Aufbau

| Teil | Was | Wo |
|---|---|---|
| App | **eine** HTML-Datei wie die anderen Apps, kein Build, kein Framework; `manifest`, Symbole, Service Worker (offline + Mitteilungen) | eigenes Repo, GitHub Pages |
| Server | **ein** Cloudflare-Worker + D1-Datenbank: Anmelden, Haushalt, Abgleich, Mitteilungen | Konto des Nutzers, Code im Repo unter `worker/` |
| Katalog | `katalog.js`: ca. 600–1000 Alltagsartikel, je DE/FR/LB + Abteilung, unsichere LB-Wörter markiert | im Repo, mit der App geladen |
| Fremd | Open Food Facts (nur beim Scannen), Barcode-Lesemodul (Safari kann es nicht selbst), Strichcode/QR zeichnen | eingebettet bzw. im Repo, Lizenzen prüfen |

Die App fragt den Worker per `fetch` mit **Token im Kopf** (keine Cookies: Safari sperrt sie zwischen
github.io und workers.dev). Token im Speicher der App; Safari und Home-Bildschirm haben getrennte Speicher
→ je einmal mit Face ID anmelden.

## 2. Anmelden und Haushalt

- **Passkey (WebAuthn)**: Konto anlegen = Name + Face ID. Prüfung der Signatur im Worker (ES256), `rpId` =
  Adresse der App (GitHub Pages). **Vor allem anderen am iPhone ausprobieren** (siehe Risiken).
- **Gerät verbinden**: angemeldetes Handy zeigt 6-stelligen Code (5 min gültig), neues Gerät tippt ihn ein.
- **Haushalt**: anlegen (Name), beitreten per Code (8 Zeichen, 48 h) oder Link; alle gleich, wer anlegt,
  kann entfernen. Austreten: private Listen gehen mit. Konto löschen mit klarer Ansage, was bleibt.

## 3. Daten (D1)

```
users        id, name, created
passkeys     cred_id, user_id, public_key, sign_count
sessions     token_hash, user_id, device, created, last_seen
households   id, name, created_by
members      household_id, user_id, joined
invites      code, household_id, expires
lists        id, household_id, owner_id, name, kind (einkauf|vorlage|pack|merken), color,
             private, in_shopping (ja/nein, für alle), remind_at, archived, updated
items        id, list_id, name, qty, unit, note, shop ('' = egal), urgency (normal|dringend|irgendwann),
             due, dept, added_by, done_at, done_by, pos, phone, address, link, updated, deleted
products     household_id, key (normalisiert), names, dept, shop, qty, unit, note, barcodes, bought_n, last_bought
cards        id, household_id, owner_id, shop, label, number, format, private
push_subs    user_id, endpoint, keys
changes      seq, household_id, user_id, entity, entity_id, fields, by, at   ← Abgleich
```

Nur **auf dem Handy**, nicht auf dem Server: welche Listen in der Einkaufsansicht gerade an/aus sind,
zuletzt offener Bildschirm.

## 4. Abgleich (das Kritische)

- Jede Änderung ist **ein Feld eines Eintrags** („Milch: done_at = …, done_by = Laurent“), nicht die ganze Liste.
  Ids erzeugt das Handy selbst, darum geht Anlegen auch offline.
- Handy schreibt Änderungen in eine **Warteschlange** (lokal gespeichert), schickt sie, sobald Netz da ist.
- Server vergibt eine laufende Nummer (`seq`); das Handy holt „alles seit Nummer n“: beim Öffnen, beim
  Zurückkommen in die App und **alle 15 s, solange sie offen ist** (keine Dauerverbindung nötig).
- Gleiches Feld von zwei Handys: **der spätere gewinnt** (Serverzeit). Verschiedene Felder mischen sich.
  Löschen = Markierung, nie echtes Löschen während des Abgleichs.
- Statuszeile: „Geteilt, aktuell“ / „Offline – Änderungen folgen“.
- Private Listen gehen nur an ihren Besitzer, der Server prüft das bei jeder Abfrage.

## 5. Bildschirme (Stil Entwurf A)

1. **Einkaufen** (Start): alle Listen mit „in der Einkaufsansicht: ja“, Schalter oben (nur dieses Handy),
   Dringend → Abteilungen (mit Listenpunkt) → zugeklappt „Bei DM (n · x dringend)“, „Bei Gelegenheit“.
   „Fertig“ räumt Abgehaktes weg und sortiert vor („In die Westende-Tasche: …“). Knopf „Ich gehe einkaufen“.
2. **Listen**: Einkaufslisten, Vorlagen, Packlisten, Merklisten; neue Liste (Art, Farbe, privat/Haushalt,
   in der Einkaufsansicht, Datum zum Erinnern).
3. **Eine Liste** öffnen: wie Einkaufen, nur diese Liste. Packliste: abhaken + „Neu starten“ + „→ in den
   Einkauf“. Vorlage: auswählen → in den Einkauf. Merkliste: Einträge mit Anruf-Knopf, „in Karten öffnen“, Link.
4. **Hinzufügen**: Feld + Scan, Vorschläge (eigene zuerst, dann Katalog, immer „als neuen Artikel“),
   Mengen erkennen, „Oft gekauft“, Doppelte erkennen („steht schon drauf: Gromperen“).
5. **Artikel-Blatt**: Menge · Sorte/Notiz (+Scan) · Laden (gemerkt je Produkt) · Wie eilig (+bis Datum) ·
   Liste · Abteilung · entfernen.
6. **Kundenkarten**: Liste, groß zeigen (weiß, Wake Lock, Hinweis Kontrollzentrum), eintippen/scannen, nur für mich.
7. **Haushalt & Einstellungen**: Mitglieder, einladen, Gerät verbinden, Mitteilungen, Sicherung, Konto löschen.
8. **Erster Start**: Name + Face ID → Haushalt anlegen oder Code eingeben.

## 6. Mitteilungen (Web Push, nur installierte App)

„X geht einkaufen“, „X hat etwas dringend eingetragen“ (nur per Knopf beim Eintragen), Erinnerung zum
Datum einer Liste, „bis …“-Artikel am Vortag. Verschlüsselung RFC 8291/8292 wie beim Fußball-Worker
(dort gegen fremde Umsetzung geprüft — neu schreiben, gleiches Verfahren). Nur 7–22 Uhr.

## 7. Reihenfolge

1. **Passkey-Probe** am iPhone (kleine Testseite + Worker), bevor irgendetwas anderes gebaut wird.
2. Worker: Schema, Anmelden, Haushalt, Abgleich — mit Tests gegen nachgebaute D1.
3. App-Logik ohne DOM (Abgleich, Mengen erkennen, Suche über Sprachen, Einkaufsansicht sortieren) — Tests.
4. Oberfläche 1–8.
5. Katalog DE/FR, LB nur sichere Wörter + Prüftabelle für die Familie.
6. Scannen (Artikel, Karten), Open Food Facts, Strichcode/QR zeichnen.
7. Mitteilungen.
8. Browser-Tests (Playwright, 390 px, zwei Handys gleichzeitig + offline), dann iPhone durch die Familie.

## 8. Tests

- Logik wie in den anderen Apps aus der Datei schneiden (`Logik` … `Oberfläche`), Node ohne Abhängigkeiten.
- Worker gegen echtes SQLite (Node) statt D1, jeder Test mit Gegenprobe.
- Abgleich: zwei Handys, eins offline, beide ändern dasselbe / Verschiedenes, danach gleich.
- Browser: Grundweg (auf, tippen, abhaken) ohne Anleitung in unter 10 s.

## 9. Risiken / vorher klären

- **Passkey auf github.io**: muss am iPhone in Safari **und** Home-Bildschirm gehen. Wenn nicht: eigene
  Domain (z. B. die App auch über den Worker ausliefern) — darum Schritt 1.
- **Etikett-Foto lesen** (Rückfall beim Scannen) braucht einen KI-Zugang mit Schlüssel und kostet je Foto
  — offen, ob überhaupt. Ohne: unbekannter Code → Namen eintippen, wird gemerkt.
- Cloudflare gratis: 100 000 Abfragen/Tag; 5 Handys × alle 15 s nur bei offener App — weit darunter.
- Safari (nicht Home-Bildschirm) löscht Speicher nach 7 Tagen ohne Besuch → Daten liegen auf dem
  Server, nur Face ID erneut.

## 10. Vom Nutzer gebraucht

- Name und Anlegen des **neuen Repos** (privat; Vorschlag `listen`) — erst auf Zuruf.
- Am Ende: Worker in Cloudflare einfügen + D1 anlegen (Anleitung kommt mit).
- Passkey-Probe am iPhone (Schritt 1), Luxemburgisch-Tabelle durchsehen, Familie testen lassen.
