"""Cuts one flat picture or clip into the screens of the projection room.

Metres, Y up, the audience looks toward -Z. Every screen is a flat rectangle, so what a viewer
standing at EYE has to see on it is one perspective transform of the flat picture.
Needs python with numpy and opencv-python, and ffmpeg.

    python dah.py cut clip.mp4            one mp4 per screen in out/screens/clip/
    python dah.py cut picture.png         one png per screen
    python dah.py fit picture.png folder  find the eye from slices that already exist
Options for cut: --eye x,y,z  --fov 77  --horizon 0.0  --shift 0.0  --screens FRONT,FRONT_LEFT
"""
import json
import os
import subprocess
import sys

import cv2
import numpy as np

PI = np.pi
EYE, FOV, HORIZON, SHIFT = "0,1.6,3.12", "77", "0", "0"
# name: pixels, size in metres, centre, rotation (three.js XYZ order)
SCREENS = {
    "FRONT": ((2904, 1920), (7.26, 4.8), (0, 2.65, -5.5), (0, 0, 0)),
    "FRONT_LEFT": ((2040, 1920), (5.1, 4.8), (-3.68, 2.65, -2.95), (0, PI / 2, 0)),
    "FRONT_RIGHT": ((2152, 1920), (5.38, 4.8), (3.68, 2.65, -2.81), (0, -PI / 2, 0)),
    "BACK_CENTER": ((2904, 1064), (7.26, 2.66), (0, 3.061, 4.079), (-PI / 18, PI - np.arctan(.12 / 7.26), 0)),
    "BACK_LEFT": ((1840, 1016), (4.6, 2.54), (-3.68, 2.65, 1.9), (0, PI / 2, 0)),
    "BACK_RIGHT": ((1776, 1016), (4.44, 2.54), (3.68, 2.65, 2.1), (0, -PI / 2, 0)),
    "CANON_LEFT_BOTTOM": ((2752, 976), (4.6, 1.63), (-5.02, .565, 1.895), (0, PI / 2, 0)),
    "CR1": ((1096, 1040), (1.72, 1.63), (4.86, .565, .75), (0, -PI / 2, 0)),
    "CR2": ((1064, 1040), (1.67, 1.63), (4.27, .565, 2.2), (0, -PI * .75, 0)),
    "FLOOR": ((1920, 1920), (6.655, 6.655), (0, -1.1425, .39), (-PI / 2, 0, 0)),
}
WALLS = ["FRONT", "FRONT_LEFT", "FRONT_RIGHT", "BACK_LEFT", "BACK_RIGHT", "CANON_LEFT_BOTTOM", "CR1", "CR2"]


def rot(r):
    (a, b, c), I = r, np.eye(3)
    X, Y, Z = I.copy(), I.copy(), I.copy()
    X[1:, 1:] = [[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]]
    Y[0, 0], Y[0, 2], Y[2, 0], Y[2, 2] = np.cos(b), np.sin(b), -np.sin(b), np.cos(b)
    Z[:2, :2] = [[np.cos(c), -np.sin(c)], [np.sin(c), np.cos(c)]]
    return X @ Y @ Z


def pixel_to_world(name):
    """3x3 matrix: homogeneous screen pixel -> point in the room."""
    (pw, ph), (w, h), pos, r = SCREENS[name]
    R = rot(r)
    ex, ey = R[:, 0] * w / pw, -R[:, 1] * h / ph
    o = np.array(pos, float) - R[:, 0] * w / 2 + R[:, 1] * h / 2
    return np.column_stack([ex, ey, o])


def view(size, eye, fov, horizon=0.0, shift=0.0, stretch=1.0):
    """3x3 from (point - eye) to flat-picture pixel. fov: across the picture, degrees.
    horizon, shift: where the eye looks in the picture, in shares of its height and width from the middle."""
    W, H = size
    f = W / 2 / np.tan(np.radians(fov) / 2)
    return np.array([[f, 0, -(W * (.5 + shift))], [0, -f * stretch, -(H * (.5 + horizon))], [0, 0, -1.0]])


