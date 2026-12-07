"""Build one local bundle using the already validated GEO builders.

Run from any directory. Source archives are explicitly supplied by the user.
The resource option also calls the existing coal and petroleum source APIs.
No Git writes, artifact upload, or public deployment.
"""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--basins-dir", type=Path, help="directory containing the nine licensed HydroBASINS v1c ZIPs")
parser.add_argument("--natural-earth-dir", type=Path, help="directory containing land.zip, lakes.zip and ocean.zip (Natural Earth 1:10m)")
parser.add_argument("--mrds-zip", type=Path, help="local MRDS ZIP; also fetch coal and petroleum via existing source scripts")
parser.add_argument("--climate", type=Path, default=ROOT / "world/data/climate-v1.json", help="local climate reference JSON")
parser.add_argument("--output", type=Path, default=Path("local-geography-bundle.json"))
args = parser.parse_args()
output = args.output.resolve()
if output.exists():
    parser.error("output already exists; choose another path")
def existing(p):
    p = p.resolve(strict=True)
    if not p.is_file():
        parser.error("expected file: " + str(p))
    return p
climate = existing(args.climate)
basins = []
if args.basins_dir:
    basins = [existing(args.basins_dir / f"hybas_{r}_lev01-12_v1c.zip") for r in "af ar as au eu gr na sa si".split()]
natural = {}
if args.natural_earth_dir:
    natural = {k:existing(args.natural_earth_dir / (k + ".zip")) for k in ("land", "lakes", "ocean")}
mrds = existing(args.mrds_zip) if args.mrds_zip else None
with tempfile.TemporaryDirectory(prefix="civitas-geo-") as temp:
    work = Path(temp)
    data = work / "world/data"
    data.mkdir(parents=True)
    (work / "world/maps").mkdir()
    for name in ("earth","terrain","soil-vegetation","landcover","hydro-links","surface-fractions"):
        shutil.copyfile(ROOT / "world/data" / (name + "-v1.json"), data / (name + "-v1.json"))
    shutil.copyfile(climate, data / "climate-v1.json")
    def run(name, *argv, env=None):
        executable = "node" if name.endswith(".mjs") else sys.executable
        subprocess.run([executable, str(ROOT / "scripts" / name), *map(str,argv)], cwd=work, env=env, check=True)
    parts = ["climate=world/data/climate-v1.json"]
    if basins:
        run("build-basins.py", *basins, env={**os.environ, "BASIN_LEVEL":"6"})
        run("validate-basin-network.py")
        run("build-geography-regions.py")
        parts += ["basins=world/data/basins-v1.json", "regionCandidate=geography-regions-local.json"]
    if natural:
        run("build-land-connectivity.py")
        run("enrich-land-connectivity.py")
        run("build-water-connectivity.mjs")
        run("classify-water-connectivity.py", natural["ocean"], natural["lakes"], natural["land"])
        run("build-land-water-fractions.py", natural["land"], natural["lakes"], natural["ocean"])
        parts += ["physical=physical-connectivity-local.json","water=water-surface-connectivity-local.json"]
    if mrds:
        run("link-mrds.py", mrds)
        run("probe-coal.py")
        run("probe-energy.py")
        run("build-resource-integration.py")
        parts.append("resources=resource-integrated-local.json")
    run("build-local-geography-bundle.mjs", *parts)
    fd = os.open(output, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    try:
        with os.fdopen(fd, "wb") as dest, (work / "local-geography-bundle.json").open("rb") as source:
            shutil.copyfileobj(source,dest)
    except BaseException:
        output.unlink(missing_ok=True)
        raise
print("Local bundle ready:", output)
