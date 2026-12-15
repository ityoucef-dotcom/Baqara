// copy the published web app (repo root) into www/ for the native shell
import {createHash} from "node:crypto";
import {cpSync, mkdirSync, rmSync, readFileSync, writeFileSync} from "node:fs";
const root = new URL("../../", import.meta.url).pathname, out = new URL("../www/", import.meta.url).pathname;
rmSync(out, {recursive:true, force:true}); mkdirSync(out, {recursive:true});
for (const f of ["index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"]) cpSync(root+f, out+f);
for (const d of ["adhan","audio","tafsir","data"]) cpSync(root+d, out+d, {recursive:true});
cpSync(new URL("../sounds/", import.meta.url).pathname, out+"sounds", {recursive:true});
// no service worker inside the app: files are already local
let html = readFileSync(out+"index.html","utf8");
// build stamp = same hash as the service worker cache name, so the update button can compare with the site
writeFileSync(out+"build.json", JSON.stringify({v: createHash("md5").update(readFileSync(root+"index.html")).digest("hex").slice(0,8)}));
html = html.replace("window.OFFLINE=true", "window.OFFLINE=true;window.NATIVE_APP=true");
// Capacitor adds its own inline bridge script to the page at run time, which a hash list cannot know in advance,
// so the native build allows inline scripts; everything else in the policy (sources, frames, objects) stays
html = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, m => m.replace(/script-src [^;]*/, "script-src 'self' 'unsafe-inline'"));
writeFileSync(out+"index.html", html);
console.log("www ready");
