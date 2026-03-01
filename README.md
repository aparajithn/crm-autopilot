# CRM Autopilot

**Stop wasting hours updating your CRM. Let AI do it.**

CRM Autopilot automatically extracts deal updates, next steps, and meeting notes from your emails and calendar events, then pushes them to your CRM (Pipedrive, Salesforce, or HubSpot).

Built for small B2B sales teams (2-10 reps) who hate manual CRM data entry.

---

## Features

- 🤖 **Auto-sync after every call** — AI reads your meeting notes and follow-up emails
- 🔌 **Works with your stack** — Gmail, Google Calendar, Pipedrive (Salesforce/HubSpot coming soon)
- 💰 **Affordable for small teams** — $49/month for up to 5 reps (not $1,200+/user/year)
- 📊 **Dashboard** — View connection status and recent sync logs
- 🔒 **Secure** — Row-level security (RLS) on all user data

---

## Tech Stack

- **Frontend:** Next.js 15 + Tailwind CSS
- **Backend:** Next.js API Routes + Supabase Edge Functions
- **Database:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth
- **AI:** OpenAI GPT-4o (for extracting deal updates from emails/meetings)
- **Integrations:** Gmail API, Google Calendar API, Pipedrive API
- **Deployment:** Vercel (frontend + API routes)

---

## Setup Instructions

### 1. Clone the repo

```bash
git clone https://github.com/aparajithn/crm-autopilot.git
cd crm-autopilot
npm install
```

### 2. Set up Supabase

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Run the database migration:
   ```bash
   psql -h your-project-ref.supabase.co -U postgres -d postgres -f supabase/migrations/001_initial_schema.sql
   ```
3. Get your Supabase URL and keys from Settings → API

### 3. Set up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project (or use existing)
3. Enable **Gmail API** and **Google Calendar API**
4. Create OAuth 2.0 credentials:
   - Application type: Web application
   - Authorized redirect URIs:
     - `http://localhost:3000/api/gmail/oauth`
     - `http://localhost:3000/api/calendar/oauth`
     - `https://your-vercel-domain.vercel.app/api/gmail/oauth`
     - `https://your-vercel-domain.vercel.app/api/calendar/oauth`
5. Save Client ID and Client Secret

### 4. Get OpenAI API key

1. Go to [platform.openai.com](https://platform.openai.com)
2. Create an API key
3. Add credits to your account (GPT-4o required)

### 5. Configure environment variables

Create `.env.local`:

```bash
cp .env.example .env.local
```

Fill in all values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

OPENAI_API_KEY=sk-...

GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/gmail/oauth
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-client-id
```

### 6. Run locally

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

---

## Deployment (Vercel)

### 1. Push to GitHub

```bash
git remote add origin https://github.com/aparajithn/crm-autopilot.git
git push -u origin main
```

### 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repo
3. Add environment variables (same as `.env.local`)
4. Deploy

### 3. Update Google OAuth redirect URIs

Add your Vercel domain to Google Cloud Console:
- `https://your-app.vercel.app/api/gmail/oauth`
- `https://your-app.vercel.app/api/calendar/oauth`

### 4. Set up cron job (for auto-sync)

In `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/sync/process",
      "schedule": "*/15 * * * *"
    }
  ]
}
```

This runs the sync every 15 minutes.

---

## Usage

1. **Sign up** at your deployed URL
2. **Connect Gmail** (OAuth)
3. **Connect Google Calendar** (OAuth)
4. **Connect Pipedrive** (enter API token + company domain)
5. **Done!** CRM Autopilot will now:
   - Check your emails every 15 minutes
   - Check your calendar events every 15 minutes
   - Extract deal updates using AI
   - Push updates to Pipedrive

View recent syncs in your dashboard.

---

## How It Works

1. **Cron job runs every 15 minutes** (`/api/sync/process`)
2. **Fetches recent emails** (Gmail API) and **calendar events** (Calendar API)
3. **Extracts structured data** using OpenAI GPT-4o:
   - Deal stage changes (e.g., "Proposal Sent")
   - Next steps (e.g., "Send pricing by Friday")
   - Meeting notes summaries
4. **Pushes to Pipedrive**:
   - Updates deal stages
   - Creates tasks for next steps
   - Adds notes to contact/deal records
   - Logs email/meeting activity
5. **Logs all syncs** in `sync_logs` table (viewable in dashboard)

---

## API Endpoints

- `POST /api/gmail/oauth` — Gmail OAuth callback
- `POST /api/calendar/oauth` — Calendar OAuth callback
- `POST /api/crm/connect` — Save CRM credentials
- `POST /api/sync/process` — Main sync logic (triggered by cron)

---

## Database Schema

See `supabase/migrations/001_initial_schema.sql` for full schema.

**Tables:**
- `users` — User profiles
- `connections` — OAuth tokens + CRM credentials
- `sync_logs` — All CRM updates (viewable in dashboard)
- `settings` — Per-user sync preferences

---

## Roadmap

- [ ] Salesforce integration
- [ ] HubSpot integration
- [ ] Slack integration (parse #sales-deals channel)
- [ ] Call recording transcription (Whisper API)
- [ ] Custom field mapping UI
- [ ] Team analytics dashboard

---

## License

MIT

---

## Support

For questions or issues, open an issue on GitHub or email support@crmautopilot.com.

---

**Built with ❤️ for small sales teams who hate CRM data entry.**
