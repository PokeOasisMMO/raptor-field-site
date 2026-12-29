import {writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
if (process.env.DEPLOY_DIGEST) {
  const payload = Buffer.from(Array.from({length:8},(_,i)=>process.env['DEPLOY_PART_'+i]||'').join(''),'base64');
  if (createHash('sha256').update(payload).digest('hex')!==process.env.DEPLOY_DIGEST) throw Error('Release mismatch');
  const files=JSON.parse(gunzipSync(payload).toString());
  for (const key of ['index.mjs','auth.sql','records.sql']) writeFileSync(key,files[key],{mode:0o600});
} else {
  writeFileSync('index.mjs',`import {createServer} from 'node:http';
createServer((req,res)=>{const health=req.url==='/health';res.writeHead(health?200:503,{'Cache-Control':'no-store'});res.end(health?'OK':'Raptor Field is being configured.');}).listen(Number(process.env.PORT)||10000,'0.0.0.0');`);
}
