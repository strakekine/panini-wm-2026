// Logik der Motorik-App: schneidet den Block zwischen „Reiz-Bausteine“ und „Ende Logik“ aus.
import fs from "node:fs";
const html = fs.readFileSync(new URL("../motorik.html", import.meta.url), "utf8");
const a = html.indexOf("/* ===== Reiz-Bausteine"), b = html.indexOf("/* ===== Ende Logik");
const code = html.slice(a, b) + "\nreturn {SYMBOLE, FARBEN, sanitize, pool, naechsterReiz, nbackNaechster, istZiel, legende, regeln, pruefen, VORLAGEN, VORLAGE_BASIS, AUS, folgeNeu, folgeLaenge, folgeEreignisse, sprungEreignisse, kniebeugePlan, kniebeugeEreignisse, zahl, mittel, bester, sebtSeite, lsi, faamWerte, FAAM_TXT, faamCai, slsStufe, sanitizeT, testAuswertung, lsiStufe, RUMPF_KETTEN, rumpfNorm, rumpfStufe, rumpfAenderung, seitenVerhaeltnis, sanitizeR, rumpfAuswertung, sanitizeA, aclAuswertung, refProzent, TESTGRUPPEN, TEST_IDS, sanitizeP, beinFuer, bmi, gruppeAn};";
const M = new Function(code)();
let fehler = 0;
const ok = (b, t)=>{ if(!b){ fehler++; console.log("✗", t); } };

// Zufall mit Startwert, damit Fehlschläge nachvollziehbar sind
function zufall(seed){ return ()=>{ seed = (seed*1103515245 + 12345) % 2147483648; return seed/2147483648; }; }

// N-Back: Trefferanteil, keine Schein-Treffer, kein direktes Doppel bei n ≥ 2
for(const n of [1,2,3,4]) for(const nSym of [3,6,10]){
  const s = M.sanitize({modus:"nback", nN:n, nSym, nZiel:30});
  const rnd = zufall(n*100+nSym), hist = [];
  let ziele = 0, gemeldet = 0;
  for(let i=0;i<3000;i++){
    const x = M.nbackNaechster(s, hist, rnd); hist.push(x.id);
    if(x.ziel) gemeldet++;
    if(M.istZiel(hist, i, n)) ziele++;
    ok(x.ziel === M.istZiel(hist, i, n), `n=${n} sym=${nSym} i=${i}: Ziel-Flag stimmt nicht`);
    if(n>=2 && i>=1 && !x.ziel) ok(hist[i]!==hist[i-1], `n=${n}: direktes Doppel ohne Treffer bei i=${i}`);
    ok(M.SYMBOLE.slice(0,nSym).includes(x.id), "fremdes Symbol");
    if(i<n) ok(!x.ziel, "Treffer vor n Symbolen");
  }
  const anteil = ziele/(3000-n);
  ok(anteil>0.26 && anteil<0.34, `n=${n} sym=${nSym}: Trefferanteil ${anteil.toFixed(3)} statt ~0,30`);
}

// Gegenprobe: ein bewusst falscher Generator muss auffallen
{
  const kaputt = (s,h,r)=>({id:M.SYMBOLE[Math.floor(r()*3)], ziel:false});
  const s = M.sanitize({modus:"nback", nN:2, nSym:3}); const rnd = zufall(7), h = []; let falsch = 0;
  for(let i=0;i<200;i++){ const x = kaputt(s,h,rnd); h.push(x.id); if(x.ziel !== M.istZiel(h,i,2)) falsch++; }
  ok(falsch>0, "Gegenprobe: falscher Generator wurde nicht erkannt");
}

// Reize: Pool, keine Wiederholung, Arten gleich oft
{
  const s = M.sanitize({typen:{farben:true, pfeile:true}, farben:["rot","blau"], pfeile:["l","r","o","u","ol","or","ul","ur"]});
  const rnd = zufall(3); let letzter = null; const art = {farbe:0, pfeil:0};
  for(let i=0;i<4000;i++){
    const r = M.naechsterReiz(s, letzter, rnd);
    if(letzter) ok(!(r.art===letzter.art && r.id===letzter.id), "Wiederholung trotz keineWdh");
    art[r.art]++; letzter = r;
  }
  ok(Math.abs(art.farbe-art.pfeil) < 400, `Arten ungleich: ${JSON.stringify(art)}`);
}

