# Agentic Balance

Agentic Balance is a Vercel-ready Next.js application that unifies productivity planning, recovery rituals, and biometric awareness with an integrated AI coach.

## Structure

- `web/` — Next.js 16 project (App Router, Tailwind, TypeScript). All source files, configuration, and deployment scripts live here.
- `.vercel/` — Created automatically by the Vercel CLI after deployment.

## Local Development

```bash
cd web
npm install
export OPENAI_API_KEY=sk-...
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Production Deployment

The production deployment is live at **https://agentic-4899ebe0.vercel.app**. Re-deploy with:

```bash
cd web
vercel deploy --prod --yes --token $VERCEL_TOKEN
```

The app expects `OPENAI_API_KEY` to be configured in your Vercel project environment to enable the AI planning endpoint.
