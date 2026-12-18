"""Rebuild a small, generalized outline from Natural Earth 1:50m, with GDAL."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
    projected, simplified = [str(Path(tmp) / (name + ".geojson")) for name in ("canada", "lines")]
    subprocess.run(["ogr2ogr", "-where", "adm0_a3='CAN'", "-t_srs", "EPSG:3347", "-f", "GeoJSON", projected, sys.argv[1]], check=True)
    subprocess.run(["ogr2ogr", "-simplify", "7200", "-f", "GeoJSON", simplified, projected], check=True)
    features = json.loads(Path(simplified).read_text())["features"]
if len(features) != 13:
    raise ValueError("Expected all Canadian provinces and territories")


def project(x, y):
    return (round((x - 3500000) / 5800), round((5400000 - y) / 5800))


svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 840">',
       '<title>Canada · Generalized provincial outlines from Natural Earth</title>',
       '<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#38466d"/><stop offset="1" stop-color="#315b72"/></linearGradient></defs>',
       '<g fill="url(#g)" fill-rule="evenodd" stroke="#6d94aa" stroke-width="1.9" stroke-linejoin="round">']
for feature in features:
    geom = feature["geometry"]
    polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
    path = []
    for poly in polys:
        for ring in poly:
            pts = [project(*pt) for pt in ring]
            if max(x for x,y in pts)-min(x for x,y in pts) < 3:
                continue
            path.append("M" + " ".join(f"{x},{y}" for x, y in pts[:-1]) + "Z")
    svg.append('<path d="' + ''.join(path) + '"/>')
svg.append('</g></svg>')
(root / "web" / "canada.svg").write_text("\n".join(svg) + "\n")