// Farbe → Richtung
{
  const s = M.sanitize({typen:{farben:true}, farben:["rot","blau","gelb"], richtung:{rot:"l", blau:"r", gelb:"v", gruen:"h", lila:"quatsch"}});
  ok(M.legende(s).length===3, "Legende: nur gewählte Farben");
  ok(!("lila" in s.richtung), "ungültige Richtung nicht verworfen");
  const t = M.sanitize({typen:{farben:true}, farben:["rot","blau"], richtung:{rot:"l"}});
  ok(M.pruefen(t).some(w=>w.includes("Richtung")), "Warnung bei unvollständiger Zuordnung fehlt");
}

// Stroop: Wort ≠ Farbe im eingestellten Anteil, sonst Wort = Farbe; nur gewählte Farben
{
  const s = M.sanitize({typen:{farben:true}, farben:["rot","blau","gelb"], stroop:true, stroopPct:75});
  const rnd = zufall(11); let ink = 0, n = 0, letzter = null;
  for(let i=0;i<4000;i++){
    const r = M.naechsterReiz(s, letzter, rnd); letzter = r; n++;
    ok(r.art==="stroop", "Stroop: falsche Art "+r.art);
    ok(s.farben.includes(r.farbe) && s.farben.includes(r.wort), "Stroop: fremde Farbe");
    if(r.wort!==r.farbe) ink++;
  }
  ok(Math.abs(ink/n-0.75) < 0.04, `Stroop-Anteil ${(ink/n).toFixed(3)} statt 0,75`);
  // „nie zweimal“ gilt für die Schriftfarbe (die zählt), nicht für das Wort
  const t = M.sanitize({typen:{farben:true}, farben:["rot","blau"], stroop:true}); let l = null, dopp = 0;
  for(let i=0;i<500;i++){ const r = M.naechsterReiz(t, l, rnd); if(l && l.farbe===r.farbe) dopp++; l = r; }
  ok(dopp===0, "Stroop: Schriftfarbe zweimal hintereinander");
}

// Flanker und Gegenregel
{
  const f = M.sanitize({typen:{pfeile:true}, pfeile:["l","r"], pfeilArt:"flanker", flankerPct:40});
  const g = M.sanitize({typen:{pfeile:true}, pfeile:["l","r"], pfeilArt:"gegen", gegenPct:30});
  const rnd = zufall(5); let a = 0, b = 0, lf = null, lg = null;
  for(let i=0;i<4000;i++){
    const x = M.naechsterReiz(f, lf, rnd); lf = x; ok(x.art==="flanker" && ["l","r"].includes(x.pfeil), "Flanker kaputt"); if(x.anders) a++;
    const y = M.naechsterReiz(g, lg, rnd); lg = y; ok(y.art==="gegen", "Gegenregel kaputt"); if(y.gegen) b++;
  }
  ok(Math.abs(a/4000-0.4) < 0.04, `Flanker-Anteil ${a/4000}`);
  ok(Math.abs(b/4000-0.3) < 0.04, `Gegen-Anteil ${b/4000}`);
}

// Rechnen: Aufgabe stimmt, Ergebnis im Bereich, gerade/ungerade richtig, beides kommt vor
for(const rArt of ["zahl","plus"]){
  const s = M.sanitize({typen:{rechnen:true}, rArt, rMax:12});
  const rnd = zufall(9); let l = null, gerade = 0;
  for(let i=0;i<3000;i++){
    const r = M.naechsterReiz(s, l, rnd);
    ok(r.art==="rechnen", "Rechnen: falsche Art");
    const wert = r.text.split("+").reduce((x,y)=>x+Number(y),0);
    ok(wert===r.wert, `Rechnen: ${r.text} ≠ ${r.wert}`);
    ok(r.wert>=1 && r.wert<=12, `Rechnen: ${r.wert} außerhalb`);
    if(rArt==="plus") ok(r.text.split("+").every(x=>Number(x)>=1), "Rechnen: Summand 0");
    ok(r.gerade === (r.wert%2===0), "Rechnen: gerade falsch");
    if(l) ok(l.text!==r.text, "Rechnen: zweimal dieselbe Aufgabe");
    if(r.gerade) gerade++; l = r;
  }
  ok(gerade>1200 && gerade<1800, `Rechnen ${rArt}: gerade ${gerade}/3000`);
}

