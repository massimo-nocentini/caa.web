#!/usr/bin/env python3
"""
Deterministic flat handwritten felt-tip marker renderer for Quaderno CAA symbols.
Reads 512x512 transparent RGBA PNGs exported by tools/export-svg-rgba.mjs and
writes 256x256 transparent WebP assets to assets/symbols/<key>.webp.
"""
import collections
import hashlib
import json
import multiprocessing
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

# Symbols whose original SVG uses an un-outlined white knockout mask under water/banks
STRIP_EXTERIOR_WHITE_MASKS = {"anatra", "balena", "ippopotamo", "ponte"}


def strip_exterior_white(im: Image.Image) -> Image.Image:
    """Erase pure-white knockout rectangles connected to the transparent exterior."""
    rgba = im.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    vis = [[False] * w for _ in range(h)]
    q = collections.deque()

    # Seed from transparent pixels adjacent to opaque white
    for y in range(h):
        for x in range(w):
            if px[x, y][3] < 20:
                vis[y][x] = True
                q.append((x, y))

    while q:
        x, y = q.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and not vis[ny][nx]:
                r, g, b, a = px[nx, ny]
                if a < 20 or (r >= 245 and g >= 245 and b >= 245):
                    vis[ny][nx] = True
                    px[nx, ny] = (0, 0, 0, 0)
                    q.append((nx, ny))
    return rgba


def smooth_noise_2d(h: int, w: int, grid: int, rng: np.random.Generator) -> np.ndarray:
    g = rng.uniform(-1.0, 1.0, size=(grid, grid)).astype(np.float32)
    im = Image.fromarray(((g + 1.0) * 127.5).astype(np.uint8), mode="L")
    up = im.resize((w, h), Image.BICUBIC)
    return (np.asarray(up, dtype=np.float32) / 127.5) - 1.0


def bilinear_sample(arr: np.ndarray, y_coords: np.ndarray, x_coords: np.ndarray) -> np.ndarray:
    h, w, _ = arr.shape
    x = np.clip(x_coords, 0.0, w - 1.001)
    y = np.clip(y_coords, 0.0, h - 1.001)
    x0 = np.floor(x).astype(np.int32)
    y0 = np.floor(y).astype(np.int32)
    x1 = np.minimum(x0 + 1, w - 1)
    y1 = np.minimum(y0 + 1, h - 1)
    dx = (x - x0)[..., None]
    dy = (y - y0)[..., None]
    return (
        arr[y0, x0] * (1.0 - dx) * (1.0 - dy)
        + arr[y0, x1] * dx * (1.0 - dy)
        + arr[y1, x0] * (1.0 - dx) * dy
        + arr[y1, x1] * dx * dy
    )


