"""Pack the painted NPC views into the game's horizontal slices. Requires NumPy and Pillow."""
import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "art/characters/npc-views"
OUT = ROOT / "src/assets/npc-stacks"
WIDTH, DEPTH, LAYERS = 48, 40, 60
Z, Y, X = np.ogrid[0:LAYERS, -19.5:20.5, -23.5:24.5]
INK, PAPER, BRASS = "#292535", "#fff0c6", "#dcab64"
LEATHER, SOLE, STEEL = "#825842", "#423849", "#87969b"


def rgb(value):
    return np.array(list(bytes.fromhex(value[1:])))


def tint(a, b, amount):
    return "#" + bytes(np.rint(rgb(a) * (1-amount) + rgb(b) * amount).astype("uint8")).hex()


class Model:
    def __init__(self):
        self.data = np.zeros((LAYERS, DEPTH, WIDTH, 4), dtype="uint8")

    def fill(self, mask, col):
        self.data[np.broadcast_to(mask, self.data.shape[:3])] = [*rgb(col), 255]

    def shaded(self, mask, light, col):
        self.fill(mask, tint(col, INK, .28))
        self.fill(mask & (light > -.22), col)
        self.fill(mask & (light > .65), tint(col, PAPER, .26))

    def oval(self, x, y, z, w, d, h, col, clip=True):
        nx, ny, nz = (X-x)/w, (Y-y)/d, (Z-z)/h
        self.shaded((nx*nx + ny*ny + nz*nz <= 1) & clip, -.55*nx + .25*ny + .72*nz, col)

    def box(self, x, y, z, w, d, h, col):
        mask = (abs(X-x) <= w) & (abs(Y-y) <= d) & (abs(Z-z) <= h)
        self.shaded(mask, .8*(Z >= z+h-1) + .3*(X <= x-w+1) - .5*(X >= x+w-1), col)

    def tube(self, start, end, radius, col):
        a, b, c = start
        dx, dy, dz = np.subtract(end, start)
        t = np.clip(((X-a)*dx + (Y-b)*dy + (Z-c)*dz)/(dx*dx+dy*dy+dz*dz), 0, 1)
        nx, ny, nz = X-a-t*dx, Y-b-t*dy, Z-c-t*dz
        self.shaded(nx*nx + ny*ny + nz*nz <= radius*radius, (-.55*nx+.25*ny+.72*nz)/radius, col)


def garment(m, art, width, hem):
    coat, trim, dress = art['coat'], art['trim'], art['dress']
    mantle = dress in ('cape', 'shawl')
    heights = [hem, 18, 23, 31, 35, 37]
    width_at = np.interp(Z, heights, [width+2, width, width-2, width, width+1, 4])
    depth = np.interp(Z, heights, [7.5, 7, 6, 7, 6, 4])
    nx, ny = X/width_at, Y/depth
    shell = (nx*nx + ny*ny <= 1) & (Z >= hem) & (Z <= 37)
    light = -.65*nx + .38*ny
    m.shaded(shell, light, coat)
    seam = abs(abs(X) - (35-Z)*.19-2) < 1.15
    m.fill(shell & (Y < -2) & seam, tint(coat, INK, .25))
    m.fill(shell & (Z == hem+1), tint(trim, coat, .25))
    if dress == 'apron':
        apron = (Y >= 0) & (abs(X)<np.where(Z < 23, 8, 5)) & (Z<34)
        m.shaded(shell & apron, light, trim)
        m.fill(shell & apron & (Z>18) & (Z<23) & (X>0), tint(trim,coat,.48))
        pocket = apron & shell & (Z>=17) & (Z<=22) & (abs(X-1)<4)
        m.fill(pocket, tint(trim, LEATHER, .35))
        m.fill(pocket & (Z==22), PAPER)
        m.fill(shell & (Y<0) & (abs(X-(Z-30)*.66)<1.3), trim)
        m.box(0,-6,22,6,2,1,trim)
    elif dress in ('vest','uniform'):
        m.fill(shell & (Y>0) & (abs(X) < (36-Z)*.12+1), tint(coat, INK, .55))
        m.fill(shell & (abs(Z-21)<1.2), LEATHER)
        for z in [25,30]:
            for x in [-3,3]:
                m.box(x,6,z,1,1.3,1,BRASS)
    elif dress == 'sling':
        m.tube((-7,5,34),(6,7,24),1.8,trim)
        m.oval(2,7,23,6,3.2,3.2,trim)
    if mantle:
        # A shorter front opens at the brooch. Two deep pleats run down the back.
        edge = (24 if dress=='shawl' else 13) + np.where(Y>0,(Y/8)*5,0) + abs(X)*.23
        radius = width + 3 - (Z-24)*.18
        cape = ((X/radius)**2 + ((Y+1)/8.4)**2 <= 1) & (Z >= edge) & (Z <= 36-abs(X)*.17)
        cloth = trim if dress=='shawl' else coat
        m.shaded(cape, -.64*X/radius + .3*Y/9, cloth)
        m.fill(cape & (Z < edge+1.9), tint(cloth, INK, .42))
        m.fill(cape & (Y < -3) & seam, tint(cloth, INK, .35))
        m.fill(cape & (Z>=edge+2) & (Z<edge+3.5), tint(trim, PAPER, .27))
        # Woven diamond directly below the collar, matching the village lantern motif.
        motif = abs(X) + abs(Z-30)
        m.fill(cape & (Y<-4) & (motif>=2) & (motif<4), trim)
        m.fill(shell & (Y>0) & (abs(abs(X)-5)<1.2) & (Z<22), tint(coat, INK, .28))
    m.oval(0,6,35,5,2.8,2.5,trim)
    m.oval(1,8,33,1.9,1.7,1.8,BRASS)


