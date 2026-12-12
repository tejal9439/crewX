"""Clean shared Matplotlib primitives for crisp 300 DPI academic diagrams."""
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Circle, Polygon

DIAG_DIR = Path(__file__).resolve().parent / 'diagrams'
DIAG_DIR.mkdir(parents=True, exist_ok=True)

NAVY = '#1e293b'
BLUE = '#1d4ed8'
LIGHT_BLUE = '#eff6ff'
TEAL = '#0f766e'
LIGHT_TEAL = '#f0fdfa'
AMBER = '#b45309'
LIGHT_AMBER = '#fffbeb'
PURPLE = '#6d28d9'
LIGHT_PURPLE = '#f5f3ff'
SLATE = '#475569'
BORDER = '#334155'
BG_GRAY = '#f8fafc'


def new_canvas(figsize=(11, 6.8), xlim=(0, 100), ylim=(0, 62), title=''):
    fig, ax = plt.subplots(figsize=figsize, dpi=300)
    ax.set_xlim(*xlim)
    ax.set_ylim(*ylim)
    ax.axis('off')
    fig.patch.set_facecolor('white')
    ax.set_facecolor('white')
    if title:
        ax.text(
            (xlim[0] + xlim[1]) / 2,
            ylim[1] - 2.0,
            title,
            ha='center',
            va='top',
            fontsize=13,
            fontweight='bold',
            color=NAVY,
            family='serif',
        )
    return fig, ax


def draw_box(
    ax,
    x,
    y,
    w,
    h,
    text,
    subtext='',
    facecolor=LIGHT_BLUE,
    edgecolor=BLUE,
    text_color=NAVY,
    fontsize=9,
    sub_fontsize=7.5,
    bold=True,
    rounded=True,
    lw=1.5,
    header=None,
    header_color=NAVY,
):
    pad = 0.35 if rounded else 0.0
    boxstyle = f'round,pad={pad},rounding_size=1.0' if rounded else 'square,pad=0.0'
    patch = FancyBboxPatch(
        (x, y),
        w,
        h,
        boxstyle=boxstyle,
        facecolor=facecolor,
        edgecolor=edgecolor,
        linewidth=lw,
        zorder=3,
    )
    ax.add_patch(patch)

    if header:
        hh = min(3.2, h * 0.28)
        hp = FancyBboxPatch(
            (x, y + h - hh),
            w,
            hh,
            boxstyle='square,pad=0.0',
            facecolor=header_color,
            edgecolor=edgecolor,
            linewidth=lw,
            zorder=4,
        )
        ax.add_patch(hp)
        ax.text(
            x + w / 2,
            y + h - hh / 2,
            header,
            ha='center',
            va='center',
            fontsize=fontsize,
            fontweight='bold',
            color='white',
            family='serif',
            zorder=5,
        )
        ax.text(
            x + w / 2,
            y + (h - hh) / 2,
            text,
            ha='center',
            va='center',
            fontsize=sub_fontsize,
            color=text_color,
            family='serif',
            linespacing=1.28,
            zorder=5,
        )
        return

    if subtext:
        ax.text(
            x + w / 2,
            y + h * 0.62,
            text,
            ha='center',
            va='center',
            fontsize=fontsize,
            fontweight='bold' if bold else 'normal',
            color=text_color,
            family='serif',
            zorder=5,
        )
        ax.text(
            x + w / 2,
            y + h * 0.30,
            subtext,
            ha='center',
            va='center',
            fontsize=sub_fontsize,
            color=SLATE,
            family='serif',
            linespacing=1.2,
            zorder=5,
        )
    else:
        ax.text(
            x + w / 2,
            y + h / 2,
            text,
            ha='center',
            va='center',
            fontsize=fontsize,
            fontweight='bold' if bold else 'normal',
            color=text_color,
            family='serif',
            linespacing=1.25,
            zorder=5,
        )


