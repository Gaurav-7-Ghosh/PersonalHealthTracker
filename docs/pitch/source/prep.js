const sharp=require('sharp');
async function round(src,out,crop,r){
  let img=sharp(src); const m=await img.metadata();
  const c=crop||{left:0,top:0,width:m.width,height:m.height};
  const buf=await sharp(src).extract(c).toBuffer();
  const mask=Buffer.from(`<svg width="${c.width}" height="${c.height}"><rect width="${c.width}" height="${c.height}" rx="${r}" ry="${r}"/></svg>`);
  await sharp(buf).composite([{input:mask,blend:'dest-in'}]).png().toFile(out);
  console.log(out,c.width,c.height);
}
(async()=>{
  const P='/mnt/project-files/';
  await round(P+'health-screens/5-today.png','img/today.png',{left:0,top:0,width:1179,height:1450},90);
  await round(P+'health-screens/7-nutrients.png','img/nutrients.png',{left:0,top:0,width:780,height:1560},60);
  await round(P+'muscle-map/front.png','img/front.png',null,40);
  await round(P+'muscle-map/back.png','img/back.png',null,40);
})();
