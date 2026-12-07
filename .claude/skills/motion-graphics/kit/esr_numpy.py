# Real-ESRGAN realesr-animevideov3 (SRVGGNetCompact, x4) in pure numpy — loads the .pth without torch
import zipfile, pickle, numpy as np
from numpy.lib.stride_tricks import sliding_window_view
def load(path):
    z = zipfile.ZipFile(path); pre = z.namelist()[0].split('/')[0]
    class St:
        def __init__(s, key, dt): s.key, s.dt = key, dt
    DT = {'FloatStorage': np.float32, 'HalfStorage': np.float16}
    def rebuild(storage, offset, size, stride, *a):
        buf = np.frombuffer(z.read(f'{pre}/data/{storage.key}'), storage.dt)
        return np.lib.stride_tricks.as_strided(buf[offset:], size, [s * buf.itemsize for s in stride]).astype(np.float32).copy()
    class U(pickle.Unpickler):
        def find_class(s, mod, name):
            if name == '_rebuild_tensor_v2': return rebuild
            if name.endswith('Storage'): return name
            if name == 'OrderedDict': import collections; return collections.OrderedDict
            return super().find_class(mod, name)
        def persistent_load(s, pid):
            return St(pid[2], DT[pid[1] if isinstance(pid[1], str) else pid[1]])
    d = U(z.open(f'{pre}/data.pkl')).load()
    return d.get('params', d)
import os
P = load(os.environ.get('ESR_PTH', 'realesr-animevideov3.pth'))   # github.com/xinntao/Real-ESRGAN releases v0.2.5.0
KEYS = sorted({int(k.split('.')[1]) for k in P}, key=int)
def conv(x, w, b):            # x: H,W,C ; w: O,I,3,3
    xp = np.pad(x, ((1, 1), (1, 1), (0, 0)), mode='constant')
    win = sliding_window_view(xp, (3, 3), axis=(0, 1))   # H,W,C,3,3
    H, Wd = x.shape[:2]
    return np.tensordot(win, w, axes=([2, 3, 4], [1, 2, 3])) + b
def run(img):                 # img uint8 H,W,3 → float32 4H,4W,3 (0..255)
    x = img.astype(np.float32) / 255
    h = x
    for i in KEYS:
        k = f'body.{i}'
        if f'{k}.bias' in P and P[f'{k}.weight'].ndim == 4:
            h = conv(h, P[f'{k}.weight'], P[f'{k}.bias'])
        else:                  # PReLU
            a = P[f'{k}.weight']; h = np.where(h > 0, h, h * a)
    H, Wd = x.shape[:2]
    h = h.reshape(H, Wd, 3, 4, 4).transpose(0, 3, 1, 4, 2).reshape(H * 4, Wd * 4, 3)   # pixel_shuffle
    h = h + np.repeat(np.repeat(x, 4, 0), 4, 1)
    return np.clip(h * 255, 0, 255)
def run_tiled(img, t=160, pad=12):
    H, W = img.shape[:2]; out = np.zeros((H * 4, W * 4, 3), np.float32)
    for y in range(0, H, t):
        for x in range(0, W, t):
            y0, x0, y1, x1 = max(0, y - pad), max(0, x - pad), min(H, y + t + pad), min(W, x + t + pad)
            r = run(img[y0:y1, x0:x1])
            yy, xx = (y - y0) * 4, (x - x0) * 4
            hh, ww = min(t, H - y) * 4, min(t, W - x) * 4
            out[y * 4:y * 4 + hh, x * 4:x * 4 + ww] = r[yy:yy + hh, xx:xx + ww]
    return out
if __name__ == '__main__':
    print({k: v.shape for k, v in list(P.items())[:4]}, len(P), KEYS[-1])
