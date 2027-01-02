# Une capturas en una hoja de contacto: python3 hoja.py salida.png cap1.png cap2.png ... (en columnas, recortadas a 2200 px de alto)
import sys
from PIL import Image
out, fs = sys.argv[1], sys.argv[2:]
ims = [Image.open(f).convert('RGB') for f in fs]
ims = [im.crop((0, 0, im.width, min(im.height, 2200))) for im in ims]
H = max(im.height for im in ims); W = sum(im.width for im in ims) + 10 * (len(ims) - 1)
hoja = Image.new('RGB', (W, H), (120, 120, 120)); x = 0
for im in ims: hoja.paste(im, (x, 0)); x += im.width + 10
if hoja.width > 2000: hoja = hoja.resize((2000, int(hoja.height * 2000 / hoja.width)))
hoja.save(out)
