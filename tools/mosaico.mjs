// node mosaico.mjs lat lon z R out.jpg
import sharp from 'file:///C:/Users/aleja/HLF/node_modules/sharp/dist/index.cjs';
const [lat,lon,z,R,out]=[+process.argv[2],+process.argv[3],+process.argv[4],+process.argv[5],process.argv[6]];
const n=2**z, cx=Math.floor((lon+180)/360*n), cy=Math.floor((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*n);
const comps=[];
for(let dx=-R;dx<=R;dx++)for(let dy=-R;dy<=R;dy++){
  const u=`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${cy+dy}/${cx+dx}`;
  const b=Buffer.from(await (await fetch(u)).arrayBuffer());
  comps.push({input:b,left:(dx+R)*256,top:(dy+R)*256});
}
const S=(2*R+1)*256;
await sharp({create:{width:S,height:S,channels:3,background:'#000'}}).composite(comps).jpeg({quality:75}).toFile(out);
console.log('tile0',cx-R,cy-R,'z',z);
