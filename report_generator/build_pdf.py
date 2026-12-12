"""Build CrewX_Major_Project_Report.pdf using ReportLab multi-pass TOC & Roman/Arabic numbering."""
import html
import re
from pathlib import Path
from PIL import Image as PILImage

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    ActionFlowable,
    BaseDocTemplate,
    Frame,
    Image,
    KeepTogether,
    NextPageTemplate,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)
from reportlab.platypus.tableofcontents import TableOfContents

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
OUT_PDF = BASE_DIR.parent / 'CrewX_Major_Project_Report.pdf'

NAVY = colors.HexColor('#1e293b')
BLUE = colors.HexColor('#1d4ed8')
LIGHT_BG = colors.HexColor('#f8fafc')
ALT_ROW = colors.HexColor('#f1f5f9')
BORDER = colors.HexColor('#94a3b8')
CODE_BG = colors.HexColor('#f8fafc')
CALLOUT_BG = colors.HexColor('#eff6ff')

PAGE_W, PAGE_H = A4
MARGIN_L = 1.05 * inch
MARGIN_R = 0.90 * inch
MARGIN_T = 0.95 * inch
MARGIN_B = 0.90 * inch
CONTENT_W = PAGE_W - MARGIN_L - MARGIN_R


def int_to_roman(n: int) -> str:
    vals = [
        (1000, 'm'), (900, 'cm'), (500, 'd'), (400, 'cd'),
        (100, 'c'), (90, 'xc'), (50, 'l'), (40, 'xl'),
        (10, 'x'), (9, 'ix'), (5, 'v'), (4, 'iv'), (1, 'i'),
    ]
    res = []
    for v, sym in vals:
        while n >= v:
            res.append(sym)
            n -= v
    return ''.join(res)


def md_to_rml(text: str) -> str:
    """Convert **bold**, *italic*, and `code` inline markdown safely to ReportLab XML."""
    esc = html.escape(text, quote=False)
    esc = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', esc)
    esc = re.sub(r'(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)', r'<i>\1</i>', esc)
    esc = re.sub(r'`([^`]+?)`', r'<font face="Courier" size="10">\1</font>', esc)
    esc = esc.replace('\n', '<br/>')
    return esc


