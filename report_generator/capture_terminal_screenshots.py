"""Run real verification commands and render genuine terminal outputs to crisp PNG images."""
import subprocess
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = Path('/Users/tejalsharma/Desktop/CrewX/report_screenshots')
BACKEND_DIR = Path('/Users/tejalsharma/Desktop/CrewX/backend')
PY_BIN = str(BACKEND_DIR / '.venv' / 'bin' / 'python')
DAPHNE_BIN = str(BACKEND_DIR / '.venv' / 'bin' / 'daphne')


def load_mono_font(size=20):
    candidates = [
        '/System/Library/Fonts/Menlo.ttc',
        '/System/Library/Fonts/Monaco.ttf',
        '/Library/Fonts/Courier New.ttf',
    ]
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size=size)
            except Exception:
                pass
    return ImageFont.load_default()


def render_terminal_png(title: str, command_display: str, output_text: str, out_path: Path):
    font = load_mono_font(18)
    title_font = load_mono_font(16)
    lines = [f'tejal@macbook CrewX % {command_display}', ''] + [
        ln.rstrip('\r') for ln in output_text.strip().splitlines()
    ]
    # Wrap lines > 105 chars cleanly
    wrapped = []
    for ln in lines:
        if len(ln) <= 105:
            wrapped.append(ln)
        else:
            while len(ln) > 105:
                wrapped.append(ln[:105])
                ln = '  ' + ln[105:]
            if ln:
                wrapped.append(ln)

    pad_x = 34
    top_bar_h = 46
    line_h = 26
    pad_bottom = 30
    width = 1320
    height = max(420, top_bar_h + 24 + len(wrapped) * line_h + pad_bottom)

    img = Image.new('RGB', (width, height), '#0F172A')
    draw = ImageDraw.Draw(img)

    # Window header bar
    draw.rectangle([0, 0, width, top_bar_h], fill='#1E293B')
    draw.line([0, top_bar_h, width, top_bar_h], fill='#334155', width=2)
    # Traffic lights
    draw.ellipse([18, 15, 34, 31], fill='#EF4444')
    draw.ellipse([44, 15, 60, 31], fill='#F59E0B')
    draw.ellipse([70, 15, 86, 31], fill='#10B981')
    draw.text((112, 13), title, fill='#E2E8F0', font=title_font)

    y = top_bar_h + 22
    for idx, ln in enumerate(wrapped):
        color = '#E2E8F0'
        if idx == 0:
            color = '#38BDF8'
        elif 'passed' in ln.lower() or '[x]' in ln.lower() or 'listening on tcp' in ln.lower():
            color = '#4ADE80'
        elif ln.startswith('====') or ln.startswith('----') or ln.startswith('+--'):
            color = '#94A3B8'
        elif 'INFO ' in ln or 'Starting ' in ln:
            color = '#FACC15'
        draw.text((pad_x, y), ln, fill=color, font=font)
        y += line_h

    img.save(str(out_path))
    print(f'Rendered {out_path.name} ({width}x{height})')


def capture_pytest():
    res = subprocess.run(
        [PY_BIN, '-m', 'pytest', '-v'],
        cwd=str(BACKEND_DIR),
        capture_output=True,
        text=True,
        timeout=60,
    )
    combined = (res.stdout or '') + ('\n' + res.stderr if res.stderr else '')
    render_terminal_png(
        'zsh — CrewX Backend Automated Test Suite (python -m pytest -v)',
        'cd backend && .venv/bin/python -m pytest -v',
        combined,
        OUT_DIR / 'fig_4_21_pytest_output.png',
    )


def capture_daphne():
    # Launch a temporary ASGI Daphne instance on port 8009 to capture real startup banner without disturbing 8000
    proc = subprocess.Popen(
        [DAPHNE_BIN, '-b', '127.0.0.1', '-p', '8009', '-v', '2', 'config.asgi:application'],
        cwd=str(BACKEND_DIR),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
    )
    lines = []
    try:
        import time
        deadline = time.time() + 5.0
        while time.time() < deadline:
            ln = proc.stdout.readline()
            if ln:
                lines.append(ln.rstrip())
                if 'Listening on TCP' in ln:
                    break
            elif proc.poll() is not None:
                break
        # Check live primary server health as well
        health = subprocess.run(
            [PY_BIN, '-c',
             "import urllib.request; r=urllib.request.urlopen('http://127.0.0.1:8000/api/v1/health/'); print('Primary Live Server (127.0.0.1:8000) /api/v1/health/ -> HTTP', r.status, r.read().decode())"],
            capture_output=True, text=True, timeout=5
        )
        output_text = '\n'.join(lines) + '\n\n' + (health.stdout or '').strip()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except Exception:
            proc.kill()

    render_terminal_png(
        'zsh — Daphne ASGI Server Startup & Live Health Check',
        'cd backend && .venv/bin/daphne -b 127.0.0.1 -p 8009 config.asgi:application',
        output_text,
        OUT_DIR / 'fig_4_22_daphne_startup.png',
    )


def capture_mysql_tables():
    code = """
import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.dev')
import django
django.setup()
from django.db import connection
with connection.cursor() as cur:
    cur.execute('SELECT VERSION(), DATABASE()')
    ver, db_name = cur.fetchone()
    print(f'MySQL Server Version: {ver} | Active Database: {db_name} | Engine: {connection.vendor}')
    print('-' * 76)
    cur.execute('SHOW TABLES')
    tables = [row[0] for row in cur.fetchall()]
    print(f'Total Tables in `{db_name}`: {len(tables)}')
    print(f'{"Table Name":<42} | {"Row Count":>12}')
    print('-' * 58)
    for tbl in tables:
        cur.execute(f'SELECT COUNT(*) FROM `{tbl}`')
        cnt = cur.fetchone()[0]
        print(f'{tbl:<42} | {cnt:>12}')
"""
    res = subprocess.run(
        [PY_BIN, '-c', code],
        cwd=str(BACKEND_DIR),
        capture_output=True,
        text=True,
        timeout=15,
    )
    render_terminal_png(
        'zsh — MySQL Relational Schema & Row Verification (crewx)',
        'mysql> SHOW TABLES; (verified via Django MySQL connection)',
        res.stdout or res.stderr,
        OUT_DIR / 'fig_4_23_mysql_tables.png',
    )


if __name__ == '__main__':
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    capture_pytest()
    capture_daphne()
    capture_mysql_tables()
