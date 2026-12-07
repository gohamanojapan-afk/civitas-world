// Run from repository root; output stays local and is never uploaded.
import {readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {readLocalGeographyBundle} from "../world/local-geography-bundle.mjs";
const earthSha256=createHash("sha256").update(await readFile("world/data/earth-v1.json")).digest("hex");
const references={};
for(const arg of process.argv.slice(2)){
 const at=arg.indexOf("=");
 if(at<1||Object.hasOwn(references,arg.slice(0,at)))throw Error("Use unique key=path arguments");
 references[arg.slice(0,at)]=JSON.parse(await readFile(arg.slice(at+1),"utf8"));
}
const bundle={version:1,kind:"civitas-local-geography",earthSha256,references};
readLocalGeographyBundle(bundle,earthSha256);
await writeFile("local-geography-bundle.json",JSON.stringify(bundle),{flag:"wx",mode:0o600});
console.log("Local reference bundle created; do not publish.");
