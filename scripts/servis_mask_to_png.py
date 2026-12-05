import sys, cv2, numpy as np
src, mask, out = sys.argv[1], sys.argv[2], sys.argv[3]
restrict = sys.argv[4] if len(sys.argv) > 4 else None
im = cv2.imread(src).astype(np.float32)
a = cv2.imread(mask, 0).astype(np.float32) / 255
if restrict:
    r = cv2.imread(restrict, 0)
    r = cv2.dilate((r > 60).astype(np.uint8), np.ones((25, 25), np.uint8)).astype(np.float32)
    a *= cv2.GaussianBlur(r, (0, 0), 6)
# keep largest blob, firm up the matte
hard = (a > 0.5).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(hard, 8)
j = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
keep = cv2.dilate((lab == j).astype(np.uint8), np.ones((7, 7), np.uint8)).astype(np.float32)
a = np.clip((a - 0.08) / 0.84, 0, 1) * keep
ys, xs = np.nonzero(a > 0.05)
y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
rgba = np.dstack([im, a * 255])[y0:y1, x0:x1]
cv2.imwrite(out, np.clip(rgba, 0, 255).astype(np.uint8))
print(out, rgba.shape)
