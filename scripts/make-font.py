"""Make public/fonts/fraunces-soft.woff2: Fraunces at one light weight and its softest corners,
keeping its size-aware letter shapes, with only the letters this site needs.
Usage: npm i @fontsource-variable/fraunces, pip install fonttools brotli, then
python3 scripts/make-font.py path/to/fraunces-latin-full-normal.woff2 [weight]"""
import sys, io
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
o = subset.Options(); o.layout_features = ['kern', 'liga', 'lnum', 'tnum', 'pnum', 'ccmp', 'locl', 'mark', 'mkmk']
f = TTFont(sys.argv[1]); s = subset.Subsetter(o)
s.populate(unicodes=[*range(0x20, 0x7f), *range(0xa0, 0x100), 0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2026, 0x20ac]); s.subset(f)
b = io.BytesIO(); f.flavor = None; f.save(b); b.seek(0)
f = instancer.instantiateVariableFont(TTFont(b), {'SOFT': 100, 'WONK': 0, 'wght': float(sys.argv[2]) if len(sys.argv) > 2 else 370})
f.flavor = 'woff2'; f.save('public/fonts/fraunces-soft.woff2'); print([a.axisTag for a in f['fvar'].axes])