def head(m, art, key, z):
    skin, hair, trim, coat = [art[k] for k in ('skin','hair','trim','coat')]
    style = art['head']
    m.oval(0,-1,z+1,9,7.8,10.1,hair)
    m.oval(0,1.8,z,8.1,6.9,8.6,skin)
    for sign in [-1, 1]:
        m.oval(sign*7.8,1.4,z-.6,1.6,2,2.5,skin)
        m.box(sign*3.5,6.1,z+.7,1.5,3.1,1.8,INK)
        m.box(sign*3.5-.6,7.8,z+1.8,.6,1.7,.6,'#f3e0c2')
        m.box(sign*3.5,6.6,z+3.3,1.8,1.8,.65,tint(hair,INK,.38))
    m.oval(0,8,z-1.5,1.7,1.6,1.6,tint(skin,LEATHER,.12))
    m.box(.5,6.3,z-4.3,1.6,2.4,.65,tint(skin, '#893e40',.65))
    # The fringe opens above the eyes and the nape is visible from behind.
    part = (Z > z+5+(X*.17)) | (Y < -1) | ((abs(X)>6.2) & (Z>z-.7))
    m.oval(0,-.4,z+2.4,9,8,9.4,hair,part)
    if style in ('bun','braids','loose','goggles'):
        for x in [-5,0,5]:
            m.oval(x,-4.8,z+5,3,3.6,5.8,tint(hair,INK,.14))
        m.oval(-3,4,z+6.6,5.4,3.3,3.1,tint(hair,PAPER,.24))
    if style=='bun':
        m.oval(-2,-7,z+6,5.6,5.2,5.6,hair)
        m.tube((-6,-8,z+6),(3,-9,z+8),1.2,trim)
        if key=='archive-host':
            for x in [-3.5,3.5]:
                m.box(x,8,z+.5,2.7,1,2.1,INK)
                m.box(x,9,z+.5,1.6,.6,1.1,'#b5c7c1')
            m.box(0,8.5,z+1,.9,.7,.7,BRASS)
    elif style in ('cap','hat'):
        brim = 13.5 if style=='hat' else 10.2
        m.oval(0,1.6,z+5.5,brim,brim*.83,2.3,tint(coat,INK,.26))
        m.oval(-.5,-.7,z+7.8,9.4,8.5,5.2,coat)
        m.oval(0,-.5,z+7,9.5,8.7,3.5,trim,abs(Z-z-7)<1.05)
        m.box(0,7.8,z+8,1.7,1.2,1.8,BRASS)
    elif style=='hood':
        hood = (Y < 1) | (abs(X)>7) | (Z>z+5.5+abs(X)*.12)
        m.oval(0,-1.4,z+1,11,9.8,13,coat,hood)
        m.oval(-2,-6.8,z+9.5,5.5,6,3.8,tint(coat,PAPER,.13))
        for x in [-8,8]:
            m.tube((x,3,z+2),(x*.85,5,z-6),1.6,trim)
    elif style in ('wrap','kerchief'):
        m.oval(0,-.7,z+3.8,9.7,8.8,8,trim,(Z>z+4-X*.14)|(Y<0))
        m.oval(0,-1,z+6,9.6,8.8,5.2,tint(trim,coat,.42),abs(Z-z-6-X*.16)<1.2)
        m.oval(-5,-7,z+1,3.1,3,3.5,trim)
        m.tube((-5,-7,z+1),(-7,-7,z-6),2,trim)
    elif style=='braids':
        for sign in [-1,1]:
            for i in range(3):
                m.oval(sign*(8+i*.45),.4+i*.6,z-i*3.3,2.9-i*.25,3,3.3,hair)
            m.box(sign*9,2,z-8,1.9,1.8,1.1,trim)
    elif style=='goggles':
        m.oval(0,-.5,z+5.5,9.4,8.2,3,LEATHER,abs(Z-z-5.5)<1.6)
        for x in [-4.2,4.2]:
            m.box(x,6.9,z+5.5,3.8,2,3,BRASS)
            m.box(x,8.8,z+5.5,2.8,.9,2,'#42697c')
            m.box(x-1,9.5,z+6.2,1,.65,.8,'#b3efe4')
    elif key=='past-loren':
        m.tube((-4,5,z+8),(-7,6,z+2),2.1,hair)


