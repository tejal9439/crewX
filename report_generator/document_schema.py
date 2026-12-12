"""Structured document AST primitives shared by PDF and DOCX builders."""
from dataclasses import dataclass, field
from typing import List, Optional


@dataclass
class Node:
    pass


@dataclass
class ChapterNode(Node):
    number: int
    title: str


@dataclass
class SectionNode(Node):
    code: str
    title: str
    level: int = 2  # 2 -> 1.1, 3 -> 3.1.1, 4 -> sub-heading (not in TOC)


@dataclass
class ParagraphNode(Node):
    text: str


@dataclass
class BulletListNode(Node):
    items: List[str]


@dataclass
class TableNode(Node):
    caption: str
    headers: List[str]
    rows: List[List[str]]
    col_widths_pct: Optional[List[float]] = None


@dataclass
class FigureNode(Node):
    filename: str
    caption: str
    width_in: float = 5.9


@dataclass
class CodeBlockNode(Node):
    title: str
    language: str
    code: str


@dataclass
class CalloutNode(Node):
    title: str
    body: str


class DocBuilder:
    def __init__(self):
        self.nodes: List[Node] = []

    def chapter(self, number: int, title: str):
        self.nodes.append(ChapterNode(number=number, title=title))

    def sec2(self, code: str, title: str):
        self.nodes.append(SectionNode(code=code, title=title, level=2))

    def sec3(self, code: str, title: str):
        self.nodes.append(SectionNode(code=code, title=title, level=3))

    def sec4(self, title: str):
        self.nodes.append(SectionNode(code='', title=title, level=4))

    def p(self, text: str):
        self.nodes.append(ParagraphNode(text=text.strip()))

    def paras(self, *texts: str):
        for t in texts:
            self.p(t)

    def bullets(self, items: List[str]):
        self.nodes.append(BulletListNode(items=[i.strip() for i in items]))

    def table(self, caption: str, headers: List[str], rows: List[List[str]], col_widths_pct=None):
        self.nodes.append(
            TableNode(caption=caption, headers=headers, rows=rows, col_widths_pct=col_widths_pct)
        )

    def fig(self, filename: str, caption: str, width_in: float = 5.9):
        self.nodes.append(FigureNode(filename=filename, caption=caption, width_in=width_in))

    def code(self, title: str, language: str, code_text: str):
        self.nodes.append(CodeBlockNode(title=title, language=language, code=code_text.rstrip()))

    def callout(self, title: str, body: str):
        self.nodes.append(CalloutNode(title=title, body=body.strip()))
