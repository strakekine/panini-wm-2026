// Logik der Motorik-App: schneidet den Block zwischen „Reiz-Bausteine“ und „Ende Logik“ aus.
import fs from "node:fs";
const html = fs.readFileSync(new URL("../motorik.html", import.meta.url), "utf8");
const a = html.indexOf("/* ===== Reiz-Bausteine"), b = html.indexOf("/* ===== Ende Logik");
const code = html.slice(a, b) + "\nreturn {SYMBOLE, sanitize, pool, naechsterReiz, nbackNaechster, istZiel, legende, pruefen, VORLAGEN};";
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

// Vorlagen laufen durch sanitize ohne Warnung über fehlende Reize
for(const v of M.VORLAGEN){
  const s = M.sanitize({...v.s, typen: v.s.typen ? {farben:false,pfeile:false,zahlen:false,felder:false,nogo:false, ...v.s.typen} : undefined});
  ok(M.pool(s).length>0, `Vorlage „${v.name}“ hat keine Reize`);
  ok(!M.pruefen(s).length, `Vorlage „${v.name}“ warnt: ${M.pruefen(s)}`);
}

console.log(fehler ? `${fehler} Fehler` : "motorik: alles grün");
process.exit(fehler ? 1 : 0);
