"""Build CrewX_Major_Project_Report.docx using python-docx matching PDF styling & content."""
import re
from pathlib import Path
from PIL import Image as PILImage

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Inches, Pt, RGBColor

from document_schema import (
    BulletListNode,
    CalloutNode,
    ChapterNode,
    CodeBlockNode,
    DocBuilder,
    FigureNode,
    ParagraphNode,
    SectionNode,
    TableNode,
)

BASE_DIR = Path(__file__).resolve().parent
ASSETS_DIR = BASE_DIR / 'assets'
DIAG_DIR = BASE_DIR / 'diagrams'
SCREENSHOT_DIR = BASE_DIR.parent / 'report_screenshots'
OUT_DOCX = BASE_DIR.parent / 'CrewX_Major_Project_Report.docx'


def set_cell_bg(cell, hex_color):
    shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    cell._tc.get_or_add_tcPr().append(shading)


def set_cell_margins(cell, top=80, bottom=80, left=110, right=110):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('top', top), ('bottom', bottom), ('left', left), ('right', right)]:
        node = OxmlElement(f'w:{m}')
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)


def add_page_number_field(run, fmt='decimal'):
    fldChar1 = parse_xml(r'<w:fldChar %s w:fldCharType="begin"/>' % nsdecls('w'))
    instrText = parse_xml(r'<w:instrText %s xml:space="preserve"> PAGE </w:instrText>' % nsdecls('w'))
    fldChar2 = parse_xml(r'<w:fldChar %s w:fldCharType="separate"/>' % nsdecls('w'))
    fldChar3 = parse_xml(r'<w:fldChar %s w:fldCharType="end"/>' % nsdecls('w'))
    run._r.append(fldChar1)
    run._r.append(instrText)
    run._r.append(fldChar2)
    run._r.append(fldChar3)


def set_section_page_numbering(section, fmt='decimal', start=None):
    sectPr = section._sectPr
    pgNumType = OxmlElement('w:pgNumType')
    pgNumType.set(qn('w:fmt'), fmt)
    if start is not None:
        pgNumType.set(qn('w:start'), str(start))
    sectPr.append(pgNumType)


def add_formatted_runs(p, text, font_size=12, base_color=RGBColor(0, 0, 0)):
    """Render **bold**, *italic*, and `code` tokens inside a DOCX paragraph cleanly."""
    pattern = re.compile(r'(\*\*.*?\*\*|\*[^*]+?\*|`[^`]+?`)')
    pos = 0
    for m in pattern.finditer(text):
        if m.start() > pos:
            r = p.add_run(text[pos:m.start()])
            r.font.name = 'Times New Roman'
            r.font.size = Pt(font_size)
            r.font.color.rgb = base_color
        tok = m.group(0)
        if tok.startswith('**') and tok.endswith('**'):
            r = p.add_run(tok[2:-2])
            r.bold = True
            r.font.name = 'Times New Roman'
            r.font.size = Pt(font_size)
            r.font.color.rgb = base_color
        elif tok.startswith('*') and tok.endswith('*'):
            r = p.add_run(tok[1:-1])
            r.italic = True
            r.font.name = 'Times New Roman'
            r.font.size = Pt(font_size)
            r.font.color.rgb = base_color
        elif tok.startswith('`') and tok.endswith('`'):
            r = p.add_run(tok[1:-1])
            r.font.name = 'Courier New'
            r.font.size = Pt(max(9, font_size - 2))
            r.font.color.rgb = base_color
        pos = m.end()
    if pos < len(text):
        r = p.add_run(text[pos:])
        r.font.name = 'Times New Roman'
        r.font.size = Pt(font_size)
        r.font.color.rgb = base_color


def add_centered_p(doc, text, size=12, bold=False, italic=False, underline=False, space_after=6):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.25
    r = p.add_run(text)
    r.font.name = 'Times New Roman'
    r.font.size = Pt(size)
    r.bold = bold
    r.italic = italic
    r.underline = underline
    return p


def add_toc_field(doc):
    p = doc.add_paragraph()
    r = p.add_run()
    fld1 = parse_xml(r'<w:fldChar %s w:fldCharType="begin"/>' % nsdecls('w'))
    instr = parse_xml(r'<w:instrText %s xml:space="preserve"> TOC \o "1-3" \h \z \u </w:instrText>' % nsdecls('w'))
    fld2 = parse_xml(r'<w:fldChar %s w:fldCharType="separate"/>' % nsdecls('w'))
    fld3 = parse_xml(r'<w:fldChar %s w:fldCharType="end"/>' % nsdecls('w'))
    r._r.append(fld1)
    r._r.append(instr)
    r._r.append(fld2)
    r._r.append(fld3)