def equipment(m, art, key):
    p, trim = art['prop'], art['trim']
    if p == 'none':
        return
    if p == 'pack':
        m.box(2,-7,23,7,4.6,8,LEATHER)
        m.oval(2,-8,31.1,8.4,5,3.4,tint(LEATHER,PAPER,.22))
        for x in [-2.2,6.2]:
            m.box(x,-11.4,23,1.2,.9,7.6,BRASS)
            m.tube((x,-6,32),(x,5.4,26),1.1,LEATHER)
        m.box(2,-12,24,1.6,.8,1.6,trim)
    elif p=='lantern':
        for x in [12,18]:
            m.tube((15,5,22),(x,5,17),1,BRASS)
        m.box(15,5,12,3.6,3,4.8,'#ffd980')
        for x in [11.5,18.5]:
            for y in [2.5,7.5]:
                m.box(x,y,12,.8,.8,5,LEATHER)
        m.box(15,7.9,12,2.1,.8,3.2,'#fff0ac')
        m.box(15,8,9.2,2.9,.7,.8,BRASS)
        for z in [7,17]:
            m.oval(15,5,z,5.3,4.5,2,BRASS)
    elif p in ('letter','book','ticket'):
        book = p=='book'
        m.box(10,7.8,23,5.2,2,5.4 if book else 3.2,tint(trim,INK,.48) if book else PAPER)
        m.box(10,9.6,23,4.1,.7,4.6 if book else 2.7,art['coat'] if book else '#e6cba0')
        m.box(11,10,23,1.5,.9,1.4,BRASS if book else '#b4564b')
        if book:
            m.box(10,7.5,28.3,4.2,1.2,.7,PAPER)
    elif p=='boat':
        hull = (abs(X-8)<8) & (abs(Y-9)<3.5) & (Z>=21) & (Z<24+abs(X-8)*.43) & (Z>20+abs(X-8)*.25)
        m.shaded(hull, .8*(Y>9)-.3,PAPER)
        m.fill((abs(X-7)+(Z-24)<5) & (Z>=24) & (abs(Y-9)<1.6), '#e9cb91')
    elif p in ('reed','staff','sword'):
        x = 14
        m.tube((x,5,4),(x,5,31),1.4,LEATHER if p=='staff' else STEEL)
        if p=='reed':
            for tip in [-2.5,2.5]:
                m.tube((x,5,31),(x+tip,5,36),1.4,BRASS)
        elif p=='sword':
            m.box(x,5,24,4.1,1.5,1.4,BRASS)
            m.box(x,5,14,1.9,1.4,8.5,'#b6c6d5')
        else:
            m.oval(x,5,32,2.4,2.4,2.8,STEEL)
    elif p=='bowl':
        m.oval(9,9,23,5.3,4.3,4,trim,Z<=23.8)
        m.oval(9,9,24,4.8,3.6,1,LEATHER)
    elif p=='flask':
        m.oval(13,6,18,3.8,3.5,4.7,'#6a9c91')
        m.box(13,6,23,1.6,1.5,2,BRASS)


