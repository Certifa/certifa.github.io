// Write a .webp next to every writeup screenshot that does not have one yet.
import { readdir, access } from 'node:fs/promises'
import sharp from 'sharp'
const root='public/images/writeups/'
for(const file of await readdir(root,{recursive:true})){
  if(!file.endsWith('.png'))continue
  const out=root+file.replace(/\.png$/,'.webp')
  if(await access(out).then(()=>true,()=>false))continue
  await sharp(root+file).webp({quality:88,smartSubsample:true}).toFile(out)
}