// Folge merken: Länge, kein direktes Doppel, nur einfache Arten, Zeitplan
{
  const s = M.sanitize({modus:"folge", typen:{farben:true, rechnen:true, nogo:true}, farben:["rot","blau"], stroop:true, fLen:3, fSteigend:true, fMax:5});
  ok(M.pool(s).every(r=>r.art==="farbe"), "Folge: Rechnen im Pool");
  ok([0,1,2,3,4].map(r=>M.folgeLaenge(s,r)).join()==="3,4,5,5,5", "Folge: Länge steigt falsch");
  ok(M.folgeLaenge({...s, fSteigend:false}, 4)===3, "Folge: Länge fest falsch");
  const rnd = zufall(21);
  for(let k=0;k<300;k++){
    const f = M.folgeNeu(s, 5, rnd);
    ok(f.length===5, "Folge: Länge");
    ok(f.every(r=>r.art==="farbe"), "Folge: Stroop/Stopp in der Folge");
    for(let i=1;i<f.length;i++) ok(f[i].id!==f[i-1].id, "Folge: direktes Doppel");
  }
  const ev = M.folgeEreignisse({...s, dauer:1, fAusf:5, fAufl:true}, 3);
  const zeig = ev.filter(e=>e.was==="zeig").map(e=>e.t);
  ok(zeig.join()==="0,1300,2600", "Folge: Zeigezeiten "+zeig);
  const los = ev.find(e=>e.was==="los");
  ok(los.t===3*1300+300 && los.rest===5, "Folge: LOS falsch");
  ok(ev.filter(e=>e.was==="tick").length===4, "Folge: Sekunden-Ticks");
  ok(ev.find(e=>e.was==="aufl").t===los.t+5000 && ev.at(-1).was==="ende" && ev.at(-1).t===los.t+9000, "Folge: Auflösung/Ende");
  for(let i=1;i<ev.length;i++) ok(ev[i].t>=ev[i-1].t, "Folge: Zeitplan nicht sortiert");
}

// Sprung-Kommando: Ansage gleichmäßig, Richtung genau sVerz nach LOS, auch negativ
for(const sVerz of [0, 250, -300]) for(const vorher of [false, true]){
  const s = M.sanitize({modus:"sprung", typen:{pfeile:true}, sBeats:3, sBeatMs:700, sVerz, dauer:1.5});
  const ev = M.sprungEreignisse(s, vorher);
  const beats = ev.filter(e=>e.was==="beat");
  ok(beats.map(e=>e.k).join()==="3,2,1", "Sprung: Ansage-Reihenfolge");
  for(let i=1;i<beats.length;i++) ok(beats[i].t-beats[i-1].t===700, "Sprung: Takt");
  const los = ev.find(e=>e.was==="los"), reiz = ev.find(e=>e.was==="reiz");
  ok(los.t - beats.at(-1).t === 700, "Sprung: LOS nicht im Takt");
  ok(reiz.t - los.t === sVerz, `Sprung: Richtung ${reiz.t-los.t} statt ${sVerz}`);
  ok(ev.find(e=>e.was==="weg").t - reiz.t === 1500, "Sprung: Sichtdauer");
  ok(!!ev.find(e=>e.was==="zeigen") === vorher, "Sprung: angekündigt falsch");
  if(vorher) ok(beats[0].t >= 2000, "Sprung: angekündigt überlappt Ansage");
  for(let i=1;i<ev.length;i++) ok(ev[i].t>=ev[i-1].t, "Sprung: Zeitplan nicht sortiert");
  if(sVerz===0) ok(ev.indexOf(los) < ev.indexOf(reiz), "Sprung: LOS nach Richtung");
}
ok(M.sanitize({sBeats:3, sBeatMs:700, sVerz:-99999}).sVerz === -2100, "Sprung: sVerz nicht begrenzt");