def generate_docx(builder: DocBuilder):
    doc = Document()

    # Configure Section 0 (Cover Page - Unnumbered)
    sec0 = doc.sections[0]
    sec0.page_width = Inches(8.27)
    sec0.page_height = Inches(11.69)
    sec0.top_margin = Inches(0.95)
    sec0.bottom_margin = Inches(0.90)
    sec0.left_margin = Inches(1.05)
    sec0.right_margin = Inches(0.90)

    normal = doc.styles['Normal']
    normal.font.name = 'Times New Roman'
    normal.font.size = Pt(12)
    normal.paragraph_format.line_spacing = 1.5

    # Cover Page
    add_centered_p(doc, 'A', 14, True, space_after=6)
    add_centered_p(doc, 'Major Project Report', 16, True, space_after=6)
    add_centered_p(doc, 'ON', 14, True, space_after=10)
    add_centered_p(
        doc,
        'CREWX – A SKILL-BASED TEAM FORMATION AND COLLABORATION PLATFORM FOR TECHNICAL COMPETITIONS',
        15.5,
        True,
        space_after=20,
    )
    add_centered_p(doc, 'for the Partial fulfilment of the award of', 13, True, space_after=5)
    add_centered_p(doc, 'Degree of', 13, True, space_after=5)
    add_centered_p(doc, 'Bachelor of Computer Applications (BCA)', 14.5, True, space_after=18)

    logo_path = ASSETS_DIR / 'jecrc_logo.png'
    if logo_path.exists():
        lp = doc.add_paragraph()
        lp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        lp.paragraph_format.space_after = Pt(24)
        lp.add_run().add_picture(str(logo_path), width=Inches(1.45))

    meta_tbl = doc.add_table(rows=1, cols=2)
    meta_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cL, cR = meta_tbl.rows[0].cells
    pL = cL.paragraphs[0]
    pL.paragraph_format.line_spacing = 1.35
    add_formatted_runs(pL, 'UNDER THE GUIDANCE OF:\n**Yogananda Sir**\nProject Supervisor\nSchool of Computer Applications', 11.5)
    pR = cR.paragraphs[0]
    pR.paragraph_format.line_spacing = 1.35
    add_formatted_runs(pR, 'SUBMITTED BY:\n**Ashmi Sharma**\n24BCAN0127\n**Tejal Sharma**\n24BCAN0350', 11.5)

    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(36)
    add_centered_p(doc, 'School of Computer Applications', 14, True, space_after=10)
    add_centered_p(doc, 'JECRC UNIVERSITY, JAIPUR, RAJASTHAN', 14.5, True, space_after=6)
    add_centered_p(doc, 'Academic Session 2026–2027', 13, True, space_after=6)

    # Section 1: Preliminary Pages (Roman Numerals i, ii, iii...)
    sec_prelim = doc.add_section(WD_SECTION.NEW_PAGE)
    sec_prelim.page_width = sec0.page_width
    sec_prelim.page_height = sec0.page_height
    sec_prelim.top_margin = sec0.top_margin
    sec_prelim.bottom_margin = sec0.bottom_margin
    sec_prelim.left_margin = sec0.left_margin
    sec_prelim.right_margin = sec0.right_margin
    sec_prelim.footer.is_linked_to_previous = False
    set_section_page_numbering(sec_prelim, fmt='lowerRoman', start=1)
    fp = sec_prelim.footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_page_number_field(fp.add_run())

    # Candidate's Declaration
    add_centered_p(doc, 'Candidate’s Declaration', 16, bold=True, italic=True, space_after=20)
    dp = doc.add_paragraph()
    dp.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    dp.paragraph_format.line_spacing = 1.65
    add_formatted_runs(
        dp,
        'We hereby declare that the project work, which is being presented in the Project Report entitled '
        '**CREWX – A SKILL-BASED TEAM FORMATION AND COLLABORATION PLATFORM FOR TECHNICAL COMPETITIONS** '
        'in partial fulfillment for the award of Degree of **“Bachelor of Computer Applications (BCA)”** '
        'in **School of Computer Applications, JECRC University, Jaipur, Rajasthan** is a record of our '
        'own investigations carried under the guidance of **Yogananda Sir**. We have not submitted the '
        'matter presented in this Project Report anywhere for the award of any other Degree.',
        12,
    )
    for line in [
        '**Name of Candidates:** Ashmi Sharma and Tejal Sharma',
        '**Signature:**   _________________________     _________________________',
        '**Registration No.:** 24BCAN0127 and 24BCAN0350',
        '**Name of Supervisor / Guide:** Yogananda Sir       Signature: _________________________',
        '**Countersigned By:** Head of Department (HoD), School of Computer Applications\nSignature & Date: _________________________',
    ]:
        lp = doc.add_paragraph()
        lp.paragraph_format.space_before = Pt(10)
        lp.paragraph_format.line_spacing = 1.4
        add_formatted_runs(lp, line, 12)

    doc.add_page_break()

    # Completion Certificate
    add_centered_p(doc, 'JECRC University', 15.5, bold=True, underline=True, space_after=6)
    add_centered_p(doc, 'School of Computer Applications', 15.5, bold=True, underline=True, space_after=6)
    add_centered_p(doc, 'Major Project Completion Certificate', 15.5, bold=True, underline=True, space_after=22)

    cp = doc.add_paragraph()
    cp.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    cp.paragraph_format.line_spacing = 1.65
    add_formatted_runs(
        cp,
        'This is to certify that **Ashmi Sharma** (Registration No. **24BCAN0127**) and '
        '**Tejal Sharma** (Registration No. **24BCAN0350**) have successfully completed the '
        'Major Project as a part of the requirements for the Bachelor of Computer Applications (BCA) '
        'Program at JECRC University, Jaipur, India during the Academic Session 2026–2027.',
        12,
    )
    for line in [
        '**Project Title:** CrewX – A Skill-Based Team Formation and Collaboration Platform for Technical Competitions',
        '**Technology Used:** React.js, HTML5, CSS3, JavaScript, Python, Django, Django REST Framework, MySQL, JWT, Django Channels, WebSockets',
        '**Project Supervisor:** Yogananda Sir',
    ]:
        mp = doc.add_paragraph()
        mp.paragraph_format.space_before = Pt(8)
        add_formatted_runs(mp, line, 12)

    cp2 = doc.add_paragraph()
    cp2.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    cp2.paragraph_format.space_before = Pt(12)
    cp2.paragraph_format.line_spacing = 1.65
    add_formatted_runs(
        cp2,
        'This project demonstrates the students’ ability to apply theoretical and practical knowledge '
        'gained during their academic studies to practical real-world scenarios. Their dedication, hard '
        'work, and proficiency in the subject matter is commendable.',
        12,
    )
    sig_tbl = doc.add_table(rows=1, cols=2)
    sig_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    sl = sig_tbl.rows[0].cells[0].paragraphs[0]
    sl.paragraph_format.space_before = Pt(42)
    add_formatted_runs(sl, '_________________________\n**Head of Department (HoD)**\nSchool of Computer Applications', 11.5)
    sr = sig_tbl.rows[0].cells[1].paragraphs[0]
    sr.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    sr.paragraph_format.space_before = Pt(42)
    add_formatted_runs(sr, '_________________________\n**Project Supervisor**\nYogananda Sir', 11.5)

    doc.add_page_break()

    # Acknowledgement
    add_centered_p(doc, 'ACKNOWLEDGEMENT', 15.5, bold=True, space_after=20)
    for para in [
        'With candor and pleasure we take this opportunity to express our sincere gratitude and deepest '
        'obligation to our esteemed project guide, **Yogananda Sir**. It is because of his able guidance, '
        'constructive technical reviews, and continuous encouragement that it became possible for us to '
        'design and complete this Major Project entitled **“CrewX – A Skill-Based Team Formation and '
        'Collaboration Platform for Technical Competitions”**.',
        'We extend our respectful thanks to the Head of Department and faculty members of the **School of '
        'Computer Applications, JECRC University, Jaipur**, as well as the staff members of the computer '
        'center who generously provided laboratory infrastructure and technical assistance throughout the project.',
        'Finally, we gratefully acknowledge the constant support, patience, and encouragement of our parents, '
        'families, and classmates, without whose moral backing this academic milestone would not have been realized.',
    ]:
        ap = doc.add_paragraph()
        ap.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        ap.paragraph_format.line_spacing = 1.6
        ap.paragraph_format.space_after = Pt(12)
        add_formatted_runs(ap, para, 12)

    ty = doc.add_paragraph()
    ty.paragraph_format.space_before = Pt(20)
    add_formatted_runs(ty, '**Thank You!**\n\n**Ashmi Sharma** (24BCAN0127)\n**Tejal Sharma** (24BCAN0350)', 12)

    doc.add_page_break()

    # Table of Contents
    add_centered_p(doc, 'Table Of Content', 16, bold=True, space_after=14)
    toc_hint = doc.add_paragraph()
    add_formatted_runs(toc_hint, '*(Right-click the Table of Contents in Microsoft Word and select "Update Field" to refresh page numbers cleanly after manual edits.)*', 10)
    add_toc_field(doc)

    # Section 2: Main Body (Arabic numbering starting at 1)
    sec_main = doc.add_section(WD_SECTION.NEW_PAGE)
    sec_main.page_width = sec0.page_width
    sec_main.page_height = sec0.page_height
    sec_main.top_margin = sec0.top_margin
    sec_main.bottom_margin = sec0.bottom_margin
    sec_main.left_margin = sec0.left_margin
    sec_main.right_margin = sec0.right_margin
    sec_main.header.is_linked_to_previous = False
    sec_main.footer.is_linked_to_previous = False
    set_section_page_numbering(sec_main, fmt='decimal', start=1)

    hp = sec_main.header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    hr = hp.add_run('CrewX – Skill-Based Team Formation & Collaboration Platform')
    hr.font.name = 'Times New Roman'
    hr.font.size = Pt(9.5)
    hr.italic = True
    hr.font.color.rgb = RGBColor(71, 85, 105)

    mf = sec_main.footer.paragraphs[0]
    mf.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    mfr = mf.add_run('JECRC University, Jaipur  |  Page ')
    mfr.font.name = 'Times New Roman'
    mfr.font.size = Pt(10)
    add_page_number_field(mf.add_run())

    # Render Main Body Nodes
    first_chapter = True
    for node in builder.nodes:
        if isinstance(node, ChapterNode):
            if not first_chapter:
                doc.add_page_break()
            first_chapter = False
            ch_lbl = doc.add_paragraph()
            ch_lbl.paragraph_format.keep_with_next = True
            ch_lbl.paragraph_format.space_after = Pt(2)
            r_lbl = ch_lbl.add_run(f'CHAPTER {node.number}')
            r_lbl.bold = True
            r_lbl.font.name = 'Times New Roman'
            r_lbl.font.size = Pt(12)
            r_lbl.font.color.rgb = RGBColor(29, 78, 216)

            h = doc.add_heading(f'{node.number}. {node.title}', level=1)
            h.paragraph_format.keep_with_next = True
            for r in h.runs:
                r.font.name = 'Times New Roman'
                r.font.size = Pt(18)
                r.font.color.rgb = RGBColor(30, 41, 59)
                r.bold = True

        elif isinstance(node, SectionNode):
            if node.level in (2, 3):
                h = doc.add_heading(f'{node.code} {node.title}', level=node.level)
                h.paragraph_format.keep_with_next = True
                sz = 14 if node.level == 2 else 12.5
                for r in h.runs:
                    r.font.name = 'Times New Roman'
                    r.font.size = Pt(sz)
                    r.font.color.rgb = RGBColor(30, 41, 59)
                    r.bold = True
            else:
                h4 = doc.add_paragraph()
                h4.paragraph_format.keep_with_next = True
                h4.paragraph_format.space_before = Pt(8)
                h4.paragraph_format.space_after = Pt(4)
                r = h4.add_run(node.title)
                r.bold = True
                r.italic = True
                r.font.name = 'Times New Roman'
                r.font.size = Pt(12)
                r.font.color.rgb = RGBColor(29, 78, 216)

        elif isinstance(node, ParagraphNode):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            p.paragraph_format.line_spacing = 1.5
            p.paragraph_format.space_after = Pt(7)
            add_formatted_runs(p, node.text, 12)

        elif isinstance(node, BulletListNode):
            for item in node.items:
                bp = doc.add_paragraph(style='List Bullet')
                bp.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
                bp.paragraph_format.line_spacing = 1.45
                bp.paragraph_format.space_after = Pt(4)
                add_formatted_runs(bp, item, 12)

        elif isinstance(node, TableNode):
            tc = doc.add_paragraph()
            tc.paragraph_format.keep_with_next = True
            tc.paragraph_format.space_before = Pt(8)
            tc.paragraph_format.space_after = Pt(3)
            r = tc.add_run(node.caption)
            r.bold = True
            r.font.name = 'Times New Roman'
            r.font.size = Pt(10.5)

            tbl = doc.add_table(rows=1 + len(node.rows), cols=len(node.headers))
            tbl.style = 'Table Grid'
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            pcts = node.col_widths_pct or [100.0 / len(node.headers)] * len(node.headers)

            # Header row
            hdr_cells = tbl.rows[0].cells
            for j, h_text in enumerate(node.headers):
                cell = hdr_cells[j]
                cell.width = Inches(6.2 * pcts[j] / 100.0)
                set_cell_bg(cell, '1E293B')
                set_cell_margins(cell)
                cp = cell.paragraphs[0]
                cp.paragraph_format.line_spacing = 1.15
                add_formatted_runs(cp, f'**{h_text}**', 9.5, RGBColor(255, 255, 255))

            # Body rows
            for i, row in enumerate(node.rows):
                rcells = tbl.rows[i + 1].cells
                for j, val in enumerate(row):
                    cell = rcells[j]
                    cell.width = Inches(6.2 * pcts[j] / 100.0)
                    if i % 2 == 1:
                        set_cell_bg(cell, 'F1F5F9')
                    set_cell_margins(cell)
                    cp = cell.paragraphs[0]
                    cp.paragraph_format.line_spacing = 1.15
                    add_formatted_runs(cp, str(val), 9.5)

            sp = doc.add_paragraph()
            sp.paragraph_format.space_after = Pt(4)

        elif isinstance(node, FigureNode):
            img_path = DIAG_DIR / node.filename
            if not img_path.exists():
                img_path = SCREENSHOT_DIR / node.filename
            if not img_path.exists():
                raise FileNotFoundError(f'Missing figure image for DOCX: {node.filename}')
            if img_path.exists():
                with PILImage.open(img_path) as im:
                    iw, ih = im.size
                target_w = min(node.width_in, 6.2)
                target_h = target_w * (ih / iw)
                if target_h > 6.5:
                    target_h = 6.5
                    target_w = target_h * (iw / ih)
                ip = doc.add_paragraph()
                ip.alignment = WD_ALIGN_PARAGRAPH.CENTER
                ip.paragraph_format.keep_with_next = True
                ip.add_run().add_picture(str(img_path), width=Inches(target_w))
                cp = doc.add_paragraph()
                cp.alignment = WD_ALIGN_PARAGRAPH.CENTER
                cp.paragraph_format.space_after = Pt(10)
                r = cp.add_run(node.caption)
                r.bold = True
                r.font.name = 'Times New Roman'
                r.font.size = Pt(10.5)

        elif isinstance(node, CalloutNode):
            ct = doc.add_table(rows=1, cols=1)
            ct.alignment = WD_TABLE_ALIGNMENT.CENTER
            cell = ct.rows[0].cells[0]
            cell.width = Inches(6.2)
            set_cell_bg(cell, 'EFF6FF')
            set_cell_margins(cell, 110, 110, 140, 140)
            p1 = cell.paragraphs[0]
            add_formatted_runs(p1, f'**{node.title}**', 11, RGBColor(29, 78, 216))
            p2 = cell.add_paragraph()
            p2.paragraph_format.line_spacing = 1.35
            add_formatted_runs(p2, node.body, 10.5, RGBColor(30, 41, 59))
            doc.add_paragraph().paragraph_format.space_after = Pt(4)

        elif isinstance(node, CodeBlockNode):
            ct = doc.add_paragraph()
            ct.paragraph_format.keep_with_next = True
            ct.paragraph_format.space_before = Pt(6)
            r = ct.add_run(node.title)
            r.bold = True
            r.font.name = 'Times New Roman'
            r.font.size = Pt(10.5)

            tbl = doc.add_table(rows=1, cols=1)
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            cell = tbl.rows[0].cells[0]
            cell.width = Inches(6.2)
            set_cell_bg(cell, 'F8FAFC')
            set_cell_margins(cell, 90, 90, 110, 110)
            cp = cell.paragraphs[0]
            cp.paragraph_format.line_spacing = 1.1
            import textwrap
            wrapped_lines = []
            for raw_ln in node.code.splitlines():
                if len(raw_ln) <= 92:
                    wrapped_lines.append(raw_ln)
                else:
                    wrapped_lines.extend(textwrap.wrap(
                        raw_ln, width=92, subsequent_indent='    ', break_long_words=True, break_on_hyphens=False
                    ))
            cr = cp.add_run('\n'.join(wrapped_lines))
            cr.font.name = 'Courier New'
            cr.font.size = Pt(8.5)
            cr.font.color.rgb = RGBColor(30, 41, 59)
            doc.add_paragraph().paragraph_format.space_after = Pt(4)

    doc.save(str(OUT_DOCX))
    print(f'Generated DOCX: {OUT_DOCX}')
    return OUT_DOCX