def build_styles():
    return {
        'body': ParagraphStyle(
            'Body', fontName='Times-Roman', fontSize=12, leading=18,
            alignment=TA_JUSTIFY, spaceAfter=7, textColor=colors.black,
        ),
        'bullet': ParagraphStyle(
            'Bullet', fontName='Times-Roman', fontSize=12, leading=17.5,
            leftIndent=20, firstLineIndent=-12, alignment=TA_JUSTIFY, spaceAfter=5,
            textColor=colors.black,
        ),
        'chapter_label': ParagraphStyle(
            'ChapterLabel', fontName='Times-Bold', fontSize=12, leading=16,
            alignment=TA_LEFT, textColor=BLUE, spaceAfter=2, keepWithNext=True,
        ),
        'chapter_title': ParagraphStyle(
            'ChapterTitle', fontName='Times-Bold', fontSize=18, leading=24,
            alignment=TA_LEFT, textColor=NAVY, spaceAfter=12, keepWithNext=True,
        ),
        'h2': ParagraphStyle(
            'H2', fontName='Times-Bold', fontSize=14.5, leading=20,
            spaceBefore=12, spaceAfter=6, textColor=NAVY, keepWithNext=True,
        ),
        'h3': ParagraphStyle(
            'H3', fontName='Times-Bold', fontSize=13, leading=18,
            spaceBefore=9, spaceAfter=5, textColor=NAVY, keepWithNext=True,
        ),
        'h4': ParagraphStyle(
            'H4', fontName='Times-BoldItalic', fontSize=12, leading=17,
            spaceBefore=8, spaceAfter=4, textColor=BLUE, keepWithNext=True,
        ),
        'caption': ParagraphStyle(
            'Caption', fontName='Times-Bold', fontSize=10.5, leading=14,
            alignment=TA_CENTER, spaceBefore=5, spaceAfter=10, textColor=NAVY,
            keepWithNext=False,
        ),
        'table_caption': ParagraphStyle(
            'TableCaption', fontName='Times-Bold', fontSize=10.5, leading=14,
            alignment=TA_LEFT, spaceBefore=8, spaceAfter=4, textColor=NAVY,
            keepWithNext=True,
        ),
        'th': ParagraphStyle(
            'TH', fontName='Times-Bold', fontSize=9.5, leading=12.5,
            alignment=TA_LEFT, textColor=colors.white,
        ),
        'td': ParagraphStyle(
            'TD', fontName='Times-Roman', fontSize=9.5, leading=13,
            alignment=TA_LEFT, textColor=colors.black,
        ),
        'code_title': ParagraphStyle(
            'CodeTitle', fontName='Times-Bold', fontSize=10, leading=14,
            textColor=NAVY, spaceBefore=6, spaceAfter=3, keepWithNext=True,
        ),
        'code_line': ParagraphStyle(
            'CodeLine', fontName='Courier', fontSize=8.0, leading=11.0,
            textColor=NAVY, leftIndent=6, rightIndent=6,
        ),
        'callout_title': ParagraphStyle(
            'CalloutTitle', fontName='Times-Bold', fontSize=11, leading=15,
            textColor=BLUE, spaceAfter=3,
        ),
        'callout_body': ParagraphStyle(
            'CalloutBody', fontName='Times-Roman', fontSize=10.5, leading=15,
            textColor=NAVY,
        ),
        'toc_title': ParagraphStyle(
            'TOCTitle', fontName='Times-Bold', fontSize=16, leading=22,
            alignment=TA_CENTER, spaceAfter=14, textColor=colors.black,
        ),
        'toc_1': ParagraphStyle(
            'TOC1', fontName='Times-Bold', fontSize=11.5, leading=16,
            leftIndent=0, firstLineIndent=0, spaceBefore=4, spaceAfter=2,
        ),
        'toc_2': ParagraphStyle(
            'TOC2', fontName='Times-Roman', fontSize=11, leading=15,
            leftIndent=18, firstLineIndent=0, spaceAfter=1,
        ),
        'toc_3': ParagraphStyle(
            'TOC3', fontName='Times-Roman', fontSize=10.5, leading=14,
            leftIndent=36, firstLineIndent=0, spaceAfter=1,
        ),
    }


class SetChapterAction(ActionFlowable):
    def __init__(self, title: str):
        super().__init__(('setChapter', title))


