# CrewX Backend (Django 5 + DRF + Channels + MySQL 8)

Complete REST and WebSocket backend for **CrewX: Skill-Based Team Formation and Collaboration Platform for Technical Competitions**.

---

## Why `PyMySQL` instead of `mysqlclient`?

`PyMySQL` is pure Python and installs cleanly across Windows, macOS, and Linux via `pip` with **zero C compiler or `libmysqlclient` / MySQL Connector C development header dependencies**. `mysqlclient` frequently fails on Windows machines without Visual C++ Build Tools.

In `config/__init__.py`, CrewX applies Django 5's standard compatibility shim before Django initializes the database backend:

```python
import pymysql

pymysql.version_info = (2, 2, 1, 'final', 0)
pymysql.install_as_MySQLdb()
```

---

## Quick Start (Local Development)

### 1. Create and activate a Python 3.11+ virtual environment

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # macOS / Linux
# .venv\Scripts\activate         # Windows PowerShell
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

#### MySQL 8 Setup

Create the database and user in MySQL 8:

```sql
CREATE DATABASE crewx_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'crewx_user'@'localhost' IDENTIFIED BY 'crewx_pass';
GRANT ALL PRIVILEGES ON crewx_db.* TO 'crewx_user'@'localhost';
FLUSH PRIVILEGES;
```

Then set in `.env`:

```env
DB_ENGINE=mysql
DB_NAME=crewx_db
DB_USER=crewx_user
DB_PASSWORD=crewx_pass
DB_HOST=127.0.0.1
DB_PORT=3306
```

> For quick offline testing without running a MySQL daemon locally, `dev.py` also supports `DB_ENGINE=sqlite`.

### 4. Run migrations and seed demo data

```bash
python manage.py makemigrations
python manage.py migrate
python manage.py seed_demo
```

Seeded login account:
- Email: `tejal@crewx.app`
- Password: `hackathon2026`

### 5. Run the API & WebSocket server

Run via Daphne (handles both HTTP REST `/api/v1/` and WebSocket `/ws/chat/{team_id}/` connections):

```bash
daphne -b 0.0.0.0 -p 8000 config.asgi:application
```

Or with Django dev server (Channels 4 integrates ASGI with `runserver` when `daphne` is in `INSTALLED_APPS`):

```bash
python manage.py runserver 0.0.0.0:8000
```

Interactive OpenAPI documentation is available at:
- `http://localhost:8000/api/docs/` (Swagger UI)
- `http://localhost:8000/api/schema/` (OpenAPI 3 YAML/JSON)

### 6. Run tests & management commands

```bash
pytest
python manage.py send_deadline_reminders
```

---

## Frontend Service-to-Backend Endpoint Mapping

All HTTP calls use base URL `http://localhost:8000/api/v1` via Axios (`src/services/api.js`) with `Bearer <crewx_token>` and automatic single-flight JWT refresh via `crewx_refresh`. WebSocket connections use `ws://localhost:8000/ws`.

