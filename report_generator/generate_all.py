"""Orchestrate full generation of CrewX Major Project Report PDF & DOCX."""
from document_schema import DocBuilder
from content_ch1_to_3 import add_chapter_1_to_3
from content_ch4_5 import add_chapter_4_5
from content_ch6_to_8 import add_chapter_6_to_8
from build_pdf import generate_pdf
from build_docx import generate_docx


def build_all():
    builder = DocBuilder()
    add_chapter_1_to_3(builder)
    add_chapter_4_5(builder)
    add_chapter_6_to_8(builder)

    pdf_path, pdf_pages = generate_pdf(builder)
    docx_path = generate_docx(builder)
    print(f'DONE! PDF ({pdf_pages} pages): {pdf_path} | DOCX: {docx_path}')


if __name__ == '__main__':
    build_all()
