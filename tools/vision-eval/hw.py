"""Render handwriting-style answer sheets and turn them into phone-photo-like JPEGs."""
import random, re, math
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

F = '/tmp/x1/fonts/ttf/'
LATIN = ['caveat-latin', 'kalam-latin', 'patrick-hand-latin', 'indie-flower-latin']
ARABIC = ['aref-ruqaa-arabic', 'aref-ruqaa-arabic', 'marhey-arabic', 'reem-kufi-ink-arabic']
AR_DIG = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
AR_MAP = {'x': 'س', 'y': 'ص', 'sin': 'جا', 'cos': 'جتا', 'tan': 'ظا', ',': '،', 'pi': 'ط', 'A': 'أ', 'B': 'ب', 'C': 'ج'}

def is_ar(ch):
    return '؀' <= ch <= 'ۿ'

class Pen:
    def __init__(self, rng, size, latin, arabic, ink, mess):
        self.rng, self.size, self.mess, self.ink = rng, size, mess, ink
        self.fonts = {}
        self.latin, self.arabic = latin, arabic
    def font(self, ar, scale=1.0):
        name = self.arabic if ar else self.latin
        s = int(self.size * scale * (1.12 if ar else 1.0))
        k = (name, s)
        if k not in self.fonts:
            self.fonts[k] = ImageFont.truetype(F + name + '.ttf', s, layout_engine=ImageFont.Layout.RAQM)
        return self.fonts[k]

# ---------- math parsing ----------
def parse(s, i=0, stop=None):
    """Return (list of atoms, index). Atom: str | ('sup',l) | ('sub',l) | ('sqrt',l) | ('frac',a,b) | ('strike',l)"""
    out = []
    while i < len(s):
        c = s[i]
        if stop and c == stop:
            return out, i + 1
        if s.startswith('√{', i):
            l, i = parse(s, i + 2, '}'); out.append(('sqrt', l)); continue
        if s.startswith('^{', i):
            l, i = parse(s, i + 2, '}'); out.append(('sup', l)); continue
        if s.startswith('_{', i):
            l, i = parse(s, i + 2, '}'); out.append(('sub', l)); continue
        if s.startswith('\\f{', i):
            a, i = parse(s, i + 3, '}'); assert s[i] == '{'; b, i = parse(s, i + 1, '}'); out.append(('frac', a, b)); continue
        if s.startswith('[[', i):
            j = s.index(']]', i); l, _ = parse(s[i + 2:j]); out.append(('strike', l)); i = j + 2; continue
        if s.startswith('\\{', i) or s.startswith('\\}', i):
            out.append(s[i + 1]); i += 2; continue
        m = re.match(r'[0-9٠-٩]+(?:[.٫][0-9٠-٩]+)?|[A-Za-z]+|[؀-ۿ]+|.', s[i:])
        tok = m.group(0)
        if tok != ' ':
            out.append(tok)
        else:
            out.append(' ')
        i += len(tok)
    return out, i

def arabize(atoms):
    res = []
    for a in atoms:
        if isinstance(a, str):
            if re.fullmatch(r'[A-Za-z]+', a):
                if a in AR_MAP: res.append(AR_MAP[a])
                elif all(ch in 'xy' for ch in a): res.extend(AR_MAP[ch] for ch in a)
                else: res.append(a)
            else:
                res.append(AR_MAP.get(a, a.translate(AR_DIG).replace('.', '٫')))
        elif a[0] == 'frac': res.append(('frac', arabize(a[1]), arabize(a[2])))
        else: res.append((a[0], arabize(a[1])))
    return res

# ---------- layout: returns an RGBA image of the atom list ----------
def render(atoms, pen, scale, rtl):
    pieces = []  # (img, baseline_from_top)
    for a in atoms:
        pieces.append(render_atom(a, pen, scale, rtl))
    if not pieces:
        return blank(pen, scale)
    asc = max(b for _, b in pieces); desc = max(im.height - b for im, b in pieces)
    gap = lambda: int(pen.size * scale * pen.rng.uniform(0.02, 0.06 + 0.06 * pen.mess))
    gaps = [gap() for _ in pieces]
    W = sum(im.width for im, _ in pieces) + sum(gaps)
    pad = int(pen.size * scale * 0.2)
    out = Image.new('L', (W + 4, asc + desc + 4 + 2 * pad), 0)
    asc += pad
    order = pieces[::-1] if rtl else pieces
    x = 2
    for (im, b), g in zip(order, gaps):
        jit = int(pen.rng.gauss(0, pen.size * scale * 0.03 * (1 + 2 * pen.mess)))
        out.paste(255, (x, 2 + asc - b + jit), im) if False else out.paste(im, (x, max(0, 2 + asc - b + jit)), im)
        x += im.width + g
    return out.crop((0, 0, x + 2, out.height)), asc + 2