def homography(name, size, eye, fov, horizon=0.0, shift=0.0, stretch=1.0):
    """Screen pixel -> flat-picture pixel."""
    M = pixel_to_world(name)
    M[:, 2] -= np.array(eye, float)
    return view(size, eye, fov, horizon, shift, stretch) @ M


def cut(img, name, scale=1.0, **v):
    (pw, ph) = SCREENS[name][0]
    H = homography(name, (img.shape[1], img.shape[0]), **v)
    out = (int(round(pw * scale)) // 2 * 2, int(round(ph * scale)) // 2 * 2)
    H = H @ np.diag([pw / out[0], ph / out[1], 1.0])
    # pixels behind the eye must stay black
    yy, xx = np.mgrid[0:out[1], 0:out[0]].astype(np.float32)
    q = H @ np.stack([xx.ravel() + .5, yy.ravel() + .5, np.ones(xx.size)])
    ok = q[2] > 1e-6
    z = np.where(ok, q[2], 1)
    mx = np.where(ok, q[0] / z - .5, -9).reshape(yy.shape).astype(np.float32)
    my = np.where(ok, q[1] / z - .5, -9).reshape(yy.shape).astype(np.float32)
    return mx, my


def slices(img, names, maps):
    return {n: cv2.remap(img, *maps[n], cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT) for n in names}


# ---------- finding the eye from slices that already exist ----------

def fit(src_path, folder):
    src = cv2.imdecode(np.fromfile(src_path, np.uint8), 1)
    k = 2400 / src.shape[1]
    s = cv2.resize(src, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    size = (s.shape[1], s.shape[0])
    sift = cv2.SIFT_create(8000)
    ks, ds = sift.detectAndCompute(cv2.cvtColor(s, cv2.COLOR_BGR2GRAY), None)
    found = {}
    for n in SCREENS:
        p = os.path.join(folder, n, n + ".png")
        if not os.path.exists(p):
            continue
        im = cv2.imdecode(np.fromfile(p, np.uint8), 1)
        (pw, ph) = SCREENS[n][0]
        a = 1200 / im.shape[1]
        t = cv2.resize(im, None, fx=a, fy=a, interpolation=cv2.INTER_AREA)
        kt, dt = sift.detectAndCompute(cv2.cvtColor(t, cv2.COLOR_BGR2GRAY), None)
        best = None
        for mirror in (False, True):
            if mirror:
                kt, dt = sift.detectAndCompute(cv2.cvtColor(t[:, ::-1].copy(), cv2.COLOR_BGR2GRAY), None)
            g = [x for x, y in cv2.BFMatcher().knnMatch(dt, ds, k=2) if x.distance < .75 * y.distance]
            if len(g) < 12:
                continue
            u = np.float32([kt[x.queryIdx].pt for x in g])
            v = np.float32([ks[x.trainIdx].pt for x in g])
            H, inl = cv2.findHomography(u, v, cv2.USAC_MAGSAC, 2.5)
            c = 0 if inl is None else int(inl.sum())
            if best is None or c > best[0]:
                m = inl.ravel() > 0
                best = (c, mirror, u[m], v[m], im.shape)
        if best is None or best[0] < 12:
            print("%-18s no match (%s)" % (n, "none" if best is None else best[0]))
            continue
        c, mirror, u, v, shp = best
        uu = u / a * [pw / shp[1], ph / shp[0]]                    # to the venue's pixels
        found[n] = (uu, v)
        print("%-18s %5d matches, slice %dx%d%s" % (n, c, shp[1], shp[0], ", MIRRORED" if mirror else ""))
    names = list(found)

    def res(p, use=names, each=False):
        ex, ey, ez, fov, hor, sh, st = p
        out = []
        for n in use:
            u, v = found[n]
            q = homography(n, size, (ex, ey, ez), fov, hor, sh, st) @ np.column_stack([u, np.ones(len(u))]).T
            d = (q[:2] / q[2]).T - v
            if each:
                out.append((n, float(np.median(np.hypot(*d.T)))))
            else:
                w = np.sqrt(1 / len(u))
                r = np.hypot(*d.T)[:, None]
                out.append((d * w * np.sqrt(np.minimum(1, 20 / np.maximum(r, 1e-6)))).ravel())
        return out if each else np.concatenate(out)

    best = None
    for y0 in (.5, 1.6, 2.6):
        for z0 in (1, 3, 6):
            p, lam = np.array([0, y0, z0, 80, 0, 0, 1], float), 1e-2
            r = res(p)
            for _ in range(200):
                J = np.column_stack([(res(p + dp) - r) / dp.sum() for dp in np.diag([1e-4, 1e-4, 1e-4, 1e-3, 1e-5, 1e-5, 1e-4])])
                A = J.T @ J
                step = np.linalg.solve(A + lam * np.diag(np.diag(A) + 1e-12), -J.T @ r)
                q = p + step
                rq = res(q) if 5 < q[3] < 170 else None
                if rq is not None and rq @ rq < r @ r:
                    p, r, lam = q, rq, lam / 3
                else:
                    lam *= 4
                    if lam > 1e9:
                        break
            if best is None or r @ r < best[0]:
                best = (r @ r, p)
    p = best[1]
    print("eye %.3f, %.3f, %.3f  fov %.2f  horizon %.4f  shift %.4f  stretch %.4f  picture %dx%d" % (*p, src.shape[1], src.shape[0]))
    print("median error, px of a 2400-px picture:", res(p, each=True))
    return p


def _arg(name, default):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def _decode(path):
    p = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height,r_frame_rate", "-of", "json", path], capture_output=True, check=True)
    s = json.loads(p.stdout)["streams"][0]
    w, h = s["width"], s["height"]
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf",
                           "scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int",
                           "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
    return w, h, s["r_frame_rate"], ff


def _encoder(path, w, h, rate):
    return subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "%dx%d" % (w, h), "-r", rate,
         "-i", "-", "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-vf",
         "scale=in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p",
         "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
         "-movflags", "+faststart", path], stdin=subprocess.PIPE)


