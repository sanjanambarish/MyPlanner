# Bloomday — Digital Life Companion

> *"Will this make the user smile?"*

Bloomday is a calm, tactile, emotionally intelligent digital life companion built around an original **Sunlit Conservatory** visual language (**Morning Linen** & **Firefly Dusk**).

## Signature Sanctuaries

1. **Today (The Heart)** — Time-aware greeting, *"How today feels"* check-in, centerpiece living Harmony Completion Ring, ripple task checkboxes with flying XP spores & subtle botanical confetti, chronological *"What Comes Next"* agenda, and forgiving 7-day habit pebbles.
2. **Magnetic Calendar** — Fluid Day, Week, and Month views with natural zoom transitions, live current-time indicator, `@dnd-kit` drag-and-drop magnetic rescheduling with card tilt physics, Selected Day breathing-room side panel, and Zod-validated event creation.
3. **Nurturing Health Sanctuary** — Interactive glass water vessel with rising sine-wave liquid & effervescent bubbles, smooth Bezier-morphing emotional weather face, inner battery slider, Morning & Evening rituals, Supplements pebble tray, and self-drawing Recharts vitality curves.
4. **Focus Sanctuary** — Full-screen breathing immersion stage with live procedural Web Audio API soundscapes (*Conservatory Rain*, *Cedar Wind*, *Evening Hearth*, *Harmonic Stillness*) and satisfying completion celebrations.
5. **Living Goals** — Procedural botanical plants that physically grow stems, leaves, and blooming petals as you complete milestones or linked daily habits, plus 1-tap *"Sprout to Today"* suggested next steps.
6. **Vision Wall** — Tactile linen pinboard with free-draggable Polaroids, washi-taped sticky notes, seasonal compass cards, daily journal reflection, and mindful budget pulse.
7. **Pip — 3D Living Baby Penguin Companion (`React Three Fiber`)** — Anchored at the bottom-right corner, sculpted after your baby Emperor penguin chick holding a white daisy (with downy procedural texture, blushed cheeks, snow-dusted crown, and waddling feet). Pip waddles across the bottom of your app, waves *"Hi!"* with soft musical peeps, celebrates every task/habit/hydration win with 3D hops & floating hearts, sends smart context-aware & custom countdown reminders, guides 20-second breathing breaks, offers its daisy, and naps when you want stillness.
8. **Bloomday Companion & Command Palette (`⌘K` / `Ctrl+K`)** — Quiet, context-aware companion connected across tasks, habits, mood, calendar, goals, health, budget, journal, and vision wall.
9. **Atelier Design System Kit** — Full live specimen of Bloomday's three-tier tokens, tri-stack typography (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`), tactile controls, loading/empty states, and a 60fps `@tanstack/react-virtual` archive.

## Getting Started

```bash
npm install
npm run dev
```

## Pip — Local AI Agent

Pip can use the local Qwen3 8B model through Ollama to answer questions about Bloomday and perform supported actions such as adding or completing tasks (including assigning due dates), changing sections, adding or completing habits, logging water, updating mood or energy, setting an intention, changing the theme, and opening Focus mode.

1. Install [Ollama](https://ollama.com/download).
2. Download the model once:

   ```bash
   ollama pull qwen3:8b
   ```

3. Start Bloomday with `npm run dev`. Ollama must be running on the same computer as the Vite development server.

Pip’s model requests stay on that computer. Voice transcription uses the browser’s speech recognition support, which may rely on the browser’s speech service and is not the local Qwen model. For phone or tablet testing on the same trusted network, start Vite with `npm run dev -- --host 0.0.0.0`; the Vite proxy sends Pip’s requests to Ollama on the host computer. Do not expose the development server to an untrusted network. A deployed app needs a server-side proxy to Ollama; the development proxy is not included in production builds.
