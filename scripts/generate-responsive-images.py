from __future__ import annotations

import json
from pathlib import Path
from PIL import Image

REPO_ROOT = Path(__file__).resolve().parent.parent
IMAGES_DIR = REPO_ROOT / "public" / "assets" / "images"
RESPONSIVE_DIR = IMAGES_DIR / "responsive"
TARGET_WIDTHS = (320, 480, 640, 960)
WEBP_QUALITY = 84
WEBP_METHOD = 6


def main() -> None:
    RESPONSIVE_DIR.mkdir(parents=True, exist_ok=True)
    masters = sorted(IMAGES_DIR.glob("img-[0-9][0-9].webp"))
    inventory = []

    for master_path in masters:
        stem = master_path.stem
        orig_bytes = master_path.stat().st_size
        with Image.open(master_path) as img:
            orig_w, orig_h = img.size
            icc_profile = img.info.get("icc_profile")
            if img.mode not in ("RGB", "RGBA"):
                work_img = img.convert("RGB")
            else:
                work_img = img.copy()

        derivatives = []
        for target_w in TARGET_WIDTHS:
            if target_w >= orig_w:
                continue
            target_h = round((orig_h * target_w) / orig_w)
            out_name = f"{stem}-{target_w}.webp"
            out_path = RESPONSIVE_DIR / out_name

            resized = work_img.resize((target_w, target_h), Image.Resampling.LANCZOS)
            save_kwargs: dict[str, object] = {
                "format": "WEBP",
                "quality": WEBP_QUALITY,
                "method": WEBP_METHOD,
            }
            if icc_profile:
                save_kwargs["icc_profile"] = icc_profile

            resized.save(out_path, **save_kwargs)
            out_bytes = out_path.stat().st_size
            derivatives.append(
                {
                    "file": f"/assets/images/responsive/{out_name}",
                    "width": target_w,
                    "height": target_h,
                    "bytes": out_bytes,
                    "savingsPct": round((1 - out_bytes / orig_bytes) * 100, 1),
                }
            )

        inventory.append(
            {
                "id": stem,
                "original": f"/assets/images/{master_path.name}",
                "originalWidth": orig_w,
                "originalHeight": orig_h,
                "originalBytes": orig_bytes,
                "derivatives": derivatives,
            }
        )

    print(json.dumps(inventory, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()