def cut_file(path, names, scale, **v):
    base = os.path.splitext(os.path.basename(path))[0]
    folder = os.path.join(os.path.dirname(os.path.abspath(path)), "screens", base)
    os.makedirs(folder, exist_ok=True)
    if path.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
        img = cv2.imdecode(np.fromfile(path, np.uint8), 1)
        for n in names:
            out = cv2.remap(img, *cut(img, n, scale, **v), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
            cv2.imwrite(os.path.join(folder, n + ".png"), out)
            print("wrote", os.path.join(folder, n + ".png"), "%dx%d" % (out.shape[1], out.shape[0]))
        return
    w, h, rate, dec = _decode(path)
    maps = {n: cut(np.zeros((h, w, 3), np.uint8), n, scale, **v) for n in names}
    enc = {n: _encoder(os.path.join(folder, n + ".mp4"), m[0].shape[1], m[0].shape[0], rate) for n, m in maps.items()}
    k = 0
    while True:
        buf = dec.stdout.read(w * h * 3)
        if len(buf) < w * h * 3:
            break
        img = np.frombuffer(buf, np.uint8).reshape(h, w, 3)
        for n in names:
            enc[n].stdin.write(cv2.remap(img, *maps[n], cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT).tobytes())
        k += 1
    for n, e in enc.items():
        e.stdin.close()
        e.wait()
        print("wrote", os.path.join(folder, n + ".mp4"), "%dx%d, %d frames" % (maps[n][0].shape[1], maps[n][0].shape[0], k))


def main():
    if sys.argv[1] == "fit":
        fit(sys.argv[2], sys.argv[3])
        return
    cut_file(sys.argv[2], _arg("--screens", ",".join(WALLS)).split(","), float(_arg("--scale", "1")),
             eye=tuple(float(x) for x in _arg("--eye", EYE).split(",")), fov=float(_arg("--fov", FOV)),
             horizon=float(_arg("--horizon", HORIZON)), shift=float(_arg("--shift", SHIFT)))


if __name__ == "__main__":
    main()
