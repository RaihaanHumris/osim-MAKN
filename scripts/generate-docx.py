"""
Generator dokumen Word (.docx) otomatis dari dokumentasi_web_osim.md
beserta seluruh screenshot asli dan halaman sampul berlogo OSIM MAKN Ende.

Cara menjalankan:
  pip install python-docx
  python scripts/generate-docx.py
"""

from pathlib import Path
import re
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import qn, nsdecls

BASE_DIR = Path(__file__).resolve().parent.parent
MD_PATH = Path(
    r"C:\Users\Reyhan Humris\.gemini\antigravity\brain\0071b28d-3435-4e71-aa1f-5845e32380bc\dokumentasi_web_osim.md"
)
LOGO_PATH = BASE_DIR / "public" / "images" / "logo-osim.jpg"
OUTPUT_PATH = BASE_DIR / "Dokumentasi_Website_OSIM_MAKN_Ende.docx"

EMERALD = RGBColor(0x06, 0x5F, 0x46)
SLATE = RGBColor(0x0F, 0x17, 0x2A)
MUTED = RGBColor(0x47, 0x55, 0x69)
AMBER_BG = "FEF3C7"
EMERALD_BG = "ECFDF5"
SLATE_BG = "F1F5F9"
HEADER_BG = "065F46"


def set_cell_shading(cell, fill_hex: str):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tc_pr.append(shd)


def set_cell_margins(cell, top=100, bottom=100, left=140, right=140):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = OxmlElement("w:tcMar")
    for m, val in (("top", top), ("bottom", bottom), ("left", left), ("right", right)):
        node = OxmlElement(f"w:{m}")
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")
        tc_mar.append(node)
    tc_pr.append(tc_mar)


def add_inline_formatted(paragraph, text: str, base_size=10, base_color=SLATE):
    """Render **bold**, *italic*, dan `code` inline secara rapi."""
    # Hapus link markdown [label](url) -> label agar teks bersih di Word
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1", text)
    pattern = re.compile(r"(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)")
    parts = pattern.split(text)
    for part in parts:
        if not part:
            continue
        if part.startswith("**") and part.endswith("**"):
            run = paragraph.add_run(part[2:-2])
            run.bold = True
            run.font.size = Pt(base_size)
            run.font.color.rgb = base_color
        elif part.startswith("`") and part.endswith("`"):
            run = paragraph.add_run(part[1:-1])
            run.font.name = "Consolas"
            run.font.size = Pt(max(base_size - 1, 8))
            run.font.color.rgb = EMERALD
        elif part.startswith("*") and part.endswith("*"):
            run = paragraph.add_run(part[1:-1])
            run.italic = True
            run.font.size = Pt(base_size)
            run.font.color.rgb = base_color
        else:
            run = paragraph.add_run(part)
            run.font.size = Pt(base_size)
            run.font.color.rgb = base_color


def add_callout(doc: Document, text: str, is_warning: bool = False):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    cell = table.cell(0, 0)
    cell.width = Inches(6.9)
    set_cell_shading(cell, AMERALD_BG if is_warning else EMERALD_BG)
    set_cell_margins(cell, top=120, bottom=120, left=180, right=180)
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    add_inline_formatted(
        p,
        text,
        base_size=9.5,
        base_color=RGBColor(0x92, 0x40, 0x0E) if is_warning else EMERALD,
    )
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(6)


def add_markdown_table(doc: Document, lines: list[str]):
    rows_data = []
    for line in lines:
        stripped = line.strip()
        if not stripped.startswith("|"):
            continue
        cells = [c.strip() for c in stripped.strip("|").split("|")]
        if all(re.match(r"^:?-{2,}:?$", c) for c in cells):
            continue
        rows_data.append(cells)
    if not rows_data:
        return

    num_cols = max(len(r) for r in rows_data)
    table = doc.add_table(rows=len(rows_data), cols=num_cols)
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER

    for r_idx, row in enumerate(rows_data):
        for c_idx in range(num_cols):
            cell = table.cell(r_idx, c_idx)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            set_cell_margins(cell, top=80, bottom=80, left=110, right=110)
            text = row[c_idx] if c_idx < len(row) else ""
            p = cell.paragraphs[0]
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            if r_idx == 0:
                set_cell_shading(cell, HEADER_BG)
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT
                run = p.add_run(re.sub(r"\*\*|`", "", text))
                run.bold = True
                run.font.size = Pt(9.5)
                run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
            else:
                if r_idx % 2 == 0:
                    set_cell_shading(cell, SLATE_BG)
                add_inline_formatted(p, text, base_size=9, base_color=SLATE)

    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(6)


