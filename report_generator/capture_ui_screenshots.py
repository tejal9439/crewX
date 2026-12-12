"""Capture real Playwright screenshots of CrewX frontend and Swagger API docs."""
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT_DIR = Path('/Users/tejalsharma/Desktop/CrewX/report_screenshots')
CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
FE_BASE = 'http://localhost:3002'
API_DOCS_URL = 'http://127.0.0.1:8000/api/docs/'

EMAIL_1 = 'tejal@crewx.app'
PASS_1 = 'hackathon2026'
EMAIL_2 = 'ananya.iyer@nitt.edu'
PASS_2 = 'hackathon2026'


def settle(page, wait_ms=900):
    try:
        page.wait_for_load_state('networkidle', timeout=8000)
    except Exception:
        pass
    page.wait_for_timeout(wait_ms)


def login_via_ui(page, email: str, password: str):
    page.goto(f'{FE_BASE}/login', wait_until='domcontentloaded')
    settle(page, 600)
    page.locator('input[type="email"]').fill(email)
    page.locator('input[type="password"]').fill(password)
    page.get_by_role('button', name='Sign In').click()
    page.wait_for_url('**/dashboard', timeout=12000)
    settle(page, 1200)


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=CHROME_BIN,
            headless=True,
            args=['--no-sandbox', '--disable-gpu'],
        )
        ctx1 = browser.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=2)
        page = ctx1.new_page()

        # 1. Public Landing Page (/home)
        page.goto(f'{FE_BASE}/home', wait_until='domcontentloaded')
        settle(page, 1200)
        page.screenshot(path=str(OUT_DIR / 'fig_3_3_home_landing.png'))
        print('Saved fig_3_3_home_landing.png')

        # 2. Registration Page (/register) - pre-filled sample display (masked password, no secrets)
        page.goto(f'{FE_BASE}/register', wait_until='domcontentloaded')
        settle(page, 800)
        page.locator('input[placeholder*="Tejal Sharma"]').fill('Aarav Student')
        page.locator('input[type="email"]').fill('aarav.demo@jecrcu.edu.in')
        page.locator('input[placeholder*="Bangalore University"]').fill('JECRC University, Jaipur')
        page.screenshot(path=str(OUT_DIR / 'fig_4_4_register.png'))
        print('Saved fig_4_4_register.png')

        # 3. Login Page (/login) before entering credentials
        page.goto(f'{FE_BASE}/login', wait_until='domcontentloaded')
        settle(page, 800)
        page.screenshot(path=str(OUT_DIR / 'fig_4_5_login.png'))
        print('Saved fig_4_5_login.png')

        # Log in as tejal@crewx.app
        login_via_ui(page, EMAIL_1, PASS_1)
        page.wait_for_selector('text=Tejal Sharma', timeout=10000)
        settle(page, 1000)
        page.screenshot(path=str(OUT_DIR / 'fig_4_6_dashboard.png'))
        print('Saved fig_4_6_dashboard.png')

        # 4. My Profile
        page.goto(f'{FE_BASE}/profile', wait_until='domcontentloaded')
        page.wait_for_selector('text=Tejal Sharma', timeout=10000)
        settle(page, 1000)
        page.screenshot(path=str(OUT_DIR / 'fig_4_7_profile.png'))
        print('Saved fig_4_7_profile.png')

        # 5. Browse Competitions
        page.goto(f'{FE_BASE}/competitions', wait_until='domcontentloaded')
        page.wait_for_selector('text=Smart India Hackathon', timeout=10000)
        settle(page, 1000)
        page.screenshot(path=str(OUT_DIR / 'fig_4_8_competitions.png'))
        print('Saved fig_4_8_competitions.png')

        # 6. Competition Details
        page.goto(f'{FE_BASE}/competitions/sih-2026', wait_until='domcontentloaded')
        page.wait_for_selector('text=Smart India Hackathon', timeout=10000)
        settle(page, 1000)
        page.screenshot(path=str(OUT_DIR / 'fig_4_9_competition_detail.png'))
        print('Saved fig_4_9_competition_detail.png')

        # 7. Find Teammates
        page.goto(f'{FE_BASE}/teammates', wait_until='domcontentloaded')
        settle(page, 1400)
        page.screenshot(path=str(OUT_DIR / 'fig_4_10_find_teammates.png'))
        print('Saved fig_4_10_find_teammates.png')

        # 8. Recommended / Synergy Matching
        page.goto(f'{FE_BASE}/recommended', wait_until='domcontentloaded')
        settle(page, 1400)
        page.screenshot(path=str(OUT_DIR / 'fig_4_11_recommended.png'))
        print('Saved fig_4_11_recommended.png')

        # 9. Create Team
        page.goto(f'{FE_BASE}/teams/create', wait_until='domcontentloaded')
        settle(page, 1000)
        page.screenshot(path=str(OUT_DIR / 'fig_4_12_create_team.png'))
        print('Saved fig_4_12_create_team.png')

        # 10. My Teams & SIH Quota Tracker (select ByteForce Alpha with 5/6 members & SIH quota)
        page.goto(f'{FE_BASE}/teams', wait_until='domcontentloaded')
        page.wait_for_selector('option:has-text("ByteForce Alpha")', state='attached', timeout=10000)
        page.locator('select').first.select_option(value='1')
        settle(page, 1400)
        page.screenshot(path=str(OUT_DIR / 'fig_4_13_my_teams.png'))
        print('Saved fig_4_13_my_teams.png')

        # 11. Live Two-User Team Chat over WebSockets (keep activeSquad=ByteForce Alpha via link click)
        page.locator('a[href="/teams/chat"]').first.click()
        page.wait_for_selector('text=ByteForce Alpha', timeout=10000)
        settle(page, 1400)

        ctx2 = browser.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=2)
        page2 = ctx2.new_page()
        login_via_ui(page2, EMAIL_2, PASS_2)
        page2.goto(f'{FE_BASE}/teams', wait_until='domcontentloaded')
        page2.wait_for_selector('option:has-text("ByteForce Alpha")', state='attached', timeout=10000)
        page2.locator('select').first.select_option(value='1')
        settle(page2, 700)
        page2.locator('a[href="/teams/chat"]').first.click()
        page2.wait_for_selector('text=ByteForce Alpha', timeout=10000)
        settle(page2, 1400)
        chat_input = page2.locator('input[placeholder*="Type a team message"]').first
        if chat_input.count() > 0:
            live_msg = 'ByteForce Alpha REST API + WebSocket integration verified for final demo!'
            chat_input.fill(live_msg)
            page2.get_by_role('button', name='Send', exact=True).click()
            page.wait_for_selector(f'text={live_msg}', state='attached', timeout=10000)
            settle(page, 800)

        page.screenshot(path=str(OUT_DIR / 'fig_4_14_team_chat.png'))
        ctx2.close()
        print('Saved fig_4_14_team_chat.png')

        # 12. Sprint Kanban Task Board (keep activeSquad=ByteForce Alpha via link click)
        page.locator('a[href="/teams/tasks"]').first.click()
        page.wait_for_selector('text=BYTEFORCE ALPHA SPRINT BOARD', timeout=10000)
        settle(page, 1400)
        page.screenshot(path=str(OUT_DIR / 'fig_4_15_kanban_tasks.png'))
        print('Saved fig_4_15_kanban_tasks.png')

        # 13. Notifications Center
        page.goto(f'{FE_BASE}/notifications', wait_until='domcontentloaded')
        settle(page, 1200)
        page.screenshot(path=str(OUT_DIR / 'fig_4_16_notifications.png'))
        print('Saved fig_4_16_notifications.png')

        # 14. Peer Ratings & Reputation Score
        page.goto(f'{FE_BASE}/reputation', wait_until='domcontentloaded')
        settle(page, 1200)
        page.screenshot(path=str(OUT_DIR / 'fig_4_17_reputation.png'))
        print('Saved fig_4_17_reputation.png')

        # 15. Participation History & Portfolio Export
        page.goto(f'{FE_BASE}/history', wait_until='domcontentloaded')
        settle(page, 1200)
        page.screenshot(path=str(OUT_DIR / 'fig_4_18_history.png'))
        print('Saved fig_4_18_history.png')

        # 16. Contact Dispatch Portal
        page.goto(f'{FE_BASE}/contact', wait_until='domcontentloaded')
        settle(page, 900)
        page.screenshot(path=str(OUT_DIR / 'fig_4_19_contact.png'))
        print('Saved fig_4_19_contact.png')

        # 17. Interactive Swagger / OpenAPI Documentation
        page.goto(API_DOCS_URL, wait_until='domcontentloaded')
        page.wait_for_selector('.swagger-ui .opblock-tag-section', timeout=12000)
        settle(page, 1000)
        page.screenshot(path=str(OUT_DIR / 'fig_4_20_swagger_docs.png'))
        print('Saved fig_4_20_swagger_docs.png')

        ctx1.close()
        browser.close()


if __name__ == '__main__':
    main()
