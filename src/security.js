/* ----- الأمان: تنظيف البيانات المحفوظة والمستوردة (رمز النقل) حتى لا تحمل أكواداً ----- */
const BAD_KEYS = new Set(["__proto__", "constructor", "prototype"]);
function cleanData(o, depth){
  if (depth > 12 || o === null || typeof o !== "object") return;
  for (const k of Object.keys(o)){
    if (BAD_KEYS.has(k)){ delete o[k]; continue; }
    const v = o[k];
    if (typeof v === "string") o[k] = v.replace(/[<>]/g, "");
    else if (typeof v === "object") cleanData(v, depth + 1);
  }
}
function cleanCity(){ const c = S.pr && S.pr.city; if (c && typeof c.name === "string") c.name = c.name.replace(/[<>"'`&]/g, "").slice(0, 40);
  if (c && (typeof c.lat !== "number" || typeof c.lng !== "number" || !isFinite(c.lat) || !isFinite(c.lng))) delete S.pr.city; }
cleanData(S, 0); cleanCity();
const _loadSec = load;
load = function(obj){ if (obj && typeof obj === "object"){ obj = JSON.parse(JSON.stringify(obj)); cleanData(obj, 0); } _loadSec(obj); cleanData(S, 0); cleanCity(); };
const _saveSec = save;
save = function(){ cleanCity(); return _saveSec.apply(this, arguments); };
