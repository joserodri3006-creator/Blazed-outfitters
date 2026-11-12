from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter
from pathlib import Path

ROOT = Path('/opt/data/projects/Blazed-outfitters')
OUT = ROOT / 'public/images/campaigns/highnachtsmarkt-giveaway-post.png'
shirt = Image.open(ROOT / 'public/images/campaigns/highnachtsmarkt-giveaway-shirt.jpg').convert('RGB')
W, H = 1080, 1350
SYNE = '/opt/data/assets/blazed-fonts/Syne.ttf'
BODY = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BODY_BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
INK, PAPER, LIME, RED = '#1C1914', '#EDE8DF', '#C8F030', '#8A3744'
canvas = Image.new('RGB', (W, H), PAPER)
d = ImageDraw.Draw(canvas)

def font(path, size, variation=None):
    f = ImageFont.truetype(path, size)
    if variation and hasattr(f, 'set_variation_by_name'):
        f.set_variation_by_name(variation)
    return f

def text(pos, value, f, fill, anchor='la', spacing=2):
    d.multiline_text(pos, value, font=f, fill=fill, anchor=anchor, spacing=spacing)

# Subtle frame and small brand label
d.rectangle((42, 42, W-42, H-42), outline='#C8BFB3', width=2)
text((82, 78), 'BLAZED OUTFITTERS', font(BODY_BOLD, 18), INK)
text((W-82, 78), 'BLACK WEEK 2026', font(BODY, 16), '#6B6358', anchor='ra')

# Ticket icon top right, intentionally simple and readable
ticket = (820, 120, 978, 238)
d.rounded_rectangle(ticket, radius=18, fill=RED)
# ticket edge cuts
for y in (145, 213):
    d.ellipse((ticket[0]-8, y-10, ticket[0]+12, y+10), fill=PAPER)
    d.ellipse((ticket[2]-12, y-10, ticket[2]+8, y+10), fill=PAPER)
d.line((899, 135, 899, 223), fill=(237,232,223,150), width=2)
text((858, 151), 'TICKET', font(BODY_BOLD, 16), PAPER)
text((858, 181), '5 / 6', font(SYNE, 27, 'Bold'), LIME)

# Headline in the open upper area
text((82, 166), 'GEWINNSPIEL', font(BODY_BOLD, 18), '#6B6358')
text((82, 268), 'HIGHNACHTS\nMARKT', font(SYNE, 64, 'ExtraBold'), INK, spacing=-2)
d.rectangle((84, 388, 282, 393), fill=LIME)
text((84, 416), '1 TICKET + 1 SHIRT\n5 OR 6 DECEMBER', font(BODY_BOLD, 21), '#6B6358', spacing=7)

# Product card: smaller shirt, generous white space, subtle shadow.
card = (178, 555, 902, 1175)
shadow = Image.new('RGBA', (W,H), (0,0,0,0))
sd = ImageDraw.Draw(shadow)
sd.rounded_rectangle((card[0]+10, card[1]+12, card[2]+10, card[3]+12), radius=28, fill=(28,25,20,45))
shadow = shadow.filter(ImageFilter.GaussianBlur(14))
canvas = Image.alpha_composite(canvas.convert('RGBA'), shadow)
d = ImageDraw.Draw(canvas)
d.rounded_rectangle(card, radius=28, fill='#F8F6F1', outline='#D5CCC0', width=2)
shirt_fit = ImageOps.contain(shirt, (510, 510), method=Image.Resampling.LANCZOS)
canvas.paste(shirt_fit, ((W-shirt_fit.width)//2, card[1]+28))
d = ImageDraw.Draw(canvas)
d.line((card[0]+38, card[3]-72, card[2]-38, card[3]-72), fill='#D5CCC0', width=2)
text((card[0]+40, card[3]-43), 'CHRISTMAS EDITION 2026', font(BODY_BOLD, 14), '#6B6358')
text((card[2]-40, card[3]-43), 'GIVEAWAY', font(BODY_BOLD, 14), '#6B6358', anchor='ra')

# Bottom campaign line
d = ImageDraw.Draw(canvas)
text((82, 1250), 'ENTER VIA LINK IN BIO', font(BODY_BOLD, 18), INK)
text((W-82, 1250), 'ENDS 28.11.', font(BODY_BOLD, 18), '#6B6358', anchor='ra')
canvas.convert('RGB').save(OUT, quality=96)
print(OUT)