// Regeln erscheinen zu den Varianten
{
  const r = M.regeln(M.sanitize({typen:{farben:true, pfeile:true, rechnen:true, nogo:true}, stroop:true, pfeilArt:"gegen"})).join("|");
  ok(/SCHRIFTFARBE/.test(r) && /Rahmen/.test(r) && /ungerade/.test(r) && /✋/.test(r), "Regeln unvollständig: "+r);
  ok(!/SCHRIFTFARBE/.test(M.regeln(M.sanitize({modus:"folge", typen:{farben:true}, stroop:true})).join()), "Folge zeigt Stroop-Regel");
}

// Kniebeuge: Halten im Bereich, Sprung-Anteil, Sprung nur aus der Hocke, Farbe nur beim Sprung
{
  const rnd = zufall(77);
  for(const [farben, pct, hMin, hMax] of [[false,25,0,2],[true,40,1,4],[true,0,0,0],[false,100,2,2]]){
    const s = M.sanitize({modus:"kniebeuge", typen:{farben}, farben:["rot","blau","gelb"], kHMin:hMin, kHMax:hMax, kSprung:pct, kTakt:1.2});
    let spr = 0; const N = 4000, halte = new Set();
    for(let i=0;i<N;i++){
      const p = M.kniebeugePlan(s, rnd);
      halte.add(p.halt);
      ok(p.halt>=hMin && p.halt<=hMax, `Kniebeuge: halt ${p.halt} außerhalb ${hMin}–${hMax}`);
      if(p.sprung) spr++;
      ok(!!p.farbe === (p.sprung && farben), "Kniebeuge: Farbe ohne Sprung oder Sprung ohne Farbe");
      const ev = M.kniebeugeEreignisse(s, p);
      ok(ev[0].was==="runter" && ev[0].t===0, "Kniebeuge: beginnt nicht mit runter");
      ok(ev.at(-1).was==="ende", "Kniebeuge: kein Ende");
      ok(ev.filter(e=>e.was==="stopp").length===p.halt, "Kniebeuge: Zahl der ✋ falsch");
      const auf = ev.findIndex(e=>e.was==="hoch"||e.was==="sprung");
      ok(auf>0 && ["runter","stopp"].includes(ev[auf-1].was), "Kniebeuge: Aufstehen/Sprung nicht aus der Hocke");
      ok(ev.filter(e=>e.was==="hoch"||e.was==="sprung").length===1, "Kniebeuge: mehr als ein Aufstehen");
      ok((ev[auf].was==="sprung")===p.sprung, "Kniebeuge: Sprung falsch");
      for(let k=1;k<ev.length;k++){
        ok(ev[k].t>ev[k-1].t, "Kniebeuge: Zeiten nicht steigend");
        if(ev[k].was==="stopp" && ev[k-1].was==="stopp") ok(false, "Kniebeuge: zwei ✋ ohne Lücke");
      }
      ok(ev.at(-1).t === 1200*(p.halt+1) + (p.sprung ? 1000 : 1200) + 250*Math.max(0,p.halt-1), "Kniebeuge: Gesamtdauer falsch");
    }
    ok(Math.abs(spr/N*100 - pct) < 3, `Kniebeuge: Sprunganteil ${spr/N*100} statt ${pct}`);
    ok(halte.size === hMax-hMin+1, "Kniebeuge: nicht jede Haltezahl kommt vor");
  }
  ok(M.sanitize({kHMin:3, kHMax:1}).kHMax === 3, "Kniebeuge: kHMax < kHMin");
  // Sprung und Wechsel stehen nur 1 s, Aufstehen den ganzen Takt; bei kurzem Takt nie länger als der Takt
  for(const [kTakt, kArt, plan, soll] of [[2,"kniebeuge",{halt:1,sprung:true},1000],[2,"lunge",{halt:0,sprung:true,wechsel:true},1000],
                                          [2,"kniebeuge",{halt:1,sprung:false},2000],[0.6,"kniebeuge",{halt:0,sprung:true},600]]){
    const ev = M.kniebeugeEreignisse(M.sanitize({modus:"kniebeuge", kArt, kTakt}), plan);
    ok(ev.at(-1).t - ev.at(-2).t === soll, `Kniebeuge: ${ev.at(-2).was} steht ${ev.at(-1).t - ev.at(-2).t} ms statt ${soll}`);
  }
  ok(M.pool(M.sanitize({modus:"kniebeuge", typen:{}})).length===1, "Kniebeuge: ohne Farben kein Start");
  ok(/Farbe beim Sprung/.test(M.regeln(M.sanitize({modus:"kniebeuge", typen:{farben:true}, kSprung:30})).join()), "Kniebeuge: Farbregel fehlt");
}

