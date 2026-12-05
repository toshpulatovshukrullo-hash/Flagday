import sys, numpy as np, cv2, onnxruntime as ort
model, src, out = sys.argv[1], sys.argv[2], sys.argv[3]
im = cv2.cvtColor(cv2.imread(src), cv2.COLOR_BGR2RGB)
h, w = im.shape[:2]
if 'isnet' in model:
    S, mean, std = 1024, np.array([0.5]*3), np.array([1.0]*3)
else:
    S, mean, std = 320, np.array([0.485, 0.456, 0.406]), np.array([0.229, 0.224, 0.225])
x = cv2.resize(im, (S, S), interpolation=cv2.INTER_LANCZOS4).astype(np.float32) / 255.0
x = (x - mean) / std
x = x.transpose(2, 0, 1)[None].astype(np.float32)
sess = ort.InferenceSession(model, providers=['CPUExecutionProvider'])
y = sess.run(None, {sess.get_inputs()[0].name: x})[0][0, 0]
y = (y - y.min()) / (y.max() - y.min() + 1e-8)
m = cv2.resize(y, (w, h), interpolation=cv2.INTER_LINEAR)
cv2.imwrite(out, (m * 255).astype(np.uint8))
print('ok', w, h)
