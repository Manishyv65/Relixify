# Relixify

An AI-powered mental wellness companion web app for emotional support and growth. Track your mood, write a journal, meditate, play stress-relief games, and talk to a supportive chatbot, all in one place.

**Live demo:** https://relixify.netlify.app/

<!-- Add 2-3 screenshots here, e.g. ![Dashboard](./screenshots/dashboard.png) -->

## Features

- **Dashboard:** overview of your wellness activity
- **Mood tracker:** log daily moods and view trends in charts (Recharts)
- **Journal:** write, edit and revisit journal entries
- **Guided meditation:** meditation library with a built-in timer
- **Stress-relief games:** 10 mini-games (Breathing Bubble, Zen Coloring, Memory Match, Grow-a-Tree, Focus Flow, Pattern Flow, Sound Harmony, Neural Nexus, Quantum Flow, Speed Surge)
- **AI support chat:** conversational chatbot that responds to the user's mood and messages with supportive prompts, breathing exercises, gratitude and goal-setting
- **Community:** post and browse a community feed
- **Appointments:** book sessions with counsellors
- **Offline content:** articles, audio and exercises for offline use
- **Auth and settings:** sign in / sign up, theme toggle (light/dark), notification and privacy preferences

## Tech Stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 14 (App Router), React 18, TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui, Radix UI, Framer Motion |
| Data and forms | React Hook Form, Zod, SWR |
| Charts and icons | Recharts, Lucide React |
| Deployment | Netlify |

## Getting Started

```bash
# 1. Clone the repo
git clone https://github.com/Manishyv65/Relixify.git
cd Relixify

# 2. Install dependencies
npm install

# 3. Run the dev server
npm run dev
```

Open http://localhost:3000 in your browser.

To create a production build:

```bash
npm run build
npm start
```

## Project Structure

```
app/          # Pages (dashboard, mood, journal, meditation, games, community, ...)
components/   # UI components, games and community widgets
hooks/        # Custom React hooks (auth, theme, notifications, preferences)
lib/          # App logic: chat responses, auth, mood/journal/meditation data
public/       # Static images
```

## Current Limitations and Roadmap

- The chatbot is currently rule-based. Planned: connect it to an LLM (Gemini/Groq) through a secure server-side API route.
- Authentication and user data are currently stored in the browser (localStorage). Planned: move to Firebase Auth and a real database.
- Planned: add real backend support for community posts and appointments.

## Disclaimer

Relixify is a wellness companion, not a substitute for professional medical or mental health care. If you are in crisis, please contact a qualified professional or a local helpline.

## Author

## Author

**Manish Kumar** - https://github.com/Manishyv65