// Ausfallschritt: Wechsel nur im Ausfallschritt und nur als Sprung, Anteil stimmt; Kniebeuge nie Wechsel
{
  const rnd = zufall(91);
  for(const [kArt, sp, we] of [["lunge",50,50],["lunge",40,0],["lunge",100,100],["kniebeuge",100,100]]){
    const s = M.sanitize({modus:"kniebeuge", kArt, typen:{}, kHMin:0, kHMax:2, kSprung:sp, kWechsel:we, kTakt:1});
    ok(s.kArt===kArt, "Ausfallschritt: kArt nicht übernommen");
    let spr=0, wch=0; const N=4000;
    for(let i=0;i<N;i++){
      const p = M.kniebeugePlan(s, rnd);
      if(p.sprung) spr++; if(p.wechsel) wch++;
      ok(!p.wechsel || p.sprung, "Ausfallschritt: Wechsel ohne Sprung");
      const ev = M.kniebeugeEreignisse(s, p);
      const auf = ev.findIndex(e=>["hoch","sprung","wechsel"].includes(e.was));
      ok(auf>0 && ["runter","stopp"].includes(ev[auf-1].was), "Ausfallschritt: Sprung/Wechsel nicht aus der unteren Position");
      ok((ev[auf].was==="wechsel")===p.wechsel, "Ausfallschritt: Wechsel-Ereignis falsch");
    }
    const sollW = kArt==="lunge" ? sp*we/100 : 0;
    ok(Math.abs(wch/N*100 - sollW) < 3, `Ausfallschritt ${kArt}: Wechselanteil ${wch/N*100} statt ${sollW}`);
    ok(Math.abs(spr/N*100 - sp) < 3, `Ausfallschritt ${kArt}: Sprunganteil ${spr/N*100} statt ${sp}`);
  }
  ok(M.sanitize({kArt:"quatsch"}).kArt==="kniebeuge", "Ausfallschritt: unbekannte Haltung durchgelassen");
  ok(/WECHSEL/.test(M.regeln(M.sanitize({modus:"kniebeuge", kArt:"lunge"})).join()), "Ausfallschritt: Regel fehlt");
}

// Vorlagen laufen durch sanitize ohne Warnung über fehlende Reize
for(const v of M.VORLAGEN){
  const s = M.sanitize({...M.VORLAGE_BASIS, ...v.s, typen: v.s.typen ? {...M.AUS, ...v.s.typen} : undefined});
  ok(M.pool(s).length>0, `Vorlage „${v.name}“ hat keine Reize`);
  ok(!M.pruefen(s).length, `Vorlage „${v.name}“ warnt: ${M.pruefen(s)}`);
}