class CrewXDocTemplate(BaseDocTemplate):
    def __init__(self, filename, **kwargs):
        super().__init__(filename, **kwargs)
        self.chapter_name = ''
        self.main_start_page = None
        self.arabic_pages = 0
        self.prelim_pages = 0
        self.total_pdf_pages = 0

        frame = Frame(MARGIN_L, MARGIN_B, CONTENT_W, PAGE_H - MARGIN_T - MARGIN_B, id='main_frame')
        self.addPageTemplates([
            PageTemplate(id='Cover', frames=[frame], onPage=self._draw_cover_bg),
            PageTemplate(id='Prelim', frames=[frame], onPage=self._draw_prelim_hf),
            PageTemplate(id='MainBody', frames=[frame], onPage=self._draw_main_hf),
        ])

    def _draw_cover_bg(self, canvas, doc):
        pass

    def _draw_prelim_hf(self, canvas, doc):
        canvas.saveState()
        # Roman numeral i starting from page 2 (Candidate's Declaration = i)
        roman = int_to_roman(max(1, doc.page - 1))
        canvas.setFont('Times-Roman', 10.5)
        canvas.setFillColor(colors.black)
        canvas.drawCentredString(PAGE_W / 2, 0.52 * inch, roman)
        canvas.restoreState()

    def _draw_main_hf(self, canvas, doc):
        canvas.saveState()
        if self.main_start_page is None:
            self.main_start_page = doc.page
        arabic_num = doc.page - self.main_start_page + 1

        # Running Header
        canvas.setFont('Times-Italic', 9.5)
        canvas.setFillColor(colors.HexColor('#475569'))
        canvas.drawString(MARGIN_L, PAGE_H - 0.60 * inch,
                          'CrewX – Skill-Based Team Formation & Collaboration Platform')
        if self.chapter_name:
            canvas.drawRightString(PAGE_W - MARGIN_R, PAGE_H - 0.60 * inch, self.chapter_name)
        canvas.setStrokeColor(colors.HexColor('#cbd5e1'))
        canvas.setLineWidth(0.6)
        canvas.line(MARGIN_L, PAGE_H - 0.68 * inch, PAGE_W - MARGIN_R, PAGE_H - 0.68 * inch)

        # Running Footer with Arabic page number
        canvas.line(MARGIN_L, 0.68 * inch, PAGE_W - MARGIN_R, 0.68 * inch)
        canvas.setFont('Times-Roman', 10)
        canvas.setFillColor(colors.HexColor('#475569'))
        canvas.drawString(MARGIN_L, 0.48 * inch, 'JECRC University, Jaipur • School of Computer Applications (BCA)')
        canvas.setFont('Times-Bold', 10.5)
        canvas.setFillColor(colors.black)
        canvas.drawRightString(PAGE_W - MARGIN_R, 0.48 * inch, str(arabic_num))
        canvas.restoreState()

    def handle_documentBegin(self):
        super().handle_documentBegin()
        self.chapter_name = ''
        self.main_start_page = None

    def handle_setChapter(self, title: str):
        self.chapter_name = title

    def handle_pageBegin(self):
        super().handle_pageBegin()

    def afterFlowable(self, flowable):
        if isinstance(flowable, Paragraph):
            text = flowable.getPlainText()
            style_name = flowable.style.name
            if style_name == 'ChapterTitle':
                self.chapter_name = text
                if self.main_start_page is None:
                    self.main_start_page = self.page
                disp = self.page - self.main_start_page + 1
                self.notify('TOCEntry', (0, text, disp))
            elif style_name == 'H2':
                if self.main_start_page is None:
                    self.main_start_page = self.page
                disp = self.page - self.main_start_page + 1
                self.notify('TOCEntry', (1, text, disp))
            elif style_name == 'H3':
                if self.main_start_page is None:
                    self.main_start_page = self.page
                disp = self.page - self.main_start_page + 1
                self.notify('TOCEntry', (2, text, disp))


