/**
 * Generate the Open Graph share cards.
 *
 * Run with `npm run og`. Output is committed to public/og/ rather than
 * produced during `astro build`, because the Vercel build image has no
 * guarantee of the drawing toolchain and a missing share image is a silent
 * failure on LinkedIn.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'og');
mkdirSync(outDir, { recursive: true });

const CARDS = [
  {
    file: 'home.png',
    kicker: 'AI VISIBILITY FOR HIGHER ED',
    title: 'When students ask AI about your college, what does it say?',
  },
  {
    file: 'snapshot.png',
    kicker: 'FREE · NO CALL REQUIRED',
    title: 'AI Visibility Snapshot',
    sub: 'Five engines. Ten student questions. You and three peers.',
  },
  {
    file: 'audit.png',
    kicker: 'FIXED PRICE',
    title: 'AI Visibility Audit',
    sub: 'What the engines say, why, and which pages to change first.',
  },
  {
    file: 'index.png',
    kicker: 'THE HEDGEROW AI VISIBILITY INDEX',
    title: 'Who AI recommends when students ask about college.',
  },
];

/* Rendering is done by Python/Pillow: it is already a dependency of this
   repo's tooling and needs no browser. */
const script = `
import sys, json, math
from PIL import Image, ImageDraw, ImageFont

PAPER=(225,232,213); MINT=(204,255,204); VIOLET=(153,51,255); MIDNIGHT=(51,0,102)
CREAM=(255,255,204); FRAMESET=(212,220,198); GREY=(102,102,102)
W,H = 1200,630

def font(names, size):
    for n in names:
        try: return ImageFont.truetype(n, size)
        except OSError: continue
    return ImageFont.load_default(size)

SERIF = ["/System/Library/Fonts/Supplemental/Georgia Bold.ttf",
         "/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf"]
SANS  = ["/System/Library/Fonts/Supplemental/Arial Bold.ttf",
         "/System/Library/Fonts/Helvetica.ttc"]

def wrap(draw, text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=f) <= maxw: cur = t
        else:
            if cur: lines.append(cur)
            cur = w
    if cur: lines.append(cur)
    return lines

GRID = ['NNNNNNNNNNNNNNNN','NNVVVVVNNVVVVVNN','NVVVVVVNNVVVVVVN','NVVVVVVNNVVVVVVN',
        'NVVVVVVNNVVVVVVN','NVVVVVVNNVVVVVVN','NVVVVVVVVVVVVVVN','NVVCCCCCCCCCCVVN',
        'NVVCCCCCCCCCCVVN','NVVVVVVVVVVVVVVN','NVVVVVVNNVVVVVVN','NVVVVVVNNVVVVVVN',
        'NVVVVVVNNVVVVVVN','NVVVVVVNNVVVVVVN','NNVVVVVNNVVVVVNN','NNNNNNNNNNNNNNNN']
PAL = {'N':MINT,'V':VIOLET,'C':CREAM}

for card in json.loads(sys.argv[1]):
    im = Image.new('RGB',(W,H),PAPER); d = ImageDraw.Draw(im)

    # hedgerow horizon along the bottom
    pts=[(x, H*0.80 + 14*math.sin(x/190.0)) for x in range(0,W+1,8)]
    d.polygon(pts+[(W,H),(0,H)], fill=FRAMESET)
    r=34
    for i in range(-1,20):
        cx=i*68+20; cy=H*0.845+9*math.sin(i*1.1)
        d.ellipse([cx-r,cy-r,cx+r,cy+r], fill=VIOLET)
    d.rectangle([0,H*0.857,W,H*0.857+22], fill=VIOLET)

    # pixel H mark
    px,ox,oy = 5,64,54
    for y,row in enumerate(GRID):
        for x,ch in enumerate(row):
            if ch in PAL:
                d.rectangle([ox+x*px,oy+y*px,ox+x*px+px-1,oy+y*px+px-1], fill=PAL[ch])
    d.rectangle([ox-3,oy-3,ox+16*px+2,oy+16*px+2], outline=MIDNIGHT, width=3)

    f_word = font(SANS, 30)
    d.text((ox+16*px+22, oy+12), "HEDGEROW", font=f_word, fill=VIOLET)

    f_kick = font(SANS, 21)
    d.text((64, 168), card['kicker'], font=f_kick, fill=GREY)

    f_title = font(SERIF, 64)
    lines = wrap(d, card['title'], f_title, W-128)
    y = 210
    for line in lines[:3]:
        d.text((64, y), line, font=f_title, fill=MIDNIGHT); y += 74

    if card.get('sub'):
        f_sub = font(SANS, 25)
        for line in wrap(d, card['sub'], f_sub, W-128)[:2]:
            d.text((64, y+12), line, font=f_sub, fill=GREY); y += 34

    # Cream, not midnight: this line sits on the violet band (4.78:1).
    d.text((64, H-54), "hedgerowdigital.com", font=font(SANS,20), fill=CREAM)
    im.save(sys.argv[2] + "/" + card['file'], optimize=True)
    print("  " + card['file'])
`;

console.log('Writing share cards to public/og/');
execFileSync('python3', ['-c', script, JSON.stringify(CARDS), outDir], {
  stdio: 'inherit',
});