// Tests Sprunggelenk: Rechnen mit bekannten Zahlen
{
  const nah = (a,b)=> a!==null && Math.abs(a-b)<1e-9;
  ok(M.zahl("12,5")===12.5 && M.zahl(" 3 ")===3 && M.zahl("")===null && M.zahl("abc")===null && M.zahl("-2")===null, "Tests: zahl()");
  ok(M.mittel(["60","", "66"])===63 && M.mittel(["",""])===null, "Tests: mittel()");
  ok(M.bester(["12,4","11,9"], true)===11.9 && M.bester(["0",""], true)===null, "Tests: bester()");
  // SEBT: Beinlänge 90, Mittel ANT 63 → 70 %
  const sd = {ant:["60","63","66"], pm:["90","90","90"], pl:["81","81","81"]};
  const m = M.sebtSeite(sd, "90", "mittel"), x = M.sebtSeite(sd, "90", "max");
  ok(nah(m.ant,70) && nah(m.pm,100) && nah(m.pl,90) && nah(m.comp,(70+100+90)/3), "Tests: SEBT Mittel");
  ok(nah(x.ant,66/90*100), "Tests: SEBT bester");
  ok(M.sebtSeite({...sd, pl:["","",""]}, "90", "mittel").comp===null, "Tests: Composite ohne alle Richtungen");
  ok(M.sebtSeite(sd, "", "mittel").ant===null, "Tests: SEBT ohne Beinlänge");
  // LSI: Höhe/Weite verletzt/gesund, Zeit gesund/verletzt (verletzt langsamer → unter 100)
  ok(nah(M.lsi(100,90),90) && nah(M.lsi(10,12.5,true),80) && M.lsi(null,5)===null && M.lsi(0,5)===null, "Tests: LSI");
  ok(M.lsiStufe(90)==="gut" && M.lsiStufe(89.9)==="mittel" && M.lsiStufe(79)==="schwach", "Tests: LSI-Stufe");
  ok(["en","fr"].every(l=>M.FAAM_TXT[l].adl.length===21 && M.FAAM_TXT[l].sp.length===8 && M.FAAM_TXT[l].antw.length===6), "Tests: FAAM 21 + 8 Fragen in beiden Sprachen");
  const fw = M.faamWerte(["4","3","na","","2"]);
  ok(fw.n===3 && fw.sum===9 && fw.na===1 && fw.offen===1 && nah(fw.prozent,75), "Tests: FAAM N/A zählt nicht, offene gezählt");
  ok(M.faamWerte(["na",""]).prozent===null && nah(M.faamWerte(Array(7).fill("4")).prozent,100) && M.faamWerte(Array(21).fill("0")).prozent===0, "Tests: FAAM Grenzen");
  const tf = M.sanitizeT({faam:{adl:["4","x","na"], sp:Array(9).fill("3"), gesamt:"fast", adlSelbst:"80", sprache:"xx"}});
  ok(tf.faam.adl.length===21 && tf.faam.adl[0]==="4" && tf.faam.adl[1]==="" && tf.faam.adl[2]==="na" && tf.faam.sp.length===8 && tf.faam.gesamt==="fast" && tf.faam.adlSelbst==="80" && tf.faam.sprache==="fr", "Tests: sanitizeT FAAM");
  ok(M.faamCai("adl",89.9)===true && M.faamCai("adl",90)===false && M.faamCai("sp",79)===true && M.faamCai("sp",80)===false && M.faamCai("adl",null)===null, "Tests: FAAM-Grenzen Alltag 90 / Sport 80");
  ok(M.FAAM_TXT.de.adl.length===21 && M.FAAM_TXT.de.sp.length===8 && M.FAAM_TXT.de.antw.length===6 && M.FAAM_TXT.de.adl[0]==="Stehen" && M.FAAM_TXT.de.sp[0]==="Rennen", "Tests: FAAM deutsch 21 + 8 Fragen");
  ok(M.sanitizeT({faam:{sprache:"de"}}).faam.sprache==="de" && M.sanitizeT({faam:{sprache:"en"}}).faam.sprache==="en", "Tests: FAAM-Sprache de/en bleibt");
  ok(nah(M.faamWerte(Array(21).fill("4").concat(Array(8).fill("0"))).prozent, 84/116*100), "Tests: FAAM Gesamtscore über 29 Fragen = Punkte ÷ 116");
  const alt7 = M.sanitizeT({faam:{sp:["4","4","4","4","4","2","1"], sprache:"en"}});
  ok(alt7.faam.sp.join(",")==="4,4,4,4,4,,2,1" && alt7.faam.sprache==="en", "Tests: 7 alte Sport-Antworten rücken um „Low impact“ auf");
  ok(M.sanitizeT({faam:{avqP:"60", avqN:"21"}, rsi:{sum:"80"}}).faam.adl.every(x=>x===""), "Tests: alte Summen-Felder verworfen");
  ok(M.slsStufe(0)==="keine" && M.slsStufe(3)==="1–3" && M.slsStufe(4)==="mehr als 3", "Tests: SLS-Stufe wie Ankle-GO");
  // Gesamte Auswertung
  const t = M.sanitizeT({seite:"links", sls:{g:"1", v:"4", inst:"ja"}, side:{g:["10,0","9,5"], v:["12,0",""]}, f8:{g:["",""], v:["",""]},
    sebt:{bein:{g:"90", v:"90"}, g:sd, v:{ant:["54","54","54"], pm:["90","90","90"], pl:["81","81","81"]}}});
  const z = M.testAuswertung(t);
  const sls = z.find(r=>r.test==="Single Leg Stance"), sh = z.find(r=>r.test==="Side Hop"), ant = z.find(r=>r.teil.startsWith("anterior"));
  ok(sls.diff===3 && sls.inst==="ja" && sls.lsi===null, "Tests: SLS-Zeile");
  ok(nah(sh.g,9.5) && nah(sh.v,12) && nah(sh.lsi,9.5/12*100), "Tests: Side-Hop-Zeile");
  ok(nah(ant.lsi,60/70*100), "Tests: SEBT-ANT-LSI");
  ok(z.find(r=>r.test==="Figure of 8").lsi===null, "Tests: leerer Test ohne LSI");
  // sanitizeT räumt auf
  const s2 = M.sanitizeT({seite:"oben", sebtArt:"x", kuerzel:"A".repeat(50), datum:"gestern", sls:{inst:"vielleicht"}, side:{g:"kaputt"}});
  ok(s2.seite==="rechts" && s2.sebtArt==="mittel" && s2.kuerzel.length===20 && s2.datum==="" && s2.sls.inst==="" && s2.side.g.length===2, "Tests: sanitizeT");
  ok(JSON.stringify(M.sanitizeT(JSON.parse(JSON.stringify(t))))===JSON.stringify(t), "Tests: sanitizeT bleibt stabil");
}

