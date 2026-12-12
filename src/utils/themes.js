/**
 * CrewX Theme Registry - All 18 per-page accent palettes defined in PROJECT_SPEC.md
 */

export const THEMES = {
  home: {
    id: 'home',
    name: 'Home (The Room)',
    primary: '#f59e0b',
    secondary: '#f43f5e',
    wood: '#78350f',
    description: 'Warm amber, coral and wood tones',
  },
  about: {
    id: 'about',
    name: 'About',
    primary: '#0d9488',
    secondary: '#10b981',
    description: 'Teal and mint',
  },
  'browse-competitions': {
    id: 'browse-competitions',
    name: 'Browse Competitions',
    primary: '#2563eb',
    secondary: '#06b6d4',
    description: 'Electric blue and cyan',
  },
  'competition-details': {
    id: 'competition-details',
    name: 'Competition Details',
    primary: '#4f46e5',
    secondary: '#8b5cf6',
    description: 'Indigo and violet',
  },
  register: {
    id: 'register',
    name: 'Register',
    primary: '#84cc16',
    secondary: '#10b981',
    description: 'Lime and emerald',
  },
  login: {
    id: 'login',
    name: 'Login',
    primary: '#d946ef',
    secondary: '#ec4899',
    description: 'Magenta and pink',
  },
  contact: {
    id: 'contact',
    name: 'Contact Us',
    primary: '#ea580c',
    secondary: '#eab308',
    description: 'Orange and sunflower',
  },
  dashboard: {
    id: 'dashboard',
    name: 'Dashboard',
    primary: '#7c3aed',
    secondary: '#00f5ff',
    description: 'Deep purple with neon cyan highlights',
  },
  profile: {
    id: 'profile',
    name: 'My Profile',
    primary: '#f43f5e',
    secondary: '#fb923c',
    description: 'Rose and peach',
  },
  'find-teammates': {
    id: 'find-teammates',
    name: 'Find Teammates',
    primary: '#0284c7',
    secondary: '#14b8a6',
    description: 'Sky blue and aqua',
  },
  recommended: {
    id: 'recommended',
    name: 'Recommended',
    primary: '#eab308',
    secondary: '#c026d3',
    description: 'Gold and fuchsia (synergy % rings)',
  },
  'create-team': {
    id: 'create-team',
    name: 'Create Team',
    primary: '#16a34a',
    secondary: '#eab308',
    description: 'Green and yellow',
  },
  'my-teams': {
    id: 'my-teams',
    name: 'My Teams',
    primary: '#1d4ed8',
    secondary: '#ea580c',
    description: 'Royal blue and orange',
  },
  'team-chat': {
    id: 'team-chat',
    name: 'Team Chat',
    primary: '#8b5cf6',
    secondary: '#10b981',
    description: 'Violet and mint (message bubbles)',
  },
  'team-tasks': {
    id: 'team-tasks',
    name: 'Team Tasks',
    primary: '#3b82f6',
    secondary: '#10b981',
    description: 'Kanban columns in red/amber/green',
  },
  notifications: {
    id: 'notifications',
    name: 'Notifications',
    primary: '#ff4500',
    secondary: '#f97316',
    description: 'Red-orange alert accents',
  },
  'ratings-score': {
    id: 'ratings-score',
    name: 'Ratings and Score',
    primary: '#eab308',
    secondary: '#9333ea',
    description: 'Gold stars with purple',
  },
  history: {
    id: 'history',
    name: 'History',
    primary: '#c2410c',
    secondary: '#0d9488',
    description: 'Copper and teal timeline',
  },
};

export const THEME_LIST = Object.values(THEMES);

/**
 * Apply theme to document root or container
 * @param {string} themeId 
 * @param {HTMLElement} [element] 
 */
export function applyTheme(themeId, element = document.documentElement) {
  if (!THEMES[themeId]) return;
  element.setAttribute('data-theme', themeId);
}