def blank(pen, scale):
    return Image.new('L', (int(pen.size * scale * 0.3), int(pen.size * scale)), 0), int(pen.size * scale * 0.75)

def text_img(t, pen, scale, rtl):
    if t == ' ':
        return Image.new('L', (int(pen.size * scale * 0.28), 4), 0), 2
    ar = any(is_ar(c) for c in t)
    f = pen.font(ar, scale * pen.rng.uniform(0.94, 1.06))
    if rtl and t in '(){}[]<>≤≥':
        t = {'(': ')', ')': '(', '{': '}', '}': '{', '[': ']', ']': '[', '<': '>', '>': '<', '≤': '≥', '≥': '≤'}[t]
    if t in '+-=<>×÷±≠≤≥→⇐⇒∴':
        f = pen.font(False, scale)
    if t == '-':
        t = '−' if False else '-'
    if t in ('⇒', '→'):
        return arrow(pen, scale, rtl, t == '⇒')
    kw = dict(direction='rtl', language='ar') if ar else {}
    asc, desc = f.getmetrics()
    big = Image.new('L', (int(f.size * (len(t) + 2) * 1.3), asc + desc + 20), 0)
    ImageDraw.Draw(big).text((10, 10), t, font=f, fill=255, **kw)
    bb = big.getbbox() or (0, 0, 4, 4)
    im = big.crop((max(0, bb[0] - 8), 0, bb[2] + 8, big.height))
    ang = pen.rng.gauss(0, 2.5 * (0.5 + pen.mess))
    im = im.rotate(ang, resample=Image.BICUBIC, expand=False)
    return im, asc + 10

def arrow(pen, scale, rtl, double):
    s = pen.size * scale
    W, H = int(s * 0.9), int(s * 1.0)
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    lw = max(2, int(s * 0.05)); mid = int(H * 0.55)
    ys = [mid - int(s * 0.07), mid + int(s * 0.07)] if double else [mid]
    tip = 4 if rtl else W - 4; tail = W - 4 if rtl else 4
    for y in ys:
        d.line([(tail, y), (tip, y)], fill=255, width=lw)
    dx = int(s * 0.2) * (1 if rtl else -1)
    d.line([(tip + dx, mid - int(s * 0.2)), (tip, mid), (tip + dx, mid + int(s * 0.2))], fill=255, width=lw, joint='curve')
    return im, mid + int(s * 0.3)

