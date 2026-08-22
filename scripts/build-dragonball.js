const fs=require('fs');
const path=require('path');
const root=path.resolve(__dirname,'..');
const templatePath=path.join(root,'quiz','dragonball','template.html');
const qDir=path.join(root,'quiz','dragonball','questions');
const outPath=path.join(root,'dragonball.html');
const template=fs.readFileSync(templatePath,'utf8');
const files=fs.readdirSync(qDir).filter(f=>f.endsWith('.json')).sort();
let pool=[];
for(const file of files){
 const chunk=JSON.parse(fs.readFileSync(path.join(qDir,file),'utf8'));
 if(!Array.isArray(chunk))throw new Error(`${file} must be an array`);
 for(const q of chunk){
  if(!q||typeof q.q!=='string'||typeof q.a!=='string'||!Array.isArray(q.c)||q.c.length!==3||!['normal','hard'].includes(q.mode))throw new Error(`Invalid question in ${file}`);
  pool.push(q);
 }
}
const normal=pool.filter(x=>x.mode==='normal').length;
const hard=pool.filter(x=>x.mode==='hard').length;
if(normal<50||hard<50)throw new Error(`Question shortage: normal=${normal}, hard=${hard}`);
const html=template.replace('__QUESTION_POOL__',JSON.stringify(pool));
fs.writeFileSync(outPath,html,'utf8');
console.log(`Dragon Ball quiz built: normal=${normal}, hard=${hard}`);
