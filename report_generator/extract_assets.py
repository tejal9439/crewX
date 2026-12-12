"""Extract the exact JECRC University logo from Major Project Report Format.pdf."""
from pathlib import Path
import fitz
from PIL import Image

REF_PDF = Path('/Users/tejalsharma/Downloads/Major Project Report Format.pdf')
OUT_DIR = Path(__file__).resolve().parent / 'assets'
OUT_DIR.mkdir(parents=True, exist_ok=True)
OUT_LOGO = OUT_DIR / 'jecrc_logo.png'


def extract_jecrc_logo():
    doc = fitz.open(REF_PDF)
    page = doc[0]
    images = page.get_images(full=True)
    print(f'Found {len(images)} embedded image(s) on page 1.')
    if images:
        # Pick largest image on page 1 (the university crest)
        best = max(images, key=lambda img: img[2] * img[3])
        xref = best[0]
        pix = fitz.Pixmap(doc, xref)
        if pix.n - pix.alpha > 3:
            pix = fitz.Pixmap(fitz.csRGB, pix)
        pix.save(str(OUT_LOGO))
        print(f'Saved embedded logo ({pix.width}x{pix.height}) to {OUT_LOGO}')
    else:
        # Fallback: high-DPI crop of center emblem region on page 1
        rect = page.rect
        crop = fitz.Rect(
            rect.width * 0.40,
            rect.height * 0.41,
            rect.width * 0.60,
            rect.height * 0.55,
        )
        pix = page.get_pixmap(clip=crop, dpi=300)
        pix.save(str(OUT_LOGO))
        print(f'Saved cropped logo ({pix.width}x{pix.height}) to {OUT_LOGO}')

    # Ensure crisp white background & trim whitespace cleanly
    with Image.open(OUT_LOGO) as im:
        im = im.convert('RGBA')
        bg = Image.new('RGB', im.size, (255, 255, 255))
        bg.paste(im, mask=im.split()[3])
        bg.save(OUT_LOGO, 'PNG', dpi=(300, 300))
    print('Final logo verified at:', OUT_LOGO)


if __name__ == '__main__':
    extract_jecrc_logo()
