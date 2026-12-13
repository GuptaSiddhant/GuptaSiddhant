#!/usr/bin/env python3
"""
Rebuilds the self-hosted web fonts in src/features/styles/fonts.

Sources (OFL): the `geist` npm package (Geist, Geist Mono variable fonts) and
`@fontsource-variable/source-serif-4`. Needs `pip install fonttools brotli`.

    python3 scripts/subset-fonts.py

Subset: Basic Latin, Latin-1, Latin Extended-A (Finnish names) and the
punctuation and arrows the UI uses. Axes are limited to what the design uses:
Geist and Geist Mono wght 400-700, Source Serif 4 roman wght 400 with opsz
20-60, italic static 400 at opsz 48 and ASCII only (the one hero phrase).
Result is about 78 KB for all four files (budget: 120 KB).
"""
import subprocess, sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
out = root / "src/features/styles/fonts"
tmp = Path("/tmp/gs-fonts")
tmp.mkdir(exist_ok=True)
serif = root / "node_modules/@fontsource-variable/source-serif-4/files"
geist = root / "node_modules/geist/dist/fonts"

LATIN = (
    "U+0020-007E,U+00A0-00FF,U+0100-017F,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,"
    "U+2013,U+2014,U+2018,U+2019,U+201A,U+201C,U+201D,U+201E,U+2022,U+2026,U+2030,"
    "U+2039,U+203A,U+20AC,U+2122,U+2190-2193,U+2197,U+2318,U+2303,U+00B7,U+2212"
)


def run(*args):
    subprocess.run([str(a) for a in args], check=True)


def build(source, axes, unicodes, features, name):
    ttf = tmp / (name + ".ttf")
    run(sys.executable, "-m", "fontTools.varLib.instancer", source, *axes, "-o", ttf)
    run(
        sys.executable, "-m", "fontTools.subset", ttf, f"--unicodes={unicodes}",
        "--flavor=woff2", f"--layout-features={features}", "--no-hinting",
        "--desubroutinize", f"--output-file={out / (name + '.woff2')}",
    )


build(geist / "geist-sans/Geist-Variable.woff2", ["wght=400:700"], LATIN,
      "kern,liga,calt,ccmp,locl,mark,mkmk,ss01,cv11,tnum,case,zero", "geist-latin-wght")
build(geist / "geist-mono/GeistMono-Variable.woff2", ["wght=400:700"], LATIN,
      "kern,liga,calt,ccmp,locl,mark,mkmk,ss01,cv11,tnum,case,zero", "geist-mono-latin-wght")
build(serif / "source-serif-4-latin-opsz-normal.woff2", ["wght=400", "opsz=20:60"], LATIN,
      "kern,liga,ccmp,locl", "source-serif-4-latin-roman")
build(serif / "source-serif-4-latin-opsz-italic.woff2", ["wght=400", "opsz=48"],
      "U+0020-007E,U+2019", "kern,liga", "source-serif-4-latin-italic")