| Service Module | Service Function | Method / Protocol | Backend Endpoint |
|---|---|---|---|
| `src/services/api.js` | `refreshAccessToken()` | `POST` | `/api/v1/auth/refresh/` |
| `src/services/authService.js` | `login(credentials)` | `POST` | `/api/v1/auth/login/` |
| `src/services/authService.js` | `register(formData)` | `POST` | `/api/v1/auth/register/` |
| `src/services/authService.js` | `loginWithGitHub(payload)` | `POST` | `/api/v1/auth/github/` |
| `src/services/authService.js` | `logout()` | `POST` | `/api/v1/auth/logout/` |
| `src/services/authService.js` | `getCurrentUser()` | `GET` | `/api/v1/auth/me/` |
| `src/services/authService.js` | `updateProfile(updates)` | `PATCH` | `/api/v1/auth/me/` |
| `src/services/authService.js` | `changePassword(payload)` | `POST` | `/api/v1/auth/change-password/` |
| `src/services/authService.js` | `getSkills(params)` | `GET` | `/api/v1/skills/` |
| `src/services/authService.js` | `getMySkills()` / `addMySkill()` | `GET` / `POST` | `/api/v1/users/me/skills/` |
| `src/services/authService.js` | `removeMySkill(skillId)` | `DELETE` | `/api/v1/users/me/skills/{skill_id}/` |
| `src/services/authService.js` | `updateAvailability(isAvailable)` | `PATCH` | `/api/v1/users/me/availability/` |
| `src/services/competitionService.js` | `getCompetitions(params)` | `GET` | `/api/v1/competitions/` |
| `src/services/competitionService.js` | `getCompetitionById(id)` | `GET` | `/api/v1/competitions/{id}/` |
| `src/services/competitionService.js` | `getCompetitionTeams(id, params)` | `GET` | `/api/v1/competitions/{id}/teams/` |
| `src/services/teamService.js` | `getSquads(params)` / `createTeam(data)` | `GET` / `POST` | `/api/v1/teams/` |
| `src/services/teamService.js` | `getMySquads(params)` | `GET` | `/api/v1/teams/mine/` |
| `src/services/teamService.js` | `getSquadById(id)` / `updateTeam()` / `deleteTeam()` | `GET` / `PATCH` / `DELETE` | `/api/v1/teams/{id}/` |
| `src/services/teamService.js` | `getSquadRoster(id)` | `GET` | `/api/v1/teams/{id}/roster/` |
| `src/services/teamService.js` | `getTeamRoles(id)` / `createTeamRole()` | `GET` / `POST` | `/api/v1/teams/{id}/roles/` |
| `src/services/teamService.js` | `updateTeamRole()` / `deleteTeamRole()` | `PATCH` / `DELETE` | `/api/v1/teams/{team_id}/roles/{role_id}/` |
| `src/services/teamService.js` | `inviteMember(teamId, memberId, role)` | `POST` | `/api/v1/teams/{id}/invite/` |
| `src/services/teamService.js` | `joinTeam(teamId, payload)` | `POST` | `/api/v1/teams/{id}/join/` |
| `src/services/teamService.js` | `removeMember(teamId, memberId)` | `DELETE` | `/api/v1/teams/{id}/members/{member_id}/` |
| `src/services/teamService.js` | `getRequests(params)` | `GET` | `/api/v1/requests/` |
| `src/services/teamService.js` | `acceptRequest(id)` / `declineRequest(id)` | `POST` | `/api/v1/requests/{id}/accept/` & `/decline/` |
| `src/services/teamService.js` | `getTeammates(filters)` / `getUserById(id)` | `GET` | `/api/v1/users/` & `/api/v1/users/{id}/` |
| `src/services/matchingService.js` | `getMyRecommendations()` | `GET` | `/api/v1/recommendations/` |
| `src/services/matchingService.js` | `getTeamRecommendations(teamId)` | `GET` | `/api/v1/teams/{team_id}/recommendations/` |
| `src/services/matchingService.js` | `getSynergyScore(teamId, userId)` | `GET` | `/api/v1/matching/score/?team=&user=` |
| `src/services/dashboardService.js` | `getDashboard()` | `GET` | `/api/v1/dashboard/` |
| `src/services/taskService.js` | `getTeamTasks(teamId)` / `createTask()` | `GET` / `POST` | `/api/v1/teams/{team_id}/tasks/` |
| `src/services/taskService.js` | `updateTask(id, data)` / `deleteTask(id)` | `PATCH` / `DELETE` | `/api/v1/tasks/{id}/` |
| `src/services/taskService.js` | `moveTask(id, status, order)` | `PATCH` | `/api/v1/tasks/{id}/move/` |
| `src/services/chatService.js` | `getMessages(teamId)` / `sendMessage()` | `GET` / `POST` | `/api/v1/teams/{team_id}/messages/` |
| `src/services/chatSocket.js` | `connect(teamId)` / `sendMessage()` / `sendNudge()` | `WebSocket` | `/ws/chat/{team_id}/?token=<JWT>` |
| `src/services/notificationService.js` | `getNotifications(params)` | `GET` | `/api/v1/notifications/` |
| `src/services/notificationService.js` | `markAsRead(id)` / `markAllAsRead()` | `POST` | `/api/v1/notifications/{id}/mark-read/` & `/mark-all-read/` |
| `src/services/notificationService.js` | `acceptNotification(id)` / `declineNotification(id)` | `POST` | `/api/v1/notifications/{id}/accept/` & `/decline/` |
| `src/services/reputationService.js` | `getUserReputation(userId)` | `GET` | `/api/v1/users/{user_id}/reputation/` |
| `src/services/reputationService.js` | `getRatableMembers(teamId)` | `GET` | `/api/v1/teams/{team_id}/ratable-members/` |
| `src/services/reputationService.js` | `submitRating(payload)` | `POST` | `/api/v1/ratings/` |
| `src/services/reputationService.js` | `getMyHistory()` | `GET` | `/api/v1/users/me/history/` |
| `src/services/reputationService.js` | `downloadPortfolioPdf()` / `savePortfolioPdf()` | `GET` (Blob) | `/api/v1/users/me/portfolio.pdf` |
| `src/services/contactService.js` | `submitContact(payload)` | `POST` | `/api/v1/contact/` |