def build_prelim_story(styles):
    story = []

    # =========================================================================
    # 1. COVER PAGE (Matches Page 1 of Major Project Report Format.pdf)
    # =========================================================================
    c_style = lambda size, bold=True, lead=20, after=6, upper=False: ParagraphStyle(
        f'cov_{size}_{bold}_{after}',
        fontName='Times-Bold' if bold else 'Times-Roman',
        fontSize=size,
        leading=lead,
        alignment=TA_CENTER,
        spaceAfter=after,
        textColor=colors.black,
    )

    story.append(Spacer(1, 0.25 * inch))
    story.append(Paragraph('A', c_style(14, True, 18, 6)))
    story.append(Paragraph('Major Project Report', c_style(16, True, 20, 6)))
    story.append(Paragraph('ON', c_style(14, True, 18, 10)))
    story.append(Paragraph(
        'CREWX – A SKILL-BASED TEAM FORMATION AND COLLABORATION PLATFORM FOR TECHNICAL COMPETITIONS',
        c_style(15.5, True, 22, 22),
    ))

    story.append(Paragraph('for the Partial fulfilment of the award of', c_style(13, True, 18, 5)))
    story.append(Paragraph('Degree of', c_style(13, True, 18, 5)))
    story.append(Paragraph('Bachelor of Computer Applications (BCA)', c_style(14.5, True, 20, 22)))

    logo_path = ASSETS_DIR / 'jecrc_logo.png'
    if logo_path.exists():
        img = Image(str(logo_path), width=1.45 * inch, height=0.88 * inch)
        img.hAlign = 'CENTER'
        story.append(img)
    story.append(Spacer(1, 0.38 * inch))

    # Left: UNDER THE GUIDANCE OF / Right: SUBMITTED BY
    col_left = ParagraphStyle('covL', fontName='Times-Roman', fontSize=11, leading=16, alignment=TA_LEFT)
    col_right = ParagraphStyle('covR', fontName='Times-Roman', fontSize=11, leading=16, alignment=TA_LEFT)

    left_block = Paragraph(
        '<font size="10">UNDER THE GUIDANCE OF:</font><br/>'
        '<b><font size="13">Yogananda Sir</font></b><br/>'
        '<font size="11">Project Supervisor</font><br/>'
        '<font size="10.5">School of Computer Applications</font>',
        col_left,
    )
    right_block = Paragraph(
        '<font size="10">SUBMITTED BY:</font><br/>'
        '<b><font size="12.5">Ashmi Sharma</font></b><br/>'
        '<font size="11.5">24BCAN0127</font><br/>'
        '<b><font size="12.5">Tejal Sharma</font></b><br/>'
        '<font size="11.5">24BCAN0350</font>',
        col_right,
    )
    meta_tbl = Table([[left_block, '', right_block]], colWidths=[CONTENT_W * 0.48, CONTENT_W * 0.14, CONTENT_W * 0.38])
    meta_tbl.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
    ]))
    story.append(meta_tbl)
    story.append(Spacer(1, 0.65 * inch))

    story.append(Paragraph('School of Computer Applications', c_style(14, True, 18, 12)))
    story.append(Paragraph('JECRC UNIVERSITY, JAIPUR, RAJASTHAN', c_style(14.5, True, 20, 6)))
    story.append(Paragraph('Academic Session 2026–2027', c_style(13, True, 18, 4)))

    # Switch to Roman numeral template for Prelim pages
    story.append(NextPageTemplate('Prelim'))
    story.append(PageBreak())

    # =========================================================================
    # 2. CANDIDATE'S DECLARATION (Matches Page 2 Reference Style)
    # =========================================================================
    decl_title = ParagraphStyle('DeclTitle', fontName='Times-BoldItalic', fontSize=16, leading=22, alignment=TA_CENTER, spaceAfter=28)
    decl_body = ParagraphStyle('DeclBody', fontName='Times-Roman', fontSize=12.5, leading=22, alignment=TA_JUSTIFY, spaceAfter=18)
    decl_meta = ParagraphStyle('DeclMeta', fontName='Times-Roman', fontSize=12, leading=19, alignment=TA_LEFT, spaceAfter=12)

    story.append(Spacer(1, 0.25 * inch))
    story.append(Paragraph('Candidate’s Declaration', decl_title))
    story.append(Paragraph(
        'We hereby declare that the project work, which is being presented in the Project Report entitled '
        '<b>CREWX – A SKILL-BASED TEAM FORMATION AND COLLABORATION PLATFORM FOR TECHNICAL COMPETITIONS</b> '
        'in partial fulfillment for the award of Degree of <b>“Bachelor of Computer Applications (BCA)”</b> '
        'in <b>School of Computer Applications, JECRC University, Jaipur, Rajasthan</b> is a record of our '
        'own investigations carried under the guidance of <b>Yogananda Sir</b>. We have not submitted the '
        'matter presented in this Project Report anywhere for the award of any other Degree.',
        decl_body,
    ))
    story.append(Spacer(1, 0.25 * inch))
    story.append(Paragraph('<b>Name of Candidates:</b> Ashmi Sharma and Tejal Sharma', decl_meta))
    story.append(Paragraph('<b>Signature:</b> &nbsp;&nbsp;_________________________ &nbsp;&nbsp;&nbsp;&nbsp;_________________________', decl_meta))
    story.append(Paragraph('<b>Registration No.:</b> 24BCAN0127 and 24BCAN0350', decl_meta))
    story.append(Spacer(1, 0.25 * inch))
    story.append(Paragraph(
        '<b>Name of Supervisor / Guide:</b><br/>'
        '<b>Yogananda Sir</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Signature: _________________________',
        decl_meta,
    ))
    story.append(Spacer(1, 0.45 * inch))
    story.append(Paragraph(
        '<b>Countersigned By:</b> Head of Department (HoD), School of Computer Applications<br/>'
        'Signature &amp; Date: _________________________',
        decl_meta,
    ))
    story.append(PageBreak())

    # =========================================================================
    # 3. MAJOR PROJECT COMPLETION CERTIFICATE (Matches Page 3 Reference Style)
    # =========================================================================
    cert_h = ParagraphStyle('CertH', fontName='Times-Bold', fontSize=15.5, leading=22, alignment=TA_CENTER, spaceAfter=6)
    cert_b = ParagraphStyle('CertB', fontName='Times-Roman', fontSize=12.5, leading=21, alignment=TA_JUSTIFY, spaceAfter=16)

    story.append(Spacer(1, 0.20 * inch))
    story.append(Paragraph('<u>JECRC University</u>', cert_h))
    story.append(Paragraph('<u>School of Computer Applications</u>', cert_h))
    story.append(Paragraph('<u>Major Project Completion Certificate</u>', cert_h))
    story.append(Spacer(1, 0.30 * inch))

    story.append(Paragraph(
        'This is to certify that <b>Ashmi Sharma</b> (Registration No. <b>24BCAN0127</b>) and '
        '<b>Tejal Sharma</b> (Registration No. <b>24BCAN0350</b>) have successfully completed the '
        'Major Project as a part of the requirements for the Bachelor of Computer Applications (BCA) '
        'Program at JECRC University, Jaipur, India during the Academic Session 2026–2027.',
        cert_b,
    ))
    story.append(Spacer(1, 0.15 * inch))
    story.append(Paragraph('<b>Project Title:</b> CrewX – A Skill-Based Team Formation and Collaboration Platform for Technical Competitions', decl_meta))
    story.append(Paragraph('<b>Technology Used:</b> React.js, HTML5, CSS3, JavaScript, Python, Django, Django REST Framework, MySQL, JWT, Django Channels, WebSockets', decl_meta))
    story.append(Paragraph('<b>Project Supervisor:</b> Yogananda Sir', decl_meta))
    story.append(Spacer(1, 0.15 * inch))
    story.append(Paragraph(
        'This project demonstrates the students’ ability to apply theoretical and practical knowledge '
        'gained during their academic studies to practical real-world scenarios. Their dedication, hard '
        'work, and proficiency in the subject matter is commendable.',
        cert_b,
    ))
    story.append(Spacer(1, 0.85 * inch))

    sig_left = Paragraph('_________________________<br/><b>Head of Department (HoD)</b><br/>School of Computer Applications', ParagraphStyle('sL', fontName='Times-Roman', fontSize=11.5, leading=16, alignment=TA_LEFT))
    sig_right = Paragraph('_________________________<br/><b>Project Supervisor</b><br/>Yogananda Sir', ParagraphStyle('sR', fontName='Times-Roman', fontSize=11.5, leading=16, alignment=TA_RIGHT))
    sig_tbl = Table([[sig_left, sig_right]], colWidths=[CONTENT_W * 0.55, CONTENT_W * 0.45])
    sig_tbl.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 0), ('RIGHTPADDING', (0, 0), (-1, -1), 0)]))
    story.append(sig_tbl)
    story.append(PageBreak())

    # =========================================================================
    # 4. ACKNOWLEDGEMENT (Matches Page 4 Reference Style)
    # =========================================================================
    ack_h = ParagraphStyle('AckH', fontName='Times-Bold', fontSize=15.5, leading=22, alignment=TA_CENTER, spaceAfter=24)
    story.append(Spacer(1, 0.20 * inch))
    story.append(Paragraph('ACKNOWLEDGEMENT', ack_h))
    story.append(Paragraph(
        'With candor and pleasure we take this opportunity to express our sincere gratitude and deepest '
        'obligation to our esteemed project guide, <b>Yogananda Sir</b>. It is because of his able guidance, '
        'constructive technical reviews, and continuous encouragement that it became possible for us to '
        'design and complete this Major Project entitled <b>“CrewX – A Skill-Based Team Formation and '
        'Collaboration Platform for Technical Competitions”</b>.',
        decl_body,
    ))
    story.append(Paragraph(
        'We extend our respectful thanks to the Head of Department and faculty members of the <b>School of '
        'Computer Applications, JECRC University, Jaipur</b>, as well as the staff members of the computer '
        'center who generously provided laboratory infrastructure and technical assistance throughout the project.',
        decl_body,
    ))
    story.append(Paragraph(
        'Finally, we gratefully acknowledge the constant support, patience, and encouragement of our parents, '
        'families, and classmates, without whose moral backing this academic milestone would not have been realized.',
        decl_body,
    ))
    story.append(Spacer(1, 0.45 * inch))
    story.append(Paragraph('<b>Thank You!</b>', ParagraphStyle('TY', fontName='Times-Bold', fontSize=12.5, leading=18, spaceAfter=18)))
    story.append(Paragraph('<b>Ashmi Sharma</b> (24BCAN0127)<br/><b>Tejal Sharma</b> (24BCAN0350)', decl_meta))
    story.append(PageBreak())

    # =========================================================================
    # 5. TABLE OF CONTENTS (Automatic Multi-Pass TOC)
    # =========================================================================
    story.append(Paragraph('Table Of Content', styles['toc_title']))
    toc = TableOfContents()
    toc.dotsMinLevel = 0
    toc.levelStyles = [styles['toc_1'], styles['toc_2'], styles['toc_3']]
    story.append(toc)

    # Switch to MainBody Arabic numbering starting at Chapter 1
    story.append(SetChapterAction('1. Problem Definition'))
    story.append(NextPageTemplate('MainBody'))
    story.append(PageBreak())
    return story


