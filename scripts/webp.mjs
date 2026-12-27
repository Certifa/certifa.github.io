// Write a .webp next to every writeup screenshot and box icon that does not have one yet.
import { readdir, access } from 'node:fs/promises'
import sharp from 'sharp'
const root='public/images/writeups/'
for(const file of await readdir(root,{recursive:true})){
  if(!file.endsWith('.png'))continue
  const out=root+file.replace(/\.png$/,'.webp')
  if(await access(out).then(()=>true,()=>false))continue
  await sharp(root+file).webp({quality:88,smartSubsample:true}).toFile(out)
}
// The box icons: 128 px is enough for the largest place they are shown (62 px) on a sharp screen.
const icons='public/og-avatars/'
for(const file of await readdir(icons)){
  if(!file.endsWith('.png'))continue
  const out=icons+file.replace(/\.png$/,'.webp')
  if(await access(out).then(()=>true,()=>false))continue
  await sharp(icons+file).resize(128).webp({quality:86}).toFile(out)
}
