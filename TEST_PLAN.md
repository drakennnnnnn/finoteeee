# FinoteTrack Manual Test Plan

This document contains step-by-step manual test cases and a quick sample-data seed instruction to verify core flows: auth, finance, dashboard, and the personal AI bot.

Prerequisites
- Start the server: `npm run dev` (or `node ./dist/index.cjs` if built).
- Ensure environment variables are set. At minimum set `OPENAI_API_KEY` for AI features. If missing, AI endpoints will return a clear error message.
- Seed sample data (optional): run `node -r ts-node/register server/scripts/seed.ts` or use your preferred ts-node command.

Sample Data (seed script)
- Creates a demo user with Firebase UID `seed-demo-user` (email `tester+demo@finote.app`).
- Adds transactions:
  - Salary (income) 50,000
  - Rent (expense) 15,000
  - Groceries (expense) 3,000
  - Spotify (expense) 500
  - Freelance (income) 8,000
- Adds a subscription: `Netflix` at 1,200 monthly.

Routes / Pages Reference
- Login: `/auth/login` (or `/#/login` depending on client routing)
- Dashboard: `/dashboard`
- Transactions: `/transactions`
- AI Chat: accessible via the Chat page or the chat button in the app (see UI)

AUTH TESTS
- T1: Sign up (or use seed demo)
  1. Navigate to the Login/Signup page.
  2. Create a new account (email/password) or use demo flow.
  3. Expect redirect to `/dashboard` and see account name or demo email in UI.

- T2: Log out and log back in
  1. Click Logout.
  2. Confirm you are redirected to Login page.
  3. Log in with the same credentials and expect to land on the dashboard.

- T3: Protected page when logged out
  1. Open an incognito window or logout.
  2. Navigate directly to `/transactions`.
  3. Expect redirect to login page or demo user fallback (development).

FINANCE / TRANSACTION TESTS
- F1: Add an income transaction
  1. Go to Transactions page.
  2. Add transaction: Description `Salary`, Amount `50000`, Type `income`, Category `Income`, Date today.
  3. Expect the item appears in the list and dashboard totals reflect it.

- F2: Add an expense transaction
  1. Add transaction: `Rent`, Amount `15000`, Type `expense`, Category `Housing`.
  2. Expect lists and charts update accordingly.

- F3: Edit an existing transaction
  1. Find a transaction, click edit.
  2. Change amount and category, save.
  3. Expect list and dashboard to reflect changes.

- F4: Delete a transaction
  1. Delete an item and confirm.
  2. Expect it to disappear and totals update.

- F5: Filters and search
  1. Use date range or category filter; apply.
  2. Expect filtered results and no crashes on empty result sets.

DASHBOARD / ANALYTICS TESTS
- D1: Dashboard rendering
  1. With seeded data, open `/dashboard`.
  2. Expect charts and summary cards to render without errors.

- D2: Change filters
  1. Adjust date range or category filters.
  2. Expect charts and numbers to change accordingly.

- D3: No data handling
  1. Create a fresh user with zero transactions.
  2. Visit dashboard; expect an empty-state message instead of errors.

AI BOT BASIC TESTS
- A1: Open AI chat interface
  1. From the app, open the Chat or AI assistant page.
  2. Expect the chat UI to load and show previous messages if seeded.

- A2: Send a normal query
  1. Type: `Summarize my spending this month.` and send.
  2. Expect a coherent response referencing spending (or a helpful generic answer if AI can't access data).

- A3: Continue conversation
  1. Send: `Give me 3 tips to save money.`
  2. Expect a new AI reply continuing the conversation.

- A4: Empty message validation
  1. Try sending an empty message or only spaces.
  2. Expect the client to prevent sending and show validation.

- A5: Simulate slow network / backend error
  1. Temporarily unset `OPENAI_API_KEY` and call the chat endpoint (or stop the server).
  2. Expect the frontend to show a clear error (e.g., "AI service is not configured") and not crash.

AI BOT EDGE CASES
- A6: Long message
  1. Paste a long paragraph describing financial habits and send.
  2. Expect the AI to handle or gracefully timeout and the frontend to show a helpful error.

- A7: Invalid config test
  1. Remove or set an invalid `OPENAI_API_KEY`.
  2. Call the AI endpoint. Expect a clear server error response (no crash) that the UI can display.

Notes & Hints
- To seed data: `node -r ts-node/register server/scripts/seed.ts` (requires `ts-node` installed globally or in the project).
- If you see messages about missing env vars for AI, set `OPENAI_API_KEY` in your environment. The server will return a readable error if absent.
- For rate limit testing: AI chat is limited to ~20 messages per hour per user. If you exceed it, expect `429` responses.

Contact
- If any API route returns a server stack trace, capture the request payload and server logs and open an issue with the details.
