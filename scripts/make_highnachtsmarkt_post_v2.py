from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter
from pathlib import Path

ROOT = Path('/opt/data/projects/Blazed-outfitters')
OUT = ROOT / 'public/images/campaigns/highnachtsmarkt-giveaway-post.png'
shirt = Image.open(ROOT / 'public/images/campaigns/highnachtsmarkt-giveaway-shirt.jpg').convert('RGB')
flyer = Image.open(ROOT / 'public/images/campaigns/highnachtsmarkt-flyer.jpg').convert('RGB')
SYNE = '/opt/data/assets/blazed-fonts/Syne.ttf'
DEJAVU = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
DEJAVU_BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
W, H = 1080, 1350
INK, PAPER, LIME, RED = '#1C1914', '#EDE8DF', '#C8F030', '#8A3744'
img = Image.new('RGB', (W, H), INK)
d = ImageDraw.Draw(img)

def font(path, size, variation=None):
    f = ImageFont.truetype(path, size)
    if variation and hasattr(f, 'set_variation_by_name'):
        f.set_variation_by_name(variation)
    return f

def text(x, y, value, f, fill, anchor='la', spacing=4):
    d.multiline_text((x, y), value, font=f, fill=fill, anchor=anchor, spacing=spacing)

def rounded_box(box, radius, fill, outline=None, width=1):
    d.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)

# Fine frame and campaign label
margin = 48
d.rectangle((margin, margin, W-margin, H-margin), outline='#4C493F', width=2)
text(margin+28, margin+25, 'BLAZED OUTFITTERS', font(DEJAVU_BOLD, 18), LIME)
text(W-margin-28, margin+25, 'BLACK WEEK 2026', font(DEJAVU, 16), PAPER, anchor='ra')

# Hero type, with a compact editorial hierarchy
text(margin+28, 142, 'WIN', font(SYNE, 112, 'ExtraBold'), LIME)
text(margin+30, 268, 'HIGHNACHTS\nMARKT', font(SYNE, 76, 'ExtraBold'), PAPER, spacing=-2)
text(margin+34, 452, '1 TICKET + 1 SHIRT\n5 OR 6 DECEMBER.', font(DEJAVU_BOLD, 22), '#B8B0A4', spacing=8)

# Vertical red event accent
rounded_box((margin+30, 565, margin+246, 730), 12, RED)
text(margin+52, 600, 'ONE DAY\nOF YOUR\nCHOICE', font(SYNE, 29, 'Bold'), PAPER, spacing=2)
text(margin+52, 705, '5 OR 6.12.', font(DEJAVU_BOLD, 17), LIME)

# Product card with depth shadow
card = (365, 535, 1000, 1195)
shadow = Image.new('RGBA', (W,H), (0,0,0,0))
sd = ImageDraw.Draw(shadow)
sd.rounded_rectangle((card[0]+12,card[1]+14,card[2]+12,card[3]+14), radius=30, fill=(0,0,0,150))
shadow = shadow.filter(ImageFilter.GaussianBlur(18))
img = Image.alpha_composite(img.convert('RGBA'), shadow)
d = ImageDraw.Draw(img)
d.rounded_rectangle(card, radius=30, fill=PAPER, outline='#FFFFFF', width=3)

shirt_fit = ImageOps.contain(shirt, (570, 570), method=Image.Resampling.LANCZOS)
card_x = card[0] + (card[2]-card[0]-shirt_fit.width)//2
card_y = card[1] + 38
img.paste(shirt_fit, (card_x, card_y))
d = ImageDraw.Draw(img)
# restrained product label inside card
d.line((card[0]+36, card[3]-76, card[2]-36, card[3]-76), fill='#C9C0B4', width=2)
text(card[0]+38, card[3]-49, 'CHRISTMAS EDITION 2026', font(DEJAVU_BOLD, 15), '#5B514A')
text(card[2]-38, card[3]-49, 'BLAZED', font(DEJAVU_BOLD, 15), '#5B514A', anchor='ra')

# bottom CTA and small flyer strip
img = img.convert('RGB')
d = ImageDraw.Draw(img)
flyer_strip = ImageOps.fit(flyer, (290, 84), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5)).convert('RGB')
# mute flyer strip with dark overlay
flyer_strip = Image.blend(flyer_strip, Image.new('RGB', flyer_strip.size, INK), 0.45)
img.paste(flyer_strip, (margin+30, 1087))
rounded_box((365, 1230, 1000, 1292), 12, LIME)
text(682, 1261, 'ENTER VIA LINK IN BIO · ENDS 28.11.', font(DEJAVU_BOLD, 18), INK, anchor='mm')

img.save(OUT, quality=96)
print(OUT)