def draw(key, art):
    m = Model()
    width = 10.5 if key in ('elder','merchant','resident-c','station-mother') else 8.7
    head_z = 43 if key in ('elder','child','ticket-owner') else 45
    for sign in [-1,1]:
        x = sign*4.4
        m.oval(x,1,10,3.4,4.1,9,tint(art['coat'],INK,.55))
        m.oval(x,2.4,3.2,4,5.6,3.6,SOLE)
        m.oval(x,3.5,4.4,3.6,4.4,2.4,LEATHER)
    m.oval(0,0,36,4.4,3.8,4.5,art['skin'])
    garment(m,art,width,9 if art['dress'] in ('shawl','cape') else 12)
    for sign in [-1,1]:
        hand_x = sign*(13 if art['prop'] in ('reed','staff','sword','lantern','flask') else 9)
        hand_y = 5 if abs(hand_x)==13 else 7
        m.tube((sign*(width-.6),0,32),(sign*(width+2.5),1,25),3.4,art['coat'])
        m.tube((sign*(width+2.5),1,25),(hand_x,hand_y,23),2.7,art['coat'])
        m.oval(hand_x,hand_y,22.6,2.4,2.5,2.7,art['skin'])
    if key in ('elder','village-echo'):
        for x in [-5, 5]:
            m.oval(x,6.5,19,1.6,1.2,2.4,tint(art['trim'],art['coat'],.4))
    if key in ('highland-workshop','apprentice'):
        for x in [-3,1]:
            m.box(x,6.5,23.5,.8,1,2.6,STEEL)
        m.box(0,7,21.4,4.4,.8,1.4,LEATHER)
    if key=='past-loren':
        for side in [-1,1]:
            m.oval(side*9,0,33.5,5,5.5,3.8,'#92a3bc')
            m.oval(side*9,0,32.5,5.3,5.7,1.2,BRASS)
    equipment(m,art,key)
    head(m,art,key,head_z)
    return m.data


