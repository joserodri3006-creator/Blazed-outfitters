from PIL import Image, ImageDraw, ImageFont, ImageOps
from pathlib import Path

ROOT = Path('/opt/data/projects/Blazed-outfitters')
OUT = ROOT / 'public/images/campaigns/highnachtsmarkt-giveaway-post.png'
shirt = Image.open(ROOT / 'public/images/campaigns/highnachtsmarkt-giveaway-shirt.jpg').convert('RGB')
flyer = Image.open(ROOT / 'public/images/campaigns/highnachtsmarkt-flyer.jpg').convert('RGB')
W, H = 1080, 1350
bg = Image.new('RGB', (W, H), '#0b0b0b')
d = ImageDraw.Draw(bg)

font_bold = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font_regular = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'

def f(path, size):
    return ImageFont.truetype(path, size)

def centered(text, y, font, fill):
    box = d.textbbox((0, 0), text, font=font)
    d.text(((W - (box[2]-box[0]))/2, y), text, font=font, fill=fill)

lime = '#c8f030'
cream = '#f5f0e8'
muted = '#b9b1a5'

centered('BLAZED OUTFITTERS', 54, f(font_bold, 30), lime)
centered('WEIHNACHTSGEWINNSPIEL', 97, f(font_regular, 20), cream)
centered('1 TICKET + T-SHIRT', 137, f(font_bold, 48), cream)
centered('5. ODER 6. DEZEMBER', 202, f(font_regular, 24), muted)

d.rectangle((72, 260, W-72, 264), fill=lime)

# Flyer strip, kept subtle so it supports the message rather than taking over.
flyer = ImageOps.fit(flyer, (936, 210), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))
flyer = ImageEnhance.Brightness(flyer).enhance(0.72) if False else flyer
bg.paste(flyer, (72, 285))
d.rectangle((72, 285, W-72, 495), outline='#3b3b36', width=2)

# Shirt image on a cream card.
card = Image.new('RGB', (760, 690), cream)
shirt_fit = ImageOps.contain(shirt, (700, 610), method=Image.Resampling.LANCZOS)
card.paste(shirt_fit, ((760-shirt_fit.width)//2, 18))
card_draw = ImageDraw.Draw(card)
card_draw.text((28, 646), 'BLAZED OUTFITTERS · CHRISTMAS EDITION 2026', font=f(font_regular, 16), fill='#5b514a')
bg.paste(card, ((W-card.width)//2, 535))

centered('Teilnehmen bis 28.11.', 1260, f(font_bold, 22), lime)
centered('Link in Bio', 1292, f(font_regular, 18), cream)

bg.save(OUT, quality=95)
print(OUT)
