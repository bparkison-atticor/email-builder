"""Refresh EmailBuilder-Mac/ from the app sources and zip it for a Mac.

Usage (from anywhere):  python scripts/package-mac.py

1. Mirrors index.html, css/, js/ and the three favicons into EmailBuilder-Mac/
   (files under css/ and js/ that no longer exist in the source are removed).
2. Writes dist/EmailBuilder-Mac.zip with the launcher marked executable
   (mode 0755), so the Mac user does not need the chmod step.

Stdlib only; runs on Windows or macOS.
"""

import filecmp
import shutil
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUNDLE = ROOT / "EmailBuilder-Mac"
DIST = ROOT / "dist"
ZIP_PATH = DIST / "EmailBuilder-Mac.zip"

APP_FILES = ["index.html", "favicon.svg", "favicon-32.png", "favicon-180.png"]
APP_DIRS = ["css", "js"]
LAUNCHER = "Email Builder.command"


def sync_file(src: Path, dst: Path, changed: list) -> None:
    if dst.exists() and filecmp.cmp(src, dst, shallow=False):
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)
    changed.append(dst.relative_to(BUNDLE).as_posix())


def sync_bundle() -> list:
    changed = []
    for name in APP_FILES:
        sync_file(ROOT / name, BUNDLE / name, changed)
    for d in APP_DIRS:
        src_dir, dst_dir = ROOT / d, BUNDLE / d
        wanted = {p.relative_to(src_dir) for p in src_dir.rglob("*") if p.is_file()}
        for rel in sorted(wanted):
            sync_file(src_dir / rel, dst_dir / rel, changed)
        for p in sorted(dst_dir.rglob("*"), reverse=True):
            rel = p.relative_to(dst_dir)
            if p.is_file() and rel not in wanted:
                p.unlink()
                changed.append(f"(removed) {p.relative_to(BUNDLE).as_posix()}")
            elif p.is_dir() and not any(p.iterdir()):
                p.rmdir()
    return changed


def check_launcher() -> None:
    data = (BUNDLE / LAUNCHER).read_bytes()
    if b"\r\n" in data:
        sys.exit(f"ERROR: {LAUNCHER} has CRLF line endings; macOS will refuse to run it.")


def write_zip() -> int:
    DIST.mkdir(exist_ok=True)
    count = 0
    with zipfile.ZipFile(ZIP_PATH, "w", zipfile.ZIP_DEFLATED) as zf:
        for p in sorted(BUNDLE.rglob("*")):
            if not p.is_file() or p.name in (".DS_Store", "Thumbs.db", "desktop.ini"):
                continue
            arcname = "EmailBuilder-Mac/" + p.relative_to(BUNDLE).as_posix()
            info = zipfile.ZipInfo.from_file(p, arcname)
            mode = 0o755 if p.name == LAUNCHER else 0o644
            info.external_attr = (0o100000 | mode) << 16
            info.create_system = 3  # Unix, so macOS honors the mode bits
            info.compress_type = zipfile.ZIP_DEFLATED
            zf.writestr(info, p.read_bytes())
            count += 1
    return count


def main() -> None:
    changed = sync_bundle()
    check_launcher()
    count = write_zip()
    if changed:
        print(f"Refreshed {len(changed)} bundle file(s):")
        for c in changed:
            print(f"  {c}")
    else:
        print("Bundle already matched the app sources.")
    print(f"Wrote {ZIP_PATH.relative_to(ROOT).as_posix()} ({count} files)")


if __name__ == "__main__":
    main()
