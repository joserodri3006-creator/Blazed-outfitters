from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageEnhance
from pathlib import Path

ROOT = Path('/opt/data/projects/Blazed-outfitters')
OUT = ROOT / 'public/images/campaigns/highnachtsmarkt-giveaway-post.png'
shirt = Image.open(ROOT / 'public/images/campaigns/highnachtsmarkt-giveaway-shirt.jpg').convert('RGB')
W, H = 1080, 1350
SYNE = '/opt/data/assets/blazed-fonts/Syne.ttf'
BODY = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BODY_BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

# Full-frame product image, darker and slightly desaturated for typography contrast.
bg = ImageOps.fit(shirt, (W, H), method=Image.Resampling.LANCZOS, centering=(0.5, 0.46))
bg = ImageEnhance.Color(bg).enhance(0.72)
bg = ImageEnhance.Contrast(bg).enhance(1.05)
canvas = bg.convert('RGBA')
overlay = Image.new('RGBA', (W, H), (8, 10, 9, 125))
canvas = Image.alpha_composite(canvas, overlay)
d = ImageDraw.Draw(canvas)

WHITE = (250, 248, 241, 240)
MUTED = (250, 248, 241, 180)
LIME = (200, 240, 48, 255)
GRID = (250, 248, 241, 65)
RED = (145, 45, 61, 210)

def ft(path, size, variation=None):
    f = ImageFont.truetype(path, size)
    if variation and hasattr(f, 'set_variation_by_name'):
        f.set_variation_by_name(variation)
    return f

def draw_text(pos, value, f, fill, anchor='la', spacing=0):
    d.multiline_text(pos, value, font=f, fill=fill, anchor=anchor, spacing=spacing)

# Camera interface inspired framing, kept as a light layer over the image.
for x in [135, 365, 595, 825]:
    d.line((x, 54, x, H-54), fill=GRID, width=1)
for y in [170, 420, 670, 920, 1170]:
    d.line((54, y, W-54, y), fill=GRID, width=1)

# Corner brackets.
def bracket(x, y, sx, sy):
    d.line((x, y, x + sx*58, y), fill=WHITE, width=4)
    d.line((x, y, x, y + sy*58), fill=WHITE, width=4)
bracket(54, 54, 1, 1)
bracket(W-54, 54, -1, 1)
bracket(54, H-54, 1, -1)
bracket(W-54, H-54, -1, -1)

# Top camera labels.
draw_text((88, 94), 'REC', ft(BODY_BOLD, 18), WHITE)
d.ellipse((132, 88, 148, 104), fill=RED)
draw_text((W//2, 94), 'HD   4K', ft(BODY_BOLD, 18), WHITE, anchor='ma')
draw_text((W-86, 94), '+2.0 EV', ft(BODY, 17), WHITE, anchor='ra')

# Brand mark.
draw_text((88, 136), 'BLAZED OUTFITTERS', ft(BODY_BOLD, 16), LIME)
draw_text((W-86, 136), '01 / 01', ft(BODY, 15), MUTED, anchor='ra')

# Main editorial headline.
draw_text((82, 715), 'HIGHNACHTS\nMARKT\nGIVEAWAY', ft(SYNE, 72, 'ExtraBold'), WHITE, spacing=-3)
d.rectangle((86, 1003, 258, 1008), fill=LIME)

# Supporting info, split into two quiet blocks.
draw_text((88, 1040), '1 TICKET FÜR DEN 5.\nODER 6. DEZEMBER\n+ BLAZED T-SHIRT', ft(BODY_BOLD, 19), MUTED, spacing=5)
draw_text((W-88, 1040), 'WINNER\nANNOUNCED\n29.11.', ft(BODY_BOLD, 22), WHITE, anchor='ra', spacing=3)

# Bottom CTA strip.
d.rectangle((0, H-92, W, H), fill=(8,10,9,220))
draw_text((88, H-46), 'ENTER VIA LINK IN BIO', ft(BODY_BOLD, 19), LIME, anchor='lm')
draw_text((W-88, H-46), 'ENDS 28.11.', ft(BODY_BOLD, 19), WHITE, anchor='rm')

canvas.convert('RGB').save(OUT, quality=96)
print(OUT)