def load_views(path):
    with Image.open(path) as image:
        if image.mode != 'RGBA' or image.size != (2*WIDTH, 2*LAYERS):
            raise ValueError(f'{path}: expected a {2*WIDTH}×{2*LAYERS} RGBA sheet')
        sheet = np.array(image)
    views = []
    for i, width in enumerate((WIDTH, DEPTH, WIDTH, DEPTH)):
        top, left = (i//2)*LAYERS, (i%2)*WIDTH
        view = sheet[top:top+LAYERS, left:left+width][::-1]
        if np.count_nonzero(view[..., 3]) < 200 or not view[0, :, 3].any():
            raise ValueError(f'{path}: empty or misaligned view {i+1}')
        views.append(view)
    return views


def sample_colors(view):
    solid = view[..., 3] > 0
    padded = np.pad(solid, 1)
    interior = solid & padded[:-2, 1:-1] & padded[2:, 1:-1] & padded[1:-1, :-2] & padded[1:-1, 2:]
    # Leave the silhouette stroke to the game renderer. Keep dark seams inside the sprite.
    dark = view[..., :3].max(axis=2) < 53
    points = np.argwhere(solid & (~dark | interior))
    if not len(points):
        points = np.argwhere(solid)
    coords = np.indices(view.shape[:2]).reshape(2, -1).T
    nearest = np.empty_like(coords)
    for start in range(0, len(coords), 128):
        batch = slice(start, start+128)
        distances = ((coords[batch, None] - points) ** 2 * [3, 1]).sum(axis=2)
        nearest[batch] = points[distances.argmin(axis=1)]
    return view[nearest[:, 0], nearest[:, 1]].reshape(view.shape)


def carve(views, prior):
    front, right, back, left = views
    # Back-facing sheets are drawn from the opposing camera. Align all views to world axes.
    back, left = back[:, ::-1], left[:, ::-1]
    across = np.maximum(front[..., 3], back[..., 3]) > 0
    depth = np.maximum(right[..., 3], left[..., 3]) > 0
    palettes = [sample_colors(view) for view in (front, right, back, left)]
    volume = np.zeros_like(prior)
    occupied = np.flatnonzero(across.any(axis=1))
    base_z = np.flatnonzero(prior.any(axis=(1, 2, 3)))
    center_x, center_y = (WIDTH-1)/2, (DEPTH-1)/2
    for z in occupied:
        xs, ys = np.flatnonzero(across[z]), np.flatnonzero(depth[z])
        if not len(ys):
            continue
        # The previous model supplies the depth profile around shoulders, limbs and props.
        prior_z = base_z[int(round(z/occupied[-1]*(len(base_z)-1)))]
        shape = prior[prior_z, ..., 3] > 0
        columns = np.flatnonzero(shape.any(axis=0))
        rows = np.flatnonzero(shape.any(axis=1))
        lo, hi = rows[[0, -1]]
        limits = (lo, hi) if lo < hi else (lo-.5, hi+.5)
        middle = (ys[0]+ys[-1])/2
        for x in xs:
            edge = 0 if x < center_x else -1
            span = max(1, abs(xs[edge]-center_x))
            model_x = round(center_x + (x-center_x)*abs(columns[edge]-center_x)/span)
            model_x = columns[np.argmin(abs(columns-model_x))]
            model_y = np.flatnonzero(shape[:, model_x])
            a, b = np.rint(np.interp(model_y[[0, -1]], limits, ys[[0, -1]])).astype(int)
            if a == b:
                a, b = max(ys[0], a-1), min(ys[-1], b+1)
            run = ys[(ys >= a) & (ys <= b)]
            if not len(run):
                run = ys[np.argsort(abs(ys-(a+b)/2))[:2]]
            for y in run:
                if abs(x-center_x)/span > abs(y-middle)/max(1, ys[-1]-middle)*.8+.28:
                    row = max(0, round(z-abs(x-center_x)*.29))
                    volume[z, y, x] = palettes[1 if x < center_x else 3][row, y]
                else:
                    row = max(0, round(z-abs(y-center_y)*.29))
                    volume[z, y, x] = palettes[0 if y >= middle else 2][row, x]
    # Bridge one-layer gaps where a thin prop's depth falls between sampled pixels.
    gaps = (volume[1:-1, ..., 3] == 0) & (volume[:-2, ..., 3] > 0) & (volume[2:, ..., 3] > 0)
    volume[1:-1][gaps] = volume[:-2][gaps]
    return volume


def paint_cardinal_views(volume, views):
    # Resolve the visible surface at the dialogue camera's pitch before transferring art.
    # This keeps features such as eyes and buttons together across adjacent height slices.
    pitch = .52
    squash, spacing = np.sin(pitch), np.cos(pitch)
    wide, ground = 68, 68
    radius = int(np.ceil(np.hypot(WIDTH, DEPTH)*squash/2))
    x, y = np.meshgrid(np.arange(wide)-(wide-1)/2, np.arange(-radius, radius+1)/squash)
    voxels = volume.reshape(-1, 4)
    strength = np.full(len(voxels), -np.inf)
    for i, ((cosine, sine), view) in enumerate(zip(((1, 0), (0, 1), (-1, 0), (0, -1)), views)):
        mask = view[..., 3] > 0
        colors = sample_colors(view)
        vx = np.floor(x*cosine-y*sine+WIDTH/2).astype(int)
        vy = np.floor(x*sine+y*cosine+DEPTH/2).astype(int)
        inside = (vx >= 0) & (vx < WIDTH) & (vy >= 0) & (vy < DEPTH)
        vx, vy = vx.clip(0, WIDTH-1), vy.clip(0, DEPTH-1)
        surface = np.full((ground+radius+1, wide), -1)
        for z in range(LAYERS):
            visible = inside & (volume[z, vy, vx, 3] > 0)
            first = ground-round(z*spacing)-radius
            surface[first:first+2*radius+1][visible] = (z*DEPTH+vy[visible])*WIDTH+vx[visible]
        margin = (wide-view.shape[1])//2
        for u in np.flatnonzero(mask.any(axis=0)):
            column = surface[:, u+margin]
            ys = np.flatnonzero(column >= 0)
            if not len(ys):
                continue
            zs = np.flatnonzero(mask[:, u])
            mapped_z = np.interp(ys, [ys[0]-.25, ys[-1]+.25], zs[[-1, 0]])
            rows = np.rint(.35*(ground-ys)/spacing+.65*mapped_z).astype(int).clip(0, LAYERS-1)
            for voxel, row in zip(column[ys], rows):
                span = np.flatnonzero(mask[row])
                if not len(span):
                    continue
                inset = min(u-span[0], span[-1]-u) / max(2, span[-1]-span[0])
                score = inset + (.08 if i in (0, 2) else 0) - .16*(not mask[row, u])
                if score >= strength[voxel]:
                    voxels[voxel] = colors[row, u]
                    strength[voxel] = score


def pack(views, art, key):
    volume = carve(views, draw(key, art))
    paint_cardinal_views(volume, views)
    if not volume[0, ..., 3].any() or not volume[30, ..., 3].any():
        raise ValueError(f'{key}: missing ground contact or torso')
    # Use the same channel quantization as the two hero atlases.
    volume[..., :3] = np.minimum(255, np.rint(volume[..., :3]/8)*8).astype(np.uint8)
    return Image.fromarray(volume.transpose(1, 0, 2, 3).reshape(DEPTH, WIDTH*LAYERS, 4))


if __name__ == '__main__':
    roster = json.loads(subprocess.check_output([
        'node', '--import', 'tsx', '--input-type=module', '-e',
        "import {TRAVELER_ART} from './src/character-art.ts'; console.log(JSON.stringify(TRAVELER_ART))",
    ], cwd=ROOT))
    sheets = {key: pack(load_views(SOURCE / f'{key}.png'), art, key) for key, art in roster.items()}
    OUT.mkdir(parents=True, exist_ok=True)
    for key, strip in sheets.items():
        strip.save(OUT / f'{key}.png', optimize=True)
