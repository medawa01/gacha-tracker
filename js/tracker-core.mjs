/* Domain rules for the currency tracker. Kept DOM-free so the browser app and
   Node tests exercise the same calculations and validation rules. */
export const GAMES = [
  { id:"NTE", gemPerPull:160, glitterPerPull:24, glitterName:"Starglitter", targetMult:80, deficitPerPull:160, resinCap:360, regenMin:6,
    defaults:{ gems:35617, rolls:4, glitter:1684, pity:2, target:4, resin:24, thresh:40 } },
  { id:"ZZZ", gemPerPull:160, glitterPerPull:20, glitterName:"Starglitter", targetMult:160, deficitPerPull:160, resinCap:240, regenMin:6,
    defaults:{ gems:28159, rolls:16, glitter:1400, pity:30, target:2, resin:1, thresh:60 } },
  { id:"GFL2", banner:"gfl2.jpg", gemPerPull:150, glitterPerPull:30, glitterName:"Starglitter", targetMult:130, deficitPerPull:160, resinCap:260, regenMin:5,
    defaults:{ gems:62404, rolls:5, glitter:7650, pity:0, target:6, resin:22, thresh:120 } },
  { id:"CZN", gemPerPull:160, glitterPerPull:10, glitterName:"Starglitter", targetMult:120, deficitPerPull:160, resinCap:320, regenMin:6,
    defaults:{ gems:30731, rolls:13, glitter:958, pity:33, target:3, resin:105, thresh:20 } },
  { id:"Endfield", gemPerPull:500, glitterPerPull:25, glitterName:"Starglitter", targetMult:120, deficitPerPull:160, resinCap:360, regenMin:7.2,
    defaults:{ gems:45275, rolls:0, glitter:1200, pity:0, target:2, resin:8, thresh:20 } },
  { id:"WuWa", gemPerPull:160, glitterPerPull:8, glitterName:"Starglitter", targetMult:150, deficitPerPull:160, resinCap:240, regenMin:6,
    defaults:{ gems:22427, rolls:16, glitter:805, pity:67, target:3, resin:1, thresh:180 } },
  { id:"Nikke", gemPerPull:300, glitterPerPull:1, glitterName:"Tickets", targetMult:200, deficitPerPull:300, resinCap:null, regenMin:null,
    defaults:{ gems:70205, rolls:0, glitter:1513, pity:0, target:9 } },
  { id:"Genshin", gemPerPull:160, glitterPerPull:5, glitterName:"Starglitter", targetMult:150, deficitPerPull:160, resinCap:200, regenMin:8,
    defaults:{ gems:43971, rolls:17, glitter:127, pity:0, target:3, resin:5, thresh:40 } },
  { id:"Stella Sora", gemPerPull:300, glitterPerPull:100, glitterName:"Starglitter", targetMult:120, deficitPerPull:160, resinCap:240, regenMin:null,
    defaults:{ gems:92440, rolls:16, glitter:6320, pity:5, target:4 } },
  { id:"HSR", gemPerPull:160, glitterPerPull:20, glitterName:"Starglitter", targetMult:150, deficitPerPull:160, resinCap:300, regenMin:6,
    defaults:{ gems:41843, rolls:15, glitter:1820, pity:90, target:4, resin:22, thresh:60 } },
];

export const FIELDS = [
  ["gems", "Currency", "gemPulls"],
  ["rolls", "Rolls", null],
  ["glitter", "Tokens", "glitterPulls"],
  ["pity", "Pity", null],
  ["target", "Target", "targetPulls"],
];

export function computePulls(g, v){
  const gemPulls = Math.floor((v.gems || 0) / g.gemPerPull);
  const tokenPulls = Math.floor((v.glitter || 0) / g.glitterPerPull);
  const pity = v.pity || 0, target = v.target || 0;
  const eff = gemPulls + (v.rolls || 0) + tokenPulls;
  const need = target * g.targetMult, pulls = need - pity, def = pulls - eff;
  return {
    gemPulls, tokenPulls, pity, target, eff, need, pulls, def,
    short: def > 0,
    needCurrency: def > 0 ? def * g.deficitPerPull : 0,
    pct: pulls <= 0 ? 100 : Math.max(0, Math.min(100, eff / pulls * 100)),
  };
}

export function computeResin(g, v, now){
  if(!g.resinCap || !g.regenMin) return null;
  const t = v.checked ? new Date(v.checked) : null;
  if(!t || isNaN(t)) return null;
  const elMin = Math.max(0, (now - t.getTime()) / 60000);
  const cur = Math.min(g.resinCap, (v.resin || 0) + elMin / g.regenMin);
  const thresh = v.thresh || 0;
  return { t, elMin, cur, thresh, fullH:(g.resinCap-cur)*g.regenMin/60, xH:Math.max(0,(thresh-cur)*g.regenMin/60) };
}

export function planSync({hasRemote, same, remoteT, localT, synced, linked}){
  if(!hasRemote) return "push";
  if(same) return "settle";
  if(remoteT <= localT) return "push";
  return (!linked || localT > synced) ? "ask" : "pull";
}

export function validCznPulls(value){
  return Array.isArray(value) && value.every(x=>x && typeof x==="object" && !Array.isArray(x)
    && typeof x.n==="string" && x.n.trim()!=="" && Number.isInteger(x.p) && x.p>=0 && x.p<=70
    && (x.ego==null || typeof x.ego==="string"));
}

export function validZzzPulls(value){
  return Array.isArray(value) && value.every(x=>x && typeof x==="object" && !Array.isArray(x)
    && typeof x.n==="string" && x.n.trim()!=="" && Number.isInteger(x.p) && x.p>=0 && x.p<=90
    && (x.mindscape==null || typeof x.mindscape==="string"));
}

export function sameCloud(a, b){
  const sameGames = GAMES.every(g=>JSON.stringify((a && a.games && a.games[g.id]) || {}) === JSON.stringify((b && b.games && b.games[g.id]) || {}));
  return sameGames
    && (!(a && a.czn !== undefined) || JSON.stringify(a.czn) === JSON.stringify((b && b.czn) || []))
    && (!(a && a.zzz !== undefined) || JSON.stringify(a.zzz) === JSON.stringify((b && b.zzz) || []));
}

export function fmtDur(h){
  if(!isFinite(h) || h < 0) return "—";
  if(h <= 0) return "full";
  const m = Math.round(h * 60);
  return Math.floor(m / 60) > 0 ? `${Math.floor(m/60)}h ${m%60}m` : `${m%60}m`;
}

const pad2 = n => String(n).padStart(2, "0");
export function fmtStamp(d){
  return `${pad2(d.getDate())}/${pad2(d.getMonth()+1)}/${String(d.getFullYear()).slice(-2)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
