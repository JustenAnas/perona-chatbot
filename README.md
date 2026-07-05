# Persona AI

Ever wanted to argue about DSA with Hitesh Choudhary or get roasted for messy code by Piyush Garg? This is a chat app that lets you do exactly that — pick a persona, chat with them, and switch back and forth whenever you want. Each one keeps its own separate conversation, so you're never mixing up "chai aur code" energy with "sir ye code nahi hai" energy.

Built for the **GenAI with JS 2026** cohort assignment.

**Live demo:** [perona-chatbot.vercel.app](https://perona-chatbot.vercel.app/)

---

## What it does

- Chat with either Hitesh or Piyush, switch between them with one click
- Each persona remembers its own conversation — switching doesn't wipe or mix anything
- Refresh the page and your chats are still there (saved to `localStorage`)
- Replies render properly with markdown — bold text, lists, code blocks, all of it
- Typing indicator while the model's thinking, so it doesn't feel like the app froze
- Under the hood, the model doesn't just reply — it runs through a small reasoning pipeline first (`UNDERSTAND → PERSONA_CHECK → THINK → OUTPUT`) so it actually thinks about how the persona would respond before committing to an answer. You only ever see the final output; the reasoning stays behind the scenes.

## Built with

- **Next.js** (App Router) + TypeScript
- **Tailwind CSS** for styling
- **Google Gemini API** (`gemini-2.5-flash`) — went with Gemini's free tier instead of burning paid credits
- Plain React state (`useReducer`) + `localStorage` — didn't need Redux or anything heavier for this
- `react-markdown` for rendering replies

## Project Structure

```
app/
  page.tsx              — main chat page
  api/chat/route.ts     — API route that calls the Gemini API
components/
  ChatWindow.tsx
  MessageBubble.tsx
  PersonaSwitch.tsx
  ChatInput.tsx
  EmptyState.tsx
hooks/
  useChat.ts            — chat state, persistence, API calls
lib/
  gemini.ts             — Gemini client config
  personas.ts            — persona system prompts (CoT pipeline + style rules)
types/
  chat.ts               — shared TypeScript types
```

## Running it locally

**1. Clone it**
```bash
git clone <your-repo-url>
cd persona
```

**2. Install packages**
```bash
npm install
```

**3. Grab a free Gemini API key**

Head to [aistudio.google.com](https://aistudio.google.com), sign in with your Google account, and generate a key — no credit card needed.

**4. Add the key**

Make a `.env.local` file in the project root and drop your key in:
```
GEMINI_API_KEY=your_key_here
```

**5. Start it up**
```bash
npm run dev
```

Then just open [http://localhost:3000](http://localhost:3000).

## How it actually works

1. You pick Hitesh or Piyush from the switch up top.
2. You type something — it goes to `/api/chat` along with whichever persona is active and that persona's full chat history so far.
3. The API route grabs that persona's system prompt from `lib/personas.ts` and sends it to Gemini along with the conversation.
4. Gemini reasons through four steps internally (`understand`, `personaCheck`, `think`, `output`) and hands back one JSON object — only `output` actually makes it to the screen.
5. That reply gets added to the right persona's thread only, so Hitesh and Piyush never bleed into each other's conversations.

## Heads up

- Free-tier Gemini has rate limits (requests per minute/day). If you get a "rate limit hit" message, just wait a bit and try again — it's not broken.
- Check `DOCUMENTATION.md` for the persona research, prompt engineering approach, and some sample conversations.
