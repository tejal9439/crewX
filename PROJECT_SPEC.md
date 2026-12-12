ROLE
You are a senior front-end engineer and UI/UX designer. Build the complete, production-quality front end for "CrewX: Skill-Based Team Formation and Collaboration Platform for Technical Competitions" as a multi-file React project. It must run with `npm install && npm run dev`.

TECH STACK
React 18 + Vite, React Router v6, Tailwind CSS (with CSS variables for theming), Framer Motion for animation, Lucide icons, Zustand for state, Axios for the API layer, and a native WebSocket wrapper for chat. The back end (Django REST Framework + Django Channels + MySQL) is built separately, so use mock data now and keep API calls isolated in /src/services so they can be swapped for real endpoints.

SIGNATURE CONCEPT: THE ROOM HOME PAGE
The landing page is an illustrated top-down view of a student's workspace: a wooden desk in a warm room, with a laptop, coffee mug, sticky notes, pens, and scattered papers and folders. Each object is a clickable, animated link:
- Tagline sheet at the center: "Build Complementary Teams. Dominate Hackathons Together." with the Find Teammates and Browse Events buttons
- Pinned flyers → Browse Competitions (with live "Closing Soon" tags)
- Skill cards fanned out like playing cards → Skill-Based Discovery
- Laptop screen showing a mini Kanban → Real-Time Workspace
- Trophy and certificate → Crew Score and History
- Notebook → About; envelope → Contact Us; ID card → Login/Register
Papers should float and tilt on hover, lift with a shadow, and shuffle slightly on scroll (parallax). Use SVG/CSS illustration only, with no external image dependencies. Include a mobile layout where the desk becomes a vertically scrolling stack of pages. Add a reduced-motion fallback.

THEMING: EVERY INTERFACE HAS ITS OWN VIBRANT COLOUR IDENTITY
Define a shared design system (spacing, radius, typography, dark base surface) and a per-page accent palette injected via CSS variables:
- Home: warm amber, coral and wood tones
- About: teal and mint
- Browse Competitions: electric blue and cyan
- Competition Details: indigo and violet
- Register: lime and emerald
- Login: magenta and pink
- Contact Us: orange and sunflower
- Dashboard: deep purple with neon cyan highlights
- My Profile: rose and peach
- Find Teammates: sky blue and aqua
- Recommended: gold and fuchsia (synergy % rings)
- Create Team: green and yellow
- My Teams: royal blue and orange
- Team Chat: violet and mint (message bubbles)
- Team Tasks: Kanban columns in red/amber/green
- Notifications: red-orange alert accents
- Ratings and Score: gold stars with purple
- History: copper and teal timeline
Keep contrast WCAG AA. Make the palettes vibrant but consistent in layout, so the app feels like one product.

PAGES TO BUILD (18)
1 Home (room), 2 About, 3 Browse Competitions (search, category/team-size/sort filters, pagination, Open/Closing Soon badges), 4 Competition Details (guest sign-in banner, Find Teammates, Create a Team), 5 Register (validation, max 5 skills), 6 Login (show password, remember me, GitHub/University ID), 7 Contact Us, 8 Dashboard (summary cards, active squads with progress, top matches, sprint table), 9 My Profile (availability toggle, skills with proficiency, add/remove), 10 Find Teammates (skill/role/experience/availability filters, Invite to Squad), 11 Recommended (synergy %, "Why this match", matching skills), 12 Create Team (join policy, required roles, quota guidelines), 13 My Teams (roster, vacant roles, accept/decline requests, quota tracker such as the Smart India Hackathon 6 members + 1 female rule), 14 Team Chat (WebSocket-ready, online members), 15 Team Tasks (drag-and-drop Kanban with priority, assignee, deadline, Add Task modal), 16 Notifications (tabs, actionable buttons, Mark All as Read), 17 Ratings and Score (trait bars, delivery reliability, rate-a-teammate modal), 18 History (stats, timeline, Export Portfolio PDF button).
Public pages use a top navbar. Logged-in pages use a sidebar layout. Add protected routes (guests can browse but not invite or join), a 404 page, and loading and empty states.

FOLDER STRUCTURE
src/
  assets/ (svg illustrations, fonts)
  components/ (common/, layout/, room/, cards/, kanban/, chat/, charts/)
  pages/ (public/, auth/, dashboard/, teams/, profile/, reputation/)
  routes/ (AppRoutes.jsx, ProtectedRoute.jsx)
  services/ (api.js, authService.js, teamService.js, chatSocket.js)
  store/ (authStore.js, teamStore.js, notificationStore.js)
  hooks/  utils/  data/ (mock JSON)  styles/ (theme.css, tokens.css)
Also provide README.md, .env.example, and package.json.

