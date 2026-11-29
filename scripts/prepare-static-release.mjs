import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const target=path.resolve('release-local/site/dist');
if(!fs.existsSync('dist/index.html'))throw new Error('Build output missing; run npm run build.');
if(fs.existsSync(target))throw new Error('Prepared output already exists; refusing to overwrite. Use a new reviewed package location.');
fs.mkdirSync(path.dirname(target),{recursive:true});
fs.cpSync('dist',target,{recursive:true});
fs.mkdirSync(path.join(target,'api'),{recursive:true});
fs.writeFileSync(path.join(target,'api/saathi'),JSON.stringify({mode:'local',adapterConfigured:false})+'\n');
fs.writeFileSync(path.join(target,'_headers'),'/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Permissions-Policy: microphone=(self), camera=()\n/api/saathi\n  Content-Type: application/json; charset=utf-8\n');
const files=[];
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())walk(file);else{const bytes=fs.readFileSync(file);files.push({file:path.relative(target,file).replaceAll('\\','/'),bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')});}}}
walk(target);
if(files.some(f=>f.bytes>25*1024*1024))throw new Error('Asset exceeds fallback free-host maximum size.');
const report={publication:'HELD - unresolved audio distribution permission',directory:target,fileCount:files.length,totalBytes:files.reduce((n,f)=>n+f.bytes,0),largestAssetBytes:Math.max(...files.map(f=>f.bytes)),files};
fs.writeFileSync('release-local/PACKAGE_REPORT.json',JSON.stringify(report,null,2)+'\n');
fs.writeFileSync('release-local/DO_NOT_UPLOAD.txt','Owner hold: unresolved bundled-audio distribution rights. No public upload until rights or replacement is approved.\n');
console.log({publication:report.publication,fileCount:report.fileCount,totalBytes:report.totalBytes,largestAssetBytes:report.largestAssetBytes});
