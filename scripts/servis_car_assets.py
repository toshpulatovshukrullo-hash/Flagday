"""Upscale car cut-outs and build per-car contact shadows that follow each car's own wheel line.
Usage: python3 scripts/servis_car_assets.py <dir with raw car PNGs> public/servis/cars
"""
import sys, os
import cv2
import numpy as np

src, dst = sys.argv[1], sys.argv[2]
EXTRA = 0.18  # shadow image extends this fraction of the car height below the car
for fn in sorted(os.listdir(src)):
    if not fn.endswith('.png'):
        continue
    im = cv2.imread(os.path.join(src, fn), cv2.IMREAD_UNCHANGED).astype(np.float32)
    h, w = im.shape[:2]
    s = 2 if w < 700 else 1
    a = im[:, :, 3:] / 255.0
    rgb = im[:, :, :3] * a
    if s > 1:
        up = lambda x: cv2.resize(x, (w * s, h * s), interpolation=cv2.INTER_LANCZOS4)
        rgb = up(rgb); a = np.clip(up(a[:, :, 0]), 0, 1)[:, :, None]
        blur = cv2.GaussianBlur(rgb, (0, 0), 1.6); rgb = np.clip(rgb * 1.45 - blur * 0.45, 0, 255)
    H, W = a.shape[:2]
    out = np.where(a > 1e-3, rgb / np.maximum(a, 1e-3), 0)
    cv2.imwrite(os.path.join(dst, fn), np.dstack([np.clip(out, 0, 255), a * 255]).astype(np.uint8))

    # contact shadow: dark band along the lowest opaque pixel of every column, darkest where the tyres are lowest
    ext = int(H * EXTRA)
    sh = np.zeros((H + ext, W), np.float32)
    al = a[:, :, 0] > 0.5
    bottoms = np.array([np.nonzero(al[:, x])[0].max() if al[:, x].any() else -1 for x in range(W)])
    valid = bottoms >= 0
    lowest = bottoms[valid].max()
    for x in np.nonzero(valid)[0]:
        yb = bottoms[x]
        lift = lowest - yb                       # distance of this column's bottom above the lowest point
        k = np.exp(-lift / (H * 0.035))          # wheels (low) → strong, underbody (high) → weak
        sh[yb - 2: yb + 6, x] = np.maximum(sh[yb - 2: yb + 6, x], 0.95 * k)
        sh[yb: yb + int(H * 0.05), x] = np.maximum(sh[yb: yb + int(H * 0.05), x], 0.45)
    sh = cv2.GaussianBlur(sh, (0, 0), sigmaX=W * 0.012, sigmaY=H * 0.012)
    sh = np.clip(sh * 1.3, 0, 0.9)
    shadow = np.dstack([np.full_like(sh, 12), np.full_like(sh, 8), np.full_like(sh, 6), sh * 255])
    cv2.imwrite(os.path.join(dst, fn.replace('.png', '_shadow.png')), shadow.astype(np.uint8))
    print(fn, W, H, 'shadow', H + ext)
