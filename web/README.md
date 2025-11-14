## Agentic Balance

Agentic Balance merges productivity planning and wellbeing intelligence into a single dashboard. Track focus blocks, rituals, and biometric nudges while an integrated AI coach synthesizes a daily plan.

### ✨ Core Capabilities

- **Productivity Control Center** — map high-leverage tasks, tag energy demands, and visualize progress.
- **Health Intelligence** — adjust sleep, stress, movement, and hydration inputs and see balance scores update instantly.
- **Ritual Rhythm Tracker** — keep recovery anchors visible and measurable.
- **Integrated AI Coach** — sends your current context to OpenAI and returns a time-blocked plan with recovery guidance.

### 🚀 Quick Start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Provide an OpenAI API key:

   ```bash
   export OPENAI_API_KEY=sk-...
   ```

3. Run the development server:

   ```bash
   npm run dev
   ```

4. Visit [http://localhost:3000](http://localhost:3000) to interact with the live cockpit.

### 🧠 AI Coach Details

The endpoint at `app/api/ai/route.ts` calls `gpt-4o-mini` via the official `openai` SDK. It assembles the dashboard context into a structured prompt and returns:

- A headline focus statement
- Suggested deep work + recovery blocks
- Micro-recovery, nutrition, and sleep anchors
- A reflective question to close the day

If `OPENAI_API_KEY` is missing the API responds with an informative error so the UI can surface guidance to the user.

### 🧩 Tech Stack

- [Next.js App Router](https://nextjs.org/docs/app) with TypeScript and Tailwind CSS
- Serverful API Route (`runtime = "nodejs"`) for AI calls
- Geist font pairing for high legibility

### 📦 Scripts

- `npm run dev` — start the local dev server
- `npm run build` — create an optimized production build
- `npm start` — run the production server
- `npm run lint` — lint the project with the Flat ESLint config
