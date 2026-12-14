"""Uso: python3 scripts/adicionar_fotos.py "Nome do álbum" foto1.jpg foto2.heic ...
Reduz as fotos, cria miniaturas e atualiza fotos.json."""
import json, re, sys, unicodedata, pathlib, time
from PIL import Image, ImageOps
try:
    from pillow_heif import register_heif_opener; register_heif_opener()
except ImportError:
    pass
root = pathlib.Path(__file__).resolve().parent.parent
album, files = sys.argv[1], sys.argv[2:]
slug = re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', album).encode('ascii', 'ignore').decode().lower()).strip('-') or 'album'
out = root / 'fotos' / slug; (out / 'mini').mkdir(parents=True, exist_ok=True)
data = json.loads((root / 'fotos.json').read_text())
new = []
n = len(list(out.glob(f'{slug}-*.jpg')))
for f in files:
    n += 1
    im = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
    name = f'{slug}-{n:03d}.jpg'
    big = im.copy(); big.thumbnail((2400, 2400)); big.save(out / name, quality=85, optimize=True)
    sm = im.copy(); sm.thumbnail((480, 480)); sm.save(out / 'mini' / name, quality=78, optimize=True)
    new.append({'src': f'fotos/{slug}/{name}', 'thumb': f'fotos/{slug}/mini/{name}', 'album': album, 'at': int(time.time())})
    print('ok', name)
data = new + data
(root / 'fotos.json').write_text(json.dumps(data, ensure_ascii=False, indent=1))