def render_atom(a, pen, scale, rtl):
    if isinstance(a, str):
        return text_img(a, pen, scale, rtl)
    kind = a[0]
    if kind in ('sup', 'sub'):
        im, b = render(a[1], pen, scale * 0.62, rtl)
        if kind == 'sup':
            return im, b + int(pen.size * scale * 0.42)
        return im, max(0, b - int(pen.size * scale * 0.25))
    if kind == 'sqrt':
        im, b = render(a[1], pen, scale, rtl)
        lw = max(2, int(pen.size * scale * 0.06))
        hook = int(pen.size * scale * 0.45)
        W, H = im.width + hook + 6, im.height + lw * 3 + 4
        out = Image.new('L', (W, H), 0)
        if rtl:
            out.paste(im, (2, lw * 3 + 2), im); hx = W - 2
            pts = [(hx, H * 0.62), (hx - hook * 0.3, H * 0.55), (hx - hook * 0.6, H - 2), (W - hook - 2, lw), (2, lw + pen.rng.uniform(-2, 2))]
        else:
            out.paste(im, (hook + 4, lw * 3 + 2), im)
            pts = [(2, H * 0.62), (hook * 0.3, H * 0.55), (hook * 0.6, H - 2), (hook + 2, lw), (W - 2, lw + pen.rng.uniform(-2, 2))]
        ImageDraw.Draw(out).line(pts, fill=255, width=lw, joint='curve')
        return out, b + lw * 3 + 2
    if kind == 'frac':
        na, _ = render(a[1], pen, scale * 0.85, rtl); da, _ = render(a[2], pen, scale * 0.85, rtl)
        lw = max(2, int(pen.size * scale * 0.05))
        W = max(na.width, da.width) + 16
        H = na.height + da.height + lw + 8
        out = Image.new('L', (W, H), 0)
        out.paste(na, ((W - na.width) // 2, 0), na)
        y = na.height + 3
        ImageDraw.Draw(out).line([(2, y + pen.rng.uniform(-2, 2)), (W - 2, y + pen.rng.uniform(-2, 2))], fill=255, width=lw)
        out.paste(da, ((W - da.width) // 2, y + lw + 3), da)
        return out, y + int(pen.size * scale * 0.3)
    if kind == 'strike':
        im, b = render(a[1], pen, scale, rtl)
        d = ImageDraw.Draw(im)
        lw = max(2, int(pen.size * scale * 0.05))
        d.line([(0, im.height * 0.65), (im.width, im.height * 0.35)], fill=255, width=lw)
        d.line([(0, im.height * 0.45), (im.width, im.height * 0.55)], fill=255, width=lw)
        return im, b
    raise ValueError(kind)

def render_line(line, pen, arabic_math):
    """Line markup: Arabic prose in «…», everything else is maths. The line is RTL overall."""
    segs = re.split(r'(«[^»]*»)', line)
    imgs = []
    for s in segs:
        if not s.strip():
            continue
        if s.startswith('«'):
            imgs.append(text_img(s[1:-1], pen, 1.0, True))
        else:
            atoms, _ = parse(s.strip())
            if arabic_math:
                atoms = arabize(atoms)
            imgs.append(render(atoms, pen, 1.0, arabic_math))
    # RTL: first segment rightmost
    asc = max(b for _, b in imgs); desc = max(im.height - b for im, b in imgs)
    sp = int(pen.size * 0.35)
    W = sum(im.width for im, _ in imgs) + sp * len(imgs)
    out = Image.new('L', (W, asc + desc), 0)
    x = W
    for im, b in imgs:
        x -= im.width
        out.paste(im, (x, asc - b), im)
        x -= sp
    return out, asc

def page(lines, seed, arabic_math=False, mess=0.5, header=None):
    rng = random.Random(seed)
    pen = Pen(rng, size=rng.randint(52, 64), latin=rng.choice(LATIN), arabic=rng.choice(ARABIC),
              ink=rng.choice([(20, 30, 90), (15, 15, 20), (25, 45, 120)]), mess=mess)
    W, lh = 1500, int(pen.size * 2.1)
    rows = ([header] if header else []) + lines
    rendered = [render_line(ln, pen, arabic_math) for ln in rows]
    heights = [max(lh, im.height + 30) for im, _ in rendered]
    H = 140 + sum(heights) + lh
    paper = np.full((H, W, 3), (247, 245, 238), np.uint8)
    for yy in range(110, H, lh):
        cv2.line(paper, (0, yy), (W, yy), (205, 210, 225), 2)
    cv2.line(paper, (W - 110, 0), (W - 110, H), (190, 170, 220), 2)
    ink = Image.new('L', (W, H), 0)
    y = 110
    for (im, base), h in zip(rendered, heights):
        if im.width > W - 200:
            im = im.resize((W - 200, int(im.height * (W - 200) / im.width)))
        x = W - 130 - im.width + int(rng.gauss(0, 12 * mess))
        im = im.rotate(rng.gauss(0, 0.8 * (0.5 + mess)), resample=Image.BICUBIC, expand=True)
        ink.paste(im, (max(10, x), y + h - 14 - im.height), im)
        y += h
    a = np.asarray(ink).astype(np.float32) / 255.0
    col = np.array(pen.ink, np.float32)
    out = paper.astype(np.float32) * (1 - a[..., None]) + col * a[..., None]
    return photo(out.clip(0, 255).astype(np.uint8), rng, mess), pen

def photo(img, rng, mess):
    H, W = img.shape[:2]
    pad = 80
    bg = np.full((H + 2 * pad, W + 2 * pad, 3), rng.choice([(90, 80, 70), (140, 120, 100), (60, 60, 65)]), np.uint8)
    bg[pad:pad + H, pad:pad + W] = img
    h2, w2 = bg.shape[:2]
    j = lambda: rng.uniform(-1, 1) * 40 * (0.4 + mess)
    src = np.float32([[0, 0], [w2, 0], [w2, h2], [0, h2]])
    dst = np.float32([[j(), j()], [w2 + j(), j()], [w2 + j(), h2 + j()], [j(), h2 + j()]])
    M = cv2.getPerspectiveTransform(src, dst)
    warped = cv2.warpPerspective(bg, M, (w2, h2), borderMode=cv2.BORDER_REPLICATE)
    # uneven light
    yy, xx = np.mgrid[0:h2, 0:w2].astype(np.float32)
    cx, cy = rng.uniform(0, w2), rng.uniform(0, h2)
    light = 1.0 - (0.10 + 0.25 * mess) * (np.hypot(xx - cx, yy - cy) / np.hypot(w2, h2))
    out = warped.astype(np.float32) * light[..., None]
    out += np.random.default_rng(rng.randint(0, 1 << 30)).normal(0, 4 + 6 * mess, out.shape)
    out = out.clip(0, 255).astype(np.uint8)
    k = 3 if mess > 0.6 else 1
    if k > 1:
        out = cv2.GaussianBlur(out, (k, k), 0)
    s = 1400 / max(out.shape[:2])
    out = cv2.resize(out, (int(out.shape[1] * s), int(out.shape[0] * s)), interpolation=cv2.INTER_AREA)
    return out

def save(img, path, q=78):
    cv2.imwrite(path, cv2.cvtColor(img, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, q])