def render_body_story(builder: DocBuilder, styles):
    story = []
    for node in builder.nodes:
        if isinstance(node, ChapterNode):
            if story:
                story.append(SetChapterAction(f'{node.number}. {node.title}'))
                story.append(PageBreak())
            story.append(Paragraph(f'CHAPTER {node.number}', styles['chapter_label']))
            story.append(Paragraph(f'{node.number}. {node.title}', styles['chapter_title']))
        elif isinstance(node, SectionNode):
            if node.level == 2:
                story.append(Paragraph(f'{node.code} {html.escape(node.title)}', styles['h2']))
            elif node.level == 3:
                story.append(Paragraph(f'{node.code} {html.escape(node.title)}', styles['h3']))
            else:
                story.append(Paragraph(html.escape(node.title), styles['h4']))
        elif isinstance(node, ParagraphNode):
            story.append(Paragraph(md_to_rml(node.text), styles['body']))
        elif isinstance(node, BulletListNode):
            for item in node.items:
                story.append(Paragraph(f'&#8226;&nbsp;&nbsp;{md_to_rml(item)}', styles['bullet']))
            story.append(Spacer(1, 4))
        elif isinstance(node, TableNode):
            story.append(Paragraph(html.escape(node.caption), styles['table_caption']))
            pcts = node.col_widths_pct or [100.0 / len(node.headers)] * len(node.headers)
            col_w = [CONTENT_W * (p / 100.0) for p in pcts]
            tbl_data = [[Paragraph(md_to_rml(h), styles['th']) for h in node.headers]]
            for row in node.rows:
                tbl_data.append([Paragraph(md_to_rml(str(c)), styles['td']) for c in row])
            tbl = Table(tbl_data, colWidths=col_w, repeatRows=1)
            tbl.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), NAVY),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, ALT_ROW]),
                ('GRID', (0, 0), (-1, -1), 0.55, BORDER),
                ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                ('TOPPADDING', (0, 0), (-1, -1), 5),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
                ('LEFTPADDING', (0, 0), (-1, -1), 6),
                ('RIGHTPADDING', (0, 0), (-1, -1), 6),
            ]))
            story.append(tbl)
            story.append(Spacer(1, 8))
        elif isinstance(node, FigureNode):
            img_path = DIAG_DIR / node.filename
            if not img_path.exists():
                img_path = SCREENSHOT_DIR / node.filename
            if not img_path.exists():
                raise FileNotFoundError(f'Missing figure image: {node.filename}')
            if img_path.exists():
                with PILImage.open(img_path) as im:
                    iw, ih = im.size
                target_w = min(node.width_in * inch, CONTENT_W)
                target_h = target_w * (ih / iw)
                if target_h > 6.6 * inch:
                    target_h = 6.6 * inch
                    target_w = target_h * (iw / ih)
                img = Image(str(img_path), width=target_w, height=target_h)
                img.hAlign = 'CENTER'
                story.append(KeepTogether([
                    Spacer(1, 4),
                    img,
                    Paragraph(html.escape(node.caption), styles['caption']),
                ]))
        elif isinstance(node, CalloutNode):
            c_tbl = Table([
                [Paragraph(html.escape(node.title), styles['callout_title'])],
                [Paragraph(md_to_rml(node.body), styles['callout_body'])],
            ], colWidths=[CONTENT_W])
            c_tbl.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, -1), CALLOUT_BG),
                ('BOX', (0, 0), (-1, -1), 0.9, BLUE),
                ('LINEBEFORE', (0, 0), (0, -1), 3.0, BLUE),
                ('TOPPADDING', (0, 0), (-1, -1), 6),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
                ('LEFTPADDING', (0, 0), (-1, -1), 10),
                ('RIGHTPADDING', (0, 0), (-1, -1), 10),
            ]))
            story.append(KeepTogether([Spacer(1, 4), c_tbl, Spacer(1, 8)]))
        elif isinstance(node, CodeBlockNode):
            story.append(Paragraph(html.escape(node.title), styles['code_title']))
            raw_lines = node.code.splitlines()
            lines = []
            for raw in raw_lines:
                if len(raw) <= 92:
                    lines.append(raw)
                else:
                    while len(raw) > 92:
                        split_at = raw.rfind(' ', 0, 92)
                        if split_at <= 20:
                            split_at = 92
                        lines.append(raw[:split_at])
                        raw = '    ' + raw[split_at:].lstrip()
                    if raw:
                        lines.append(raw)
            wrapped_rows = []
            for ln in lines:
                txt = html.escape(ln) if ln.strip() else '&nbsp;'
                txt = txt.replace('  ', '&nbsp;&nbsp;')
                wrapped_rows.append([Paragraph(txt, styles['code_line'])])
            code_tbl = Table(wrapped_rows, colWidths=[CONTENT_W])
            code_tbl.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, -1), CODE_BG),
                ('BOX', (0, 0), (-1, -1), 0.7, BORDER),
                ('LINEBEFORE', (0, 0), (0, -1), 2.5, NAVY),
                ('TOPPADDING', (0, 0), (-1, -1), 1.5),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 1.5),
                ('LEFTPADDING', (0, 0), (-1, -1), 6),
                ('RIGHTPADDING', (0, 0), (-1, -1), 6),
            ]))
            story.append(code_tbl)
            story.append(Spacer(1, 8))
    return story


def generate_pdf(builder: DocBuilder):
    styles = build_styles()
    doc = CrewXDocTemplate(
        str(OUT_PDF),
        pagesize=A4,
        title='CrewX – Major Project Report',
        author='Ashmi Sharma & Tejal Sharma',
    )
    story = build_prelim_story(styles) + render_body_story(builder, styles)
    doc.multiBuild(story, maxPasses=4)
    print(f'Generated PDF: {OUT_PDF} (total PDF pages: {doc.page})')
    return OUT_PDF, doc.page