// Rumpfkrafttest: Grenzen aus Tableau 4–6, Mittel aus Schéma 4–18
{
  const nah = (a,b)=> a!==null && Math.abs(a-b)<1e-9;
  ok(M.rumpfStufe("ventral","m",118)==="genügend" && M.rumpfStufe("ventral","m",117)==="mittel" && M.rumpfStufe("ventral","m",99)==="mittel" && M.rumpfStufe("ventral","m",98)==="ungenügend", "Rumpf: ventral Männer");
  ok(M.rumpfStufe("ventral","f",106)==="genügend" && M.rumpfStufe("ventral","f",86)==="ungenügend", "Rumpf: ventral Frauen");
  ok(M.rumpfStufe("latR","m",66)==="genügend" && M.rumpfStufe("latL","f",58)==="mittel" && M.rumpfStufe("latL","f",46)==="ungenügend", "Rumpf: lateral");
  ok(M.rumpfStufe("dorsal","m",92)==="genügend" && M.rumpfStufe("dorsal","f",92)==="mittel" && M.rumpfStufe("dorsal","f",100)==="genügend" && M.rumpfStufe("dorsal","m",72)==="ungenügend", "Rumpf: dorsal (Frauen höher)");
  ok(M.rumpfStufe("ventral","m",null)==="", "Rumpf: ohne Zeit keine Stufe");
  ok(M.rumpfNorm("ventral","m").mw===171.5 && M.rumpfNorm("dorsal","f").mw===131 && M.rumpfNorm("latL","f").mw===79, "Rumpf: Mittel der Athleten");
  const a = M.rumpfAenderung("ventral", 100, 110), b = M.rumpfAenderung("ventral", 100, 108), c = M.rumpfAenderung("latR", 50, 56);
  ok(nah(a.proz,10) && a.echt && nah(b.proz,8) && !b.echt && !c.echt && M.rumpfAenderung("dorsal", null, 50)===null, "Rumpf: Änderung und Messfehler");
  ok(nah(M.seitenVerhaeltnis(60,48),80) && M.seitenVerhaeltnis(60,null)===null, "Rumpf: Seitenverhältnis");
  const r = M.sanitizeR({geschl:"f", k:{ventral:{zeit:"120", abbruch:"fehler"}, dorsal:{zeit:"95", abbruch:"schmerz", schmerz:"6"}}, vor:{ventral:"100"}});
  const z = M.rumpfAuswertung(r), v = z.find(x=>x.id==="ventral"), d = z.find(x=>x.id==="dorsal");
  ok(v.stufe==="genügend" && nah(v.anteil,120/152.5*100) && nah(v.aend.proz,20) && v.aend.echt, "Rumpf: Auswertung ventral");
  ok(d.stufe==="" && d.anteil===null && d.aend===null && d.schmerzWert===6, "Rumpf: Abbruch wegen Schmerz nicht bewertet");
  const s2 = M.sanitizeR({geschl:"x", sportler:"nein", k:{ventral:{abbruch:"weg", ort:"A".repeat(99)}}, vor:{datum:"gestern"}});
  ok(s2.geschl==="m" && s2.sportler===true && s2.k.ventral.abbruch==="" && s2.k.ventral.ort.length===60 && s2.vor.datum==="", "Rumpf: sanitizeR");
  ok(JSON.stringify(M.sanitizeR(JSON.parse(JSON.stringify(r))))===JSON.stringify(r), "Rumpf: sanitizeR bleibt stabil");
}

