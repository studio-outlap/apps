"""Compare deux dossiers de captures (scripts/screens.mjs) au pixel près. Usage : python3 scripts/compare-screens.py REF NEW"""
import os, sys
from PIL import Image, ImageChops

ref, new = sys.argv[1], sys.argv[2]
diff = []
for n in sorted(os.listdir(ref)):
    p = os.path.join(new, n)
    if not os.path.exists(p):
        diff.append(n + ' (absente)')
        continue
    box = ImageChops.difference(Image.open(os.path.join(ref, n)).convert('RGB'), Image.open(p).convert('RGB')).getbbox()
    if box:
        diff.append(f'{n} {box}')
print(f'{len(os.listdir(ref))} captures comparées ; différentes : {len(diff)}')
for d in diff:
    print('  ' + d)
