/** Original procedural surfaces for the isolated Mistbell Village visual trial. */
import * as T from 'three';

export type PreviewStyle = 'hd' | 'retro';
const random = (seed: number) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
function canvasTexture(w: number, h: number, mode: PreviewStyle, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.magFilter = mode === 'hd' ? T.NearestFilter : T.LinearFilter;
  texture.minFilter = mode === 'hd' ? T.NearestMipmapLinearFilter : T.LinearMipmapLinearFilter;
  texture.anisotropy = 4;
  return texture;
}

function surface(index: number, mode: PreviewStyle) {
  const hd = mode === 'hd', size = hd ? 128 : 96;
  const palettes = hd
    ? [['#444c56','#969b9a','#bfc1ad'], ['#253e37','#42694e','#7c915b'], ['#203f40','#41645b','#77907a'],
       ['#524038','#a08669','#d2b693'], ['#585657','#a29b8e','#ded7bf'], ['#343e50','#657a92','#9eacb2'],
       ['#4e3831','#98634e','#c99378'], ['#695d51','#9e8e73','#d7c299'], ['#4e494b','#a0a0a0','#e0dacc']]
    : [['#928678','#c3b5a0','#e4d5bc'], ['#527a3c','#81a951','#c1ca76'], ['#406f4e','#7caa6b','#b9d38b'],
       ['#735534','#bc965e','#ddbc87'], ['#918172','#c9bbaa','#efdfc6'], ['#4f6282','#91aac4','#c5d2d7'],
       ['#804d40','#bf886c','#e9b494'], ['#987e56','#cdb38a','#e8cf9e'], ['#716c68','#bfb8a9','#f2e6d4']];
  const [dark, mid, light] = palettes[index];
  const r = random(373 + index * 97);
  return canvasTexture(size, size, mode, c => {
    c.fillStyle = dark;
    c.fillRect(0, 0, size, size);
    const rect = (x:number, y:number, w:number, h:number, color:string, opacity = 1) => {
      c.globalAlpha = opacity;
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
      c.globalAlpha = 1;
    };
    if ([1,2,7].includes(index)) {
      c.fillStyle = mid;
      c.fillRect(0,0,size,size);
      // Small interleaving vegetation/dirt clusters, not uncorrelated screen grain.
      for (let i=0;i<(hd?1080:480);i++) {
        const x = Math.floor(r()*size), y = Math.floor(r()*size);
        const w = 1+Math.floor(r()*(hd?4:6)), h = 1+Math.floor(r()*(hd?3:5));
        rect(x,y,w,h,r()>.54?dark:light, .17+r()*.5);
      }
      if(index!==7) for(let i=0;i<40;i++){
        const x=Math.floor(r()*size), y=Math.floor(r()*size);
        rect(x,y,1,3,light,.6); rect(x-1,y+1,1,2,dark,.6); rect(x+1,y+2,2,1,light,.4);
      }
    } else {
      const rows = index === 8 ? 3 : index===3 ? 8 : index===4 ? 7 : 4;
      const columns = index===8 ? 12 : index===3 ? 1 : index===4 ? 4 : index===0 ? 2 : 6;
      const h = size/rows, w = size/columns, seam = hd?2:1.35;
      for(let iy=0;iy<rows;iy++) for(let ix=-1;ix<columns;ix++){
        const x=ix*w+(iy%2 && index!==3?w*.5:0), y=iy*h;
        rect(x+seam,y+seam,w-seam,h-seam,mid);
        rect(x+seam,y+seam,w-seam,h-seam,r()>.5?light:dark,r()*.20);
        rect(x+seam,y+seam,w-seam,1.5,light,.67);
        rect(x+w-2,y+seam,1.4,h-seam,dark,.5);
        rect(x+seam,y+h-2,w-seam,1.7,dark,.59);
        // Highlight the bevel on handmade stones and the curved lip of shingles.
        if(index===8) rect(x+seam,y+h-5,w-seam,2,light,.23);
        for(let n=0;n<(hd?28:11);n++) {
          const a=x+seam+r()*(w-seam-2), b=y+seam+r()*(h-seam-2);
          rect(a,b,Math.max(1, r()*(index===3?12:3)),1+r()*2,r()>.5?light:dark,.12+r()*.21);
        }
      }
    }
  });
}
function tree(mode: PreviewStyle, variant: number) {
  const hd = mode === 'hd', size = hd ? 144 : 192;
  const r=random(611+variant*763);
  return canvasTexture(size,size,mode,c=>{
    const px=size/144;
    c.scale(px,px);
    const rect=(x:number,y:number,w:number,h:number,col:string,alpha=1)=>{
      c.fillStyle=col;c.globalAlpha=alpha;c.fillRect(x,y,w,h);c.globalAlpha=1;
    };
    // Shared tree silhouette, with intentionally different surface languages.
    const clusters: [number,number,number,number][] = [
      [72,31,29,24], [43,50,31,24], [99,51,30,27],
      [30,76,23,24], [60,73,33,31], [94,78,33,29], [116,76,20,24],
      [66,99,25,17], [96,96,20,17],
    ];
    c.strokeStyle=hd?'#332b2d':'#69452f';c.lineWidth=12;c.lineCap='round';
    c.beginPath();c.moveTo(73,139);c.lineTo(70,70);c.lineTo(47,48);
    c.moveTo(72,100);c.lineTo(98,64);c.stroke();
    c.strokeStyle=hd?'#806244':'#b3895d';c.lineWidth=4;
    c.beginPath();c.moveTo(68,136);c.lineTo(67,85);c.stroke();
    const palette=hd?['#122c2c','#214339','#365c40','#557b49','#83985a','#afbc75']:
      ['#446c37','#658e3d','#84a94c','#a5c061','#c6d783','#e5e9a1'];
    // Base canopy and irregular layered leaf groups.
    for(const [cx0,cy0,rx,ry] of clusters) {
      const cx=cx0+(r()-.5)*8,cy=cy0+(r()-.5)*7;
      if(hd) {
        for(let y=-ry;y<=ry;y+=2)
          for(let x=-rx;x<=rx;x+=2){
            const d=(x/rx)**2+(y/ry)**2;
            if(d>1+(r()-.5)*.22)continue;
            const tone=Math.max(0,Math.min(5,Math.floor(2.2-y/ry*1.35-x/rx*.55+r()*1.6-d*.4)));
            rect(Math.floor(cx+x),Math.floor(cy+y),2+(r()>.7?1:0),2,palette[tone]);
          }
        for(let i=0;i<55;i++){
          const a=r()*Math.PI*2,d=Math.sqrt(r())*.78,x=cx+Math.cos(a)*rx*d,y=cy+Math.sin(a)*ry*d;
          rect(Math.floor(x),Math.floor(y),2+Math.floor(r()*4),1+Math.floor(r()*3),palette[y<cy?4:2],.7);
        }
      } else {
        const g=c.createRadialGradient(cx-rx*.33,cy-ry*.4,2,cx,cy,Math.max(rx,ry));
        g.addColorStop(0,palette[4]);g.addColorStop(.55,palette[2]);g.addColorStop(1,palette[0]);
        c.fillStyle=g;c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);c.fill();
        for(let i=0;i<34;i++){
          const a=r()*Math.PI*2,d=Math.sqrt(r())*.8,x=cx+Math.cos(a)*rx*d,y=cy+Math.sin(a)*ry*d;
          c.fillStyle=palette[Math.max(1,Math.min(5,Math.floor(2+(cy-y)/ry+r()*2)))];
          c.globalAlpha=.65;c.beginPath();c.ellipse(x,y,3+r()*5,2+r()*3,r()*Math.PI,0,Math.PI*2);c.fill();c.globalAlpha=1;
        }
      }
    }
  });
}
export function makePreviewMaterials(mode: PreviewStyle) {
  return {
    tiles: Array.from({length:9},(_,i)=>surface(i,mode)),
    trees: Array.from({length:4},(_,i)=>tree(mode,i)),
  };
}