// Tests Kreuzband
{
  const nah = (a,b)=> a!==null && a!==undefined && Math.abs(a-b)<1e-9;
  const a = M.sanitizeA({seite:"links", side:{g:"55", v:"44"}, hop:{g:["150","160",""], v:["120","128","124"]}});
  const z = M.aclAuswertung(a), sh = z.find(x=>x.id==="side"), hp = z.find(x=>x.id==="hop");
  ok(nah(sh.lsi,80) && nah(sh.rg,100) && nah(sh.rv,80) && sh.ref===55, "Kreuzband: Side Hop LSI und Referenz");
  ok(hp.g===160 && hp.v===128 && nah(hp.lsi,80) && nah(hp.rv,128/150*100), "Kreuzband: Hop bester Versuch");
  const b = M.aclAuswertung(M.sanitizeA({...a, abstand:"30"})).find(x=>x.id==="side");
  ok(b.ref===null && b.rg===null && nah(b.lsi,80), "Kreuzband: Referenz nur bei 40 cm");
  const c = M.sanitizeA({abstand:"35", seite:"oben", hop:{g:"x"}, refHop:150});
  ok(c.abstand==="40" && c.seite==="rechts" && c.hop.g.length===3 && c.refHop==="150", "Kreuzband: sanitizeA");
  ok(JSON.stringify(M.sanitizeA(JSON.parse(JSON.stringify(a))))===JSON.stringify(a), "Kreuzband: sanitizeA bleibt stabil");
}

{ // Tests: Auswahl und Patient
  const nah = (a,b)=> a!==null && Math.abs(a-b)<1e-9;
  ok(M.TEST_IDS.length===10 && new Set(M.TEST_IDS).size===10 && M.TESTGRUPPEN.length===3, "Patient: 10 Tests in 3 Gruppen, ids eindeutig");
  ok(M.sanitize({modus:"rumpf"}).modus==="tests" && M.sanitize({modus:"acl"}).modus==="tests" && M.sanitize({modus:"tests"}).modus==="tests", "Patient: alte Knöpfe Rumpf/Kreuzband → Tests");
  const p = M.sanitizeP({name:"Muster Max", svn:"1980010112345", seite:"links", beinL:"90", beinR:"92", geschl:"f", sportler:false, wahl:["faam","x","sls","r_lat"], datum:"2026-12-10", groesse:"180", gewicht:"81"});
  ok(p.name==="Muster Max" && p.svn==="1980010112345" && p.seite==="links" && p.geschl==="f" && p.sportler===false && p.datum==="2026-12-10", "Patient: sanitizeP übernimmt Felder");
  ok(p.wahl.join()==="sls,faam,r_lat", "Patient: Auswahl gefiltert und in fester Reihenfolge");
  const b = M.beinFuer(p); ok(b.v==="90" && b.g==="92", "Patient: Beinlänge verletzt = linke bei Seite links");
  const b2 = M.beinFuer({...p, seite:"rechts"}); ok(b2.v==="92" && b2.g==="90", "Patient: Beinlänge Seite rechts");
  ok(nah(M.bmi("180","81"), 25) && M.bmi("", "80")===null && M.bmi("1,8","80")===null, "Patient: BMI (Grösse in cm)");
  ok(M.gruppeAn(p,"sg") && !M.gruppeAn(p,"kb") && M.gruppeAn(p,"rk"), "Patient: Gruppe an, wenn ein Test daraus gewählt");
  const leer = M.sanitizeP(null); ok(leer.seite==="rechts" && leer.wahl.length>0 && M.sanitizeP({wahl:[]}).wahl.length===0, "Patient: Vorgabe und leere Auswahl");
}

console.log(fehler ? `${fehler} Fehler` : "motorik: alles grün");
process.exit(fehler ? 1 : 0);
