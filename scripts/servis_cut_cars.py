import cv2, numpy as np, sys
src, outdir = sys.argv[1], sys.argv[2]
im = cv2.imread(src); h, w = im.shape[:2]
mn = im.min(axis=2)
bright = (mn >= 247).astype(np.uint8)
mask = np.zeros((h+2, w+2), np.uint8); ff = bright.copy()
for x in range(w):
    for y in (0, h-1):
        if ff[y, x] == 1: cv2.floodFill(ff, mask, (x, y), 2, flags=4)
for y in range(h):
    for x in (0, w-1):
        if ff[y, x] == 1: cv2.floodFill(ff, mask, (x, y), 2, flags=4)
fg = (ff != 2).astype(np.uint8)
rows = fg.sum(1)
# split near expected gaps by min fg row count
cuts = [0]
for g in [240, 478, 690, 915, 1165, 1415]:
    lo, hi = g - 25, g + 25
    cuts.append(lo + int(np.argmin(rows[lo:hi])))
cuts.append(h)
print('cuts', cuts)
names = ['matiz', 'spark', 'cobalt', 'gentra', 'tracker', 'equinox', 'captiva']
# watershed: seed each car in the middle of its band, background from the flood fill; edges decide the overlaps
markers = np.zeros((h, w), np.int32)
markers[cv2.erode(1 - fg, np.ones((5, 5), np.uint8)) > 0] = 1
core = cv2.erode(fg, np.ones((9, 9), np.uint8))
for k in range(7):
    y0, y1 = cuts[k] + 45, cuts[k+1] - 50
    band = np.zeros_like(fg); band[y0:y1] = 1
    markers[(core > 0) & (band > 0)] = 2 + k
ws = cv2.watershed(im.copy(), markers.copy())
dbg = np.zeros((h, w, 3), np.uint8)
pal = [(255,80,80),(80,255,80),(80,80,255),(255,255,80),(255,80,255),(80,255,255),(200,200,200)]
for k in range(7): dbg[ws == 2 + k] = pal[k]
cv2.imwrite(outdir + '/ws.png', dbg)
cuts2 = []
lum = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(float)
sat = (im.max(2).astype(int) - im.min(2).astype(int))
for i, n in enumerate(names):
    whole = ((ws == 2 + i) | (ws == -1)).astype(np.uint8) & fg
    ys_, _ = np.nonzero(ws == 2 + i)
    y0, y1 = max(0, ys_.min() - 4), min(h, ys_.max() + 4)
    m = whole[y0:y1].copy()
    # keep the largest component only (drops neighbours' antenna/shadow fragments)
    k, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    j = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    m = (lab == j).astype(np.uint8)
    # fill holes
    inv2 = np.pad(1 - m, 1, constant_values=1).astype(np.uint8)
    fm = np.zeros((inv2.shape[0]+2, inv2.shape[1]+2), np.uint8)
    cv2.floodFill(inv2, fm, (0, 0), 2)
    inv2 = inv2[1:-1, 1:-1]
    m = np.where(inv2 == 1, 1, m).astype(np.uint8)
    m = cv2.erode(m, np.ones((3, 3), np.uint8), 1)
    a = cv2.GaussianBlur(m.astype(float), (0, 0), 0.8)
    rgb = im[y0:y1].astype(float).copy()
    L = lum[y0:y1]; S = sat[y0:y1]
    ys, xs = np.nonzero(m)
    top, bot, left, right = ys.min(), ys.max(), xs.min(), xs.max()
    # ground-shadow zone: lowest 9% of the car height; grey unsaturated pixels → dark translucent shadow
    zone = np.zeros_like(m, bool); zone[int(bot - (bot - top) * 0.09):, :] = True
    zone2 = np.zeros_like(m, bool); zone2[int(bot - (bot - top) * 0.15):, :] = True
    shadow = ((zone & (L > 95)) | (zone2 & (L >= 205))) & (S < 22) & (m > 0)
    sa = np.clip((250 - L) / 150, 0, 1) * 0.85
    rgb[shadow] = 0
    a = np.where(shadow, a * sa, a)
    rgba = np.dstack([rgb, a * 255]).clip(0, 255).astype(np.uint8)
    pad = 6
    crop = rgba[max(0, top-pad):bot+pad, max(0, left-pad):right+pad]
    # Captiva faces right: mirror so every car faces left (direction of travel)
    if n == 'captiva': crop = crop[:, ::-1]
    cv2.imwrite(f'{outdir}/{n}.png', crop)
    print(n, crop.shape)
