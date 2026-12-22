import sys, glob, os, numpy as np
from PIL import Image
a, b = sys.argv[1:3]
for f in sorted(glob.glob(a + "/*.png")):
    n = os.path.basename(f); x = np.asarray(Image.open(f).convert("RGB")).astype(int); y = np.asarray(Image.open(os.path.join(b, n)).convert("RGB")).astype(int)
    print(n, "tamanho" if x.shape != y.shape else f"media {np.abs(x-y).mean():.3f} pixels>16 {(np.abs(x-y).max(2)>16).mean()*100:.2f}%")