def add_cover_page(doc: Document):
    for _ in range(3):
        doc.add_paragraph()

    if LOGO_PATH.exists():
        p_logo = doc.add_paragraph()
        p_logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_logo.add_run().add_picture(str(LOGO_PATH), width=Inches(1.6))

    p_kicker = doc.add_paragraph()
    p_kicker.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_kicker.paragraph_format.space_before = Pt(16)
    r_k = p_kicker.add_run("DOKUMENTASI RESMI & PANDUAN PENGGUNA")
    r_k.bold = True
    r_k.font.size = Pt(11)
    r_k.font.color.rgb = EMERALD

    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_before = Pt(6)
    r_t = p_title.add_run("Website OSIM MAKN Ende")
    r_t.bold = True
    r_t.font.size = Pt(28)
    r_t.font.color.rgb = SLATE

    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.space_before = Pt(6)
    r_s = p_sub.add_run(
        "Organisasi Siswa Intra Madrasah\nMadrasah Aliyah Kejuruan Negeri Ende"
    )
    r_s.font.size = Pt(12)
    r_s.font.color.rgb = MUTED

    for _ in range(3):
        doc.add_paragraph()

    info = [
        ("Alamat Website", "https://osim-makn.vercel.app"),
        ("Periode Aktif", "2026/2027"),
        ("Framework", "Next.js 15 (App Router, TypeScript) & Tailwind CSS"),
        ("Database & ORM", "PostgreSQL (Neon) + Prisma ORM 6"),
        ("Object Storage", "Neon Object Storage (S3-compatible) — Bucket: foto-osim"),
        ("Hosting", "Vercel"),
    ]
    tbl = doc.add_table(rows=len(info), cols=2)
    tbl.style = "Table Grid"
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    for idx, (label, val) in enumerate(info):
        c0, c1 = tbl.cell(idx, 0), tbl.cell(idx, 1)
        c0.width = Inches(2.0)
        c1.width = Inches(4.5)
        set_cell_shading(c0, EMERALD_BG)
        set_cell_margins(c0, top=80, bottom=80, left=120, right=120)
        set_cell_margins(c1, top=80, bottom=80, left=120, right=120)
        r0 = c0.paragraphs[0].add_run(label)
        r0.bold = True
        r0.font.size = Pt(9.5)
        r0.font.color.rgb = EMERALD
        r1 = c1.paragraphs[0].add_run(val)
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = SLATE

    doc.add_page_break()


def add_footer(doc: Document):
    section = doc.sections[0]
    footer = section.footer
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("Dokumentasi Website OSIM MAKN Ende  •  https://osim-makn.vercel.app  •  Periode 2026/2027")
    r.font.size = Pt(8)
    r.font.color.rgb = MUTED


def main():
    if not MD_PATH.exists():
        raise FileNotFoundError(f"File sumber markdown tidak ditemukan: {MD_PATH}")

    doc = Document()
    for section in doc.sections:
        section.top_margin = Inches(0.7)
        section.bottom_margin = Inches(0.7)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)

    normal = doc.styles["Normal"]
    normal.font.name = "Segoe UI"
    normal.font.size = Pt(10)
    normal.font.color.rgb = SLATE

    add_cover_page(doc)
    add_footer(doc)

    lines = MD_PATH.read_text(encoding="utf-8").splitlines()
    i = 0
    while i < len(lines):
        raw = lines[i]
        stripped = raw.strip()

        if not stripped or stripped == "---":
            i += 1
            continue

        # Tabel markdown
        if stripped.startswith("|"):
            table_lines = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                table_lines.append(lines[i])
                i += 1
            add_markdown_table(doc, table_lines)
            continue

        # Callout blockquote
        if stripped.startswith(">"):
            quote_lines = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                content = lines[i].strip().lstrip(">").strip()
                if content:
                    quote_lines.append(content)
                i += 1
            joined = " ".join(quote_lines)
            is_warning = "[!WARNING]" in joined or "[!CAUTION]" in joined
            joined = re.sub(r"\[!(WARNING|NOTE|TIP|IMPORTANT|CAUTION)\]\s*", "", joined)
            add_callout(doc, joined, is_warning=is_warning)
            continue

        # Gambar markdown ![caption](path)
        img_match = re.match(r"^!\[([^\]]*)\]\(([^)]+)\)$", stripped)
        if img_match:
            caption, img_path_str = img_match.group(1), img_match.group(2)
            img_path = Path(img_path_str)
            if img_path.exists():
                p_img = doc.add_paragraph()
                p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
                p_img.paragraph_format.space_before = Pt(6)
                p_img.paragraph_format.space_after = Pt(2)
                p_img.add_run().add_picture(str(img_path), width=Inches(6.2))

                p_cap = doc.add_paragraph()
                p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
                p_cap.paragraph_format.space_after = Pt(10)
                rc = p_cap.add_run(f"Gambar: {caption}")
                rc.italic = True
                rc.font.size = Pt(8.5)
                rc.font.color.rgb = MUTED
            else:
                p_miss = doc.add_paragraph(f"[Gambar tidak ditemukan: {img_path_str}]")
                p_miss.runs[0].italic = True
            i += 1
            continue

        # Heading
        if stripped.startswith("# "):
            # Skip H1 judul utama karena sudah ada halaman sampul
            i += 1
            continue
        if stripped.startswith("## "):
            h = doc.add_heading(level=1)
            h.paragraph_format.space_before = Pt(14)
            h.paragraph_format.space_after = Pt(6)
            r = h.add_run(stripped[3:].strip())
            r.bold = True
            r.font.size = Pt(15)
            r.font.color.rgb = EMERALD
            i += 1
            continue
        if stripped.startswith("### "):
            h = doc.add_heading(level=2)
            h.paragraph_format.space_before = Pt(10)
            h.paragraph_format.space_after = Pt(4)
            r = h.add_run(stripped[4:].strip())
            r.bold = True
            r.font.size = Pt(12)
            r.font.color.rgb = SLATE
            i += 1
            continue

        # Bullet list
        if stripped.startswith("- ") or stripped.startswith("* "):
            p = doc.add_paragraph(style="List Bullet")
            p.paragraph_format.space_after = Pt(3)
            add_inline_formatted(p, stripped[2:].strip(), base_size=10)
            i += 1
            continue

        # Numbered list
        num_match = re.match(r"^\d+\.\s+(.+)$", stripped)
        if num_match:
            p = doc.add_paragraph(style="List Number")
            p.paragraph_format.space_after = Pt(3)
            add_inline_formatted(p, num_match.group(1).strip(), base_size=10)
            i += 1
            continue

        # Paragraf biasa
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(6)
        add_inline_formatted(p, stripped, base_size=10)
        i += 1

    doc.save(str(OUTPUT_PATH))
    print(f"Sukses! Dokumen Word tersimpan di: {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