def draw_diamond(ax, cx, cy, w, h, text, facecolor=LIGHT_AMBER, edgecolor=AMBER, fontsize=8.5):
    pts = [
        (cx, cy + h / 2),
        (cx + w / 2, cy),
        (cx, cy - h / 2),
        (cx - w / 2, cy),
    ]
    poly = Polygon(pts, closed=True, facecolor=facecolor, edgecolor=edgecolor, linewidth=1.5, zorder=3)
    ax.add_patch(poly)
    ax.text(
        cx,
        cy,
        text,
        ha='center',
        va='center',
        fontsize=fontsize,
        fontweight='bold',
        color=NAVY,
        family='serif',
        linespacing=1.2,
        zorder=5,
    )


def draw_circle_node(ax, cx, cy, r, text, facecolor=LIGHT_BLUE, edgecolor=BLUE, fontsize=8.5):
    circ = Circle((cx, cy), r, facecolor=facecolor, edgecolor=edgecolor, linewidth=1.7, zorder=3)
    ax.add_patch(circ)
    ax.text(
        cx,
        cy,
        text,
        ha='center',
        va='center',
        fontsize=fontsize,
        fontweight='bold',
        color=NAVY,
        family='serif',
        linespacing=1.2,
        zorder=5,
    )


def draw_datastore(ax, x, y, w, h, ds_id, label, facecolor='#f1f5f9', edgecolor=NAVY, fontsize=8):
    # Open-ended DFD datastore rectangle (closed top, bottom, left; double bar on left)
    ax.plot([x, x + w], [y + h, y + h], color=edgecolor, lw=1.4, zorder=4)
    ax.plot([x, x + w], [y, y], color=edgecolor, lw=1.4, zorder=4)
    ax.plot([x, x], [y, y + h], color=edgecolor, lw=1.4, zorder=4)
    ax.plot([x + 3.2, x + 3.2], [y, y + h], color=edgecolor, lw=1.4, zorder=4)
    rect = FancyBboxPatch(
        (x, y), w, h, boxstyle='square,pad=0', facecolor=facecolor, edgecolor='none', zorder=2
    )
    ax.add_patch(rect)
    ax.text(x + 1.6, y + h / 2, ds_id, ha='center', va='center', fontsize=fontsize - 0.5, fontweight='bold', color=edgecolor, family='serif', zorder=5)
    ax.text(x + 3.2 + (w - 3.2) / 2, y + h / 2, label, ha='center', va='center', fontsize=fontsize, fontweight='bold', color=NAVY, family='serif', zorder=5)


def draw_arrow(
    ax,
    x1,
    y1,
    x2,
    y2,
    label='',
    label_pos=0.5,
    label_offset=(0, 1.2),
    color=BORDER,
    lw=1.25,
    style='-|>',
    dashed=False,
    rad=0.0,
    fontsize=7.2,
):
    ls = '--' if dashed else '-'
    conn = f'arc3,rad={rad}' if rad else 'arc3,rad=0'
    ax.annotate(
        '',
        xy=(x2, y2),
        xytext=(x1, y1),
        arrowprops=dict(
            arrowstyle=style,
            color=color,
            lw=lw,
            linestyle=ls,
            connectionstyle=conn,
            shrinkA=0,
            shrinkB=0,
        ),
        zorder=4,
    )
    if label:
        mx = x1 + (x2 - x1) * label_pos + label_offset[0]
        my = y1 + (y2 - y1) * label_pos + label_offset[1]
        ax.text(
            mx,
            my,
            label,
            ha='center',
            va='center',
            fontsize=fontsize,
            color=NAVY,
            family='serif',
            bbox=dict(boxstyle='round,pad=0.18', facecolor='white', edgecolor='none', alpha=0.92),
            zorder=6,
        )


def save_fig(fig, filename):
    out = DIAG_DIR / filename
    fig.savefig(out, dpi=300, bbox_inches='tight', pad_inches=0.18, facecolor='white')
    plt.close(fig)
    return out