def render_one(task: tuple) -> dict:
    item, out_dir = task
    key = item["key"]
    src_path = item["rgbaPath"]
    dst_path = os.path.join(out_dir, f"{key}.webp")
    is_color_word = bool(item.get("colorWord"))

    seed = int(hashlib.sha256(key.encode("utf-8")).hexdigest()[:8], 16)
    rng = np.random.default_rng(seed)

    im = Image.open(src_path).convert("RGBA")
    if key in STRIP_EXTERIOR_WHITE_MASKS:
        im = strip_exterior_white(im)
    w, h = im.size  # 512x512
    arr = np.asarray(im, dtype=np.float32)

    # Multi-scale organic hand-drawn displacement (confident human felt-tip feel)
    dx = (
        smooth_noise_2d(h, w, 5, rng) * 3.4
        + smooth_noise_2d(h, w, 12, rng) * 1.45
        + smooth_noise_2d(h, w, 46, rng) * 0.45
    )
    dy = (
        smooth_noise_2d(h, w, 5, rng) * 3.4
        + smooth_noise_2d(h, w, 12, rng) * 1.45
        + smooth_noise_2d(h, w, 46, rng) * 0.45
    )

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cx, cy = w * 0.5, h * 0.5
    ang = rng.uniform(-0.015, 0.015)
    ca, sa = np.cos(ang), np.sin(ang)
    rx = (xx - cx) * ca - (yy - cy) * sa + cx + dx
    ry = (xx - cx) * sa + (yy - cy) * ca + cy + dy

    # Premultiplied alpha warp so transparent edges never pick up halo artifacts
    a = arr[..., 3:4] / 255.0
    premul = np.concatenate([arr[..., :3] * a, arr[..., 3:4]], axis=-1)
    warped = bilinear_sample(premul, ry, rx)
    wa = np.clip(warped[..., 3:4], 0.0, 255.0)
    safe_a = np.maximum(wa / 255.0, 1e-4)
    wrgb = np.where(wa > 1.0, np.clip(warped[..., :3] / safe_a, 0.0, 255.0), 0.0)

    # Directional felt-tip marker ink passes + subtle paper-tooth grain
    theta = rng.uniform(0.35, 0.72)
    streak_im = Image.fromarray(rng.uniform(0, 255, (16, 112)).astype(np.uint8), mode="L").resize(
        (w, h), Image.BICUBIC
    )
    streak_im = streak_im.rotate(np.degrees(theta), resample=Image.BICUBIC, expand=False)
    streak = np.asarray(streak_im, dtype=np.float32) / 255.0
    grain = (smooth_noise_2d(h, w, 92, rng) + 1.0) * 0.5

    lum = 0.299 * wrgb[..., 0] + 0.587 * wrgb[..., 1] + 0.114 * wrgb[..., 2]
    chroma = wrgb.max(axis=-1) - wrgb.min(axis=-1)

    # Black marker strokes & black solid fills (lum < 95 keeps medium gray #9e9e9e untouched!)
    is_dark_ink = (wa[..., 0] > 20) & (lum < 95) & (chroma < 35)
    dark_mask_im = Image.fromarray((is_dark_ink.astype(np.uint8) * 255), mode="L")
    eroded = np.asarray(dark_mask_im.filter(ImageFilter.MinFilter(13)), dtype=np.float32) / 255.0
    ink_val = 12.0 + streak * (10.0 + 22.0 * eroded) + grain * 7.0
    for ch in range(3):
        wrgb[..., ch] = np.where(is_dark_ink, np.clip(wrgb[..., ch] * 0.25 + ink_val, 8, 52), wrgb[..., ch])

    # Flat felt-tip marker fill streaks on colour words (chromatic fills + grigio mid-gray)
    if is_color_word:
        is_color_fill = (wa[..., 0] > 20) & ((chroma >= 35) | ((lum >= 110) & (lum <= 210)))
        mod = 0.94 + 0.10 * streak + 0.03 * (grain - 0.5)
        for ch in range(3):
            wrgb[..., ch] = np.where(is_color_fill, np.clip(wrgb[..., ch] * mod, 0, 255), wrgb[..., ch])

    out_rgba = np.concatenate([wrgb, wa], axis=-1).astype(np.uint8)
    out_im = Image.fromarray(out_rgba, mode="RGBA").resize((256, 256), Image.LANCZOS)

    # QA edge-clip check on the 256x256 output
    alpha_arr = np.asarray(out_im.split()[3])
    edge_clip = bool(
        alpha_arr[0, :].max() > 40
        or alpha_arr[-1, :].max() > 40
        or alpha_arr[:, 0].max() > 40
        or alpha_arr[:, -1].max() > 40
    )
    opaque = int((alpha_arr > 128).sum())

    out_im.save(dst_path, "WEBP", quality=90, method=6)
    kb = os.path.getsize(dst_path) / 1024.0
    return {
        "key": key,
        "category": item["category"],
        "kb": round(kb, 1),
        "opaque": opaque,
        "edge_clip": edge_clip,
    }


def main():
    rgba_dir = sys.argv[1]
    out_dir = sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(rgba_dir, "_catalog.json")) as f:
        catalog = json.load(f)

    workers = max(1, min(8, os.cpu_count() or 4))
    with multiprocessing.Pool(workers) as pool:
        results = pool.map(render_one, [(item, out_dir) for item in catalog])

    total_kb = sum(r["kb"] for r in results)
    clipped = [r["key"] for r in results if r["edge_clip"]]
    empty = [r["key"] for r in results if r["opaque"] < 40]
    print(f"Rendered {len(results)} WebPs to {out_dir}")
    print(f"Total size: {total_kb/1024:.2f} MB (avg {total_kb/len(results):.1f} KB/symbol)")
    print(f"Edge clips ({len(clipped)}): {clipped[:20]}")
    print(f"Near-empty ({len(empty)}): {empty[:20]}")


if __name__ == "__main__":
    main()