QUALITY REQUIREMENTS
Responsive (mobile, tablet, desktop), accessible (keyboard navigation, aria labels, focus states), reusable components, no inline-style clutter, clean comments, and realistic mock data (Smart India Hackathon 2026, etc.). Implement the synergy-score calculation as a utility function in /utils for the matching display.

OUTPUT
First print the full file tree, then give every file's complete code, one file at a time, with no placeholders or "rest of code here". End with run instructions and a list of where to plug in the real Django API endpoints.


Design update. CrewX now uses a "retro desktop OS" visual language inspired by Y2K / Windows 98 / MSN Messenger aesthetics, layered on the existing room concept. Keep the per-page accent palettes and dark/warm base from before, but every page is now presented inside retro windows.

Build these reusable components (complete code, in components/common and components/retro):

1. RetroWindow: props {title, accent, tabLabel, address, children, status}. Has a tab-style title, three coloured dots (close/minimise/maximise, working on desktop), an address bar showing a fake URL like crewx.app/teams, a thick dark outline, an offset coloured drop-shadow block behind it, and a footer "Loading..." strip made of small segments.
2. PixelDivider: a row of small pixel hearts or stars.
3. LoadingBar: the segmented "Loading..." bar, animated, with reduced-motion fallback.
4. Sticker and Badge: pixel-style tags with outlines (e.g. "LOOKING FOR TEAM !!!").
5. PixelCursor: a small pointer icon used as decoration.
6. Desktop layout (components/layout/DesktopLayout.jsx) for logged-in pages: gradient wallpaper (soft blue / pink / green), desktop folder icons as navigation (Dashboard, Teams, Tasks, Chat, Notifications, Profile) with labels, and a bottom taskbar with a Start button, open-window buttons, a notification tray icon and a clock. On mobile, folders become a bottom tab bar.
7. Avatar: generates an illustrated SVG avatar from a name and a few options (skin, hair, colour). No external images or real photos.

Fonts: Silkscreen or Press Start 2P for titles and labels, VT323 or DotGothic16 for secondary text, and a clean readable sans for body text and forms. Self-host fonts in src/assets/fonts. Keep contrast WCAG AA and keep every control keyboard accessible. All animations must have a prefers-reduced-motion fallback. Update theme.css and tokens.css as needed and print only new or changed files.


Build the Home page as before: top-down illustrated desk (SVG/CSS only) with tagline sheet in the centre, pinned flyers with Closing Soon tags, fanned skill cards, a laptop, trophy and certificate, notebook, envelope, ID card, mug, pens and sticky notes. Hover float/tilt, scroll parallax, mobile vertical stack, reduced-motion fallback.

New: the laptop screen shows a mini retro desktop (folders, a tiny messenger window, a tiny Kanban). Clicking the laptop plays a Framer Motion zoom transition into the screen and then routes to the logged-in Dashboard, or to Login if the visitor is a guest. The tagline sheet buttons (Find Teammates, Browse Events) stay as they are. The ID card goes to Login/Register.

Style the desk's papers with the same retro window motif (title bar dots, outlines, offset shadows) so the room and the app feel like the same world. Print only new or changed files.

Build a MemberCard component styled like a small retro browser window, rotating accent colours per card (blue, pink, teal, green, purple, orange). Contents: illustrated Avatar in a framed box with sparkle decorations, name, role, availability badge, experience level, a row of pixel hearts, a "Skills" panel with proficiency chips, a mini panel for stats (hackathons joined, reliability %, preferred role), a synergy % ring (for Recommended), an Invite to Squad button (disabled with a tooltip for guests), and a tiny segmented loading bar at the bottom. Add a "Team full" card style, like a closing tile with a pixel-art border. Use it in Find Teammates (grid with filters), Recommended (with "Why this match"), and My Teams roster. Keep hover and focus states keyboard accessible.

Build My Profile and the History page's "portfolio" view like a retro resume window: title "MY PROFILE", an inner "about.me" style card with avatar, name, email, location and bio, sections for Languages, Interests, Education (horizontal timeline with dots), Skills (as icon tiles with proficiency), Experience (hackathons played, roles), and a QR code placeholder box labelled "Portfolio". Include the availability toggle, add/remove skills, and edit mode. A Print/Export button uses window.print() with a print stylesheet so the resume window exports cleanly.

Build Team Chat styled like a retro instant messenger on a desktop: a main conversation window (toolbar with Invite, Send Files, Video, Voice, Activities, Games icons; message area; text box with Send button; a "last seen" footer) and a second window as the contact list with Online and Offline groups and status icons, plus a "nudge" button that shakes the window (disabled in reduced-motion). Use chatSocket.js with a mock fallback. Show teammate avatars in small framed boxes on the side of the conversation.