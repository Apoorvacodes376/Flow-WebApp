# Flōw

A productivity web app for students — built to manage study, personal tasks, habits, and focus sessions in one place.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?style=flat&logo=supabase)
![Embarko](https://img.shields.io/badge/Deployed-Embarko-C9A84C?style=flat)

**Live:** https://flow-webapp.embarko.app

**Demo Video 1:** https://youtu.be/8FS3sm3wg-Y?si=uJkcCL-H3UKH7Fsf

**Demo Video 2:** https://youtube.com/shorts/DJKYNt-I0uk?si=0u5olivBboj9dK5x

---

## About

Flōw is a student productivity app that combines academic tracking and personal organisation into two focused workspaces. It is designed for students who want to manage attendance, assignments, habits, tasks, and notes without switching between multiple tools. Everything syncs in real time through Supabase and works from any browser.

---

## Features

### Study Workspace

- **Attendance tracking** — Add subjects and log present/absent for each class. Each subject card shows your current attendance percentage with a progress bar.
- **Assignments** — Create assignments with optional subject tags and due dates. Mark complete, edit, or delete inline. Toggle between active and all assignments including completed and overdue.
- **Overdue indicators** — Due dates past today are highlighted in red automatically.
- **Subject management** — Rename or delete subjects in edit mode without losing attendance history.
- **Study notes** — Rich-text notes scoped to the Study workspace, with pin, colour, word count, and auto-save.

### Personal Workspace

- **Task list** — Add tasks with optional deadlines. Filter by All, Today, or Upcoming. Overdue tasks are flagged in red.
- **Habit tracking** — Choose from preset habits (Gym, Water, Reading, Sleep, Meditation, Running, Journaling, Study) or name your own. Tap a habit card to log it for today. Logged habits highlight with a gold border.
- **Personal notes** — Same rich-text editor as Study, scoped to Personal. Notes are pinned, colour-coded, and searchable by preview.
- **Notes export** — Export all notes to a plain-text `.txt` file from Settings.

### General

- **Daily streak** — Flōw tracks a daily activity streak based on habit logs and completed tasks. The streak increments each day you are active and resets if you miss a day. Current and longest streaks are shown on the Streaks screen with a weekly circle view and a monthly calendar heatmap.
- **Home dashboard** — Personalised greeting, streak banner, workspace shortcuts, focus timer card, and quick-action chips (Add task, New note, Start timer, Open calendar). A slide-in panel shows the full calendar with filter and date selection.
- **Pomodoro focus timer** — SVG ring timer with configurable focus (default 25 min), short break (5 min), and long break (15 min) durations. Cycles through 4 focus sessions before a long break. Plays an audio beep and sends a browser notification on session end. Session progress shown as dots.
- **Calendar** — Monthly grid view with dot indicators on dates that have due items. Click a date to filter the item list. Filter toggle between All, Study, and Personal items. Overdue items are highlighted.
- **Rich-text note editor** — Full-screen `contentEditable` editor with a formatting toolbar: bold, italic, underline, unordered list, checkbox items, and headings. Auto-saves 1.5 seconds after the last change. Supports five background colour themes. Pin notes to surface them at the top of the grid.
- **Authentication** — Email/password sign-up and sign-in, plus Google OAuth. Protected routes redirect unauthenticated users to the auth page.
- **Settings** — Edit display name, toggle browser notifications, export notes, and sign out.
- **Landing page** — Public marketing page at `/` with hero, streak feature section, workspace overview, timer section, and CTA. Authenticated users are redirected directly to `/home`.
- **Responsive layout** — Centred 480px card on desktop with depth shadow. Full-width with 16px horizontal padding on mobile. Bottom navigation is always fixed to the viewport.
- **Error and loading states** — Every data screen shows a centred spinner while loading and an error card with a retry button if a Supabase fetch fails.

---

## Tech Stack

| Category   | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 19, React Router v7           |
| Styling    | Inline styles, CSS custom properties|
| Icons      | Lucide React                        |
| Fonts      | Inter, Playfair Display (Fontsource)|
| Backend    | Supabase (Postgres + Realtime)      |
| Auth       | Supabase Auth (email + Google OAuth)|
| Database   | Supabase Postgres                   |
| Build Tool | Vite 8 with @vitejs/plugin-react    |
| Deployment | Embarko (static hosting)            |

---

## Project Structure

```
src/
├── screens/          # One file per route/screen
│   ├── Splash.jsx    # Initial splash screen, checks auth and redirects
│   ├── Landing.jsx   # Public marketing landing page
│   ├── Auth.jsx      # Sign in / sign up / Google OAuth
│   ├── Home.jsx      # Dashboard: streak, workspaces, timer, quick actions
│   ├── Study.jsx     # Study workspace: attendance, assignments, notes
│   ├── Personal.jsx  # Personal workspace: habits, tasks, notes
│   ├── Calendar.jsx  # Monthly calendar with due-date items
│   ├── Streaks.jsx   # Streak detail: weekly circles, monthly heatmap
│   ├── Timer.jsx     # Pomodoro focus timer with SVG ring
│   ├── NoteEditor.jsx# Full-screen rich-text note editor
│   └── Settings.jsx  # Profile, notifications, export, sign out
├── components/       # Shared UI components
│   ├── AppLayout.jsx # Centred card wrapper with bottom nav
│   ├── AppLayout.css # Card layout and responsive breakpoints
│   ├── BottomNav.jsx # Fixed bottom navigation bar
│   ├── Modal.jsx     # Slide-up modal overlay
│   ├── ProtectedRoute.jsx # Auth guard, redirects to /auth if no session
│   └── Toast.jsx     # Temporary notification toast
├── hooks/
│   └── useUser.js    # Supabase auth state hook, returns current user
├── styles/
│   ├── shared.js     # Shared inline style objects (inputStyle, primaryBtn, etc.)
│   └── note-editor.css # contentEditable editor styles
├── supabase.js       # Supabase client initialised from env vars
├── App.jsx           # Route definitions (HashRouter)
├── App.css           # Empty (styles live in index.css and component files)
├── index.css         # Global CSS: variables, fonts, spin animation, scrollbar utils
└── main.jsx          # React DOM entry point
```

---

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm 9 or higher
- A Supabase project with the required tables (see below)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/flow-webapp.git
cd flow-webapp

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local and fill in your Supabase credentials (see below)

# 4. Start the development server
npm run dev
```

The app will be available at `http://localhost:5173`.

### Environment Variables

Create a `.env.local` file in the project root with the following:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Both values are found in your Supabase project under **Settings > API**.

### Supabase Setup

The app requires the following tables in your Supabase project:

- `profiles` — `id` (uuid, FK to auth.users), `full_name` (text)
- `subjects` — `id`, `user_id`, `name`, `attended` (int), `total` (int)
- `assignments` — `id`, `user_id`, `title`, `subject_id` (nullable FK), `due_date` (date), `completed` (bool)
- `tasks` — `id`, `user_id`, `title`, `due_date` (date), `completed` (bool)
- `habits` — `id`, `user_id`, `name`, `icon` (text)
- `habit_logs` — `id`, `user_id`, `habit_id`, `logged_date` (date)
- `notes` — `id`, `user_id`, `workspace` (text), `title`, `content` (text), `color` (text), `pinned` (bool)
- `streaks` — `id`, `user_id`, `current_streak` (int), `longest_streak` (int), `last_active_date` (date)

Enable Row Level Security on all tables and add policies so users can only read and write their own rows (`user_id = auth.uid()`).

---

## Environment Variables

| Variable              | Description                              | Example                        |
|-----------------------|------------------------------------------|--------------------------------|
| `VITE_SUPABASE_URL`   | Your Supabase project URL                | `your_supabase_project_url`    |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase public anon key         | `your_supabase_anon_key`       |

Never commit real values to version control. The `.env.local` file is listed in `.gitignore`.

---

## Deployment

Flōw is deployed as a static site on [Embarko](https://embarko.ai). The live URL is https://flow-webapp.embarko.app.

To redeploy after making changes, run `npm run build` to produce the `dist/` folder, then point Embarko at that folder using the Embarko CLI or the deploy endpoint documented at https://embarko.ai/docs/quickstart.md.

---

## Contributing

Flōw is a personal project built for the Embarko Student Challenge. Feedback and suggestions are welcome — raise an issue on GitHub if you find a bug or have an idea.

---

## License

MIT License.
