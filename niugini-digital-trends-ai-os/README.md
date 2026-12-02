# Niugini Digital Trends AI-OS

Initial Next.js + TypeScript application scaffold for the Niugini Digital Trends agency workspace.

## Run locally
1. Install Node.js 20.9 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set your Supabase project URL and publishable/anon key.
4. Run `npm run dev`.

## Deploy on Vercel
Import this GitHub repository into Vercel, set the two environment variables shown in `.env.example`, and deploy.

Never put a Supabase `service_role` key in a browser-exposed `NEXT_PUBLIC_` variable. This starter provides the sign-in screen and dashboard shell; lead CRM, agent workflows, and approval-based email sending are subsequent implementation milestones.
Niugini Digital Trends AI-OS — Initial deployment.
