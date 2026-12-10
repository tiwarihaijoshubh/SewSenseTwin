SewSense Twin – website + app
=============================

What's in this folder
  index.html                     the pitch website (present from this)
  anim/                          the live animations used on the site
  app/index.html                 the SewSense Twin prototype (opened by "Try it")
  api/ai.js                      the AI connection for the app (Gemini, runs on Vercel)
  SewSense_Twin_Proposal.pdf     the detailed proposal ("Download proposal")

Run it on your laptop (backup)
  Double-click index.html. Everything works except the real AI in the app,
  which switches to offline mode by itself (badge says "AI: offline mode").

Put it online with real AI (for the jury)
  1. Free Gemini key: https://aistudio.google.com → Get API key → Create API key.
  2. Open a terminal in THIS folder and run:
       npx vercel                          (log in, accept the defaults)
       npx vercel env add GEMINI_API_KEY   (paste the key, choose Production)
       npx vercel --prod
     It prints your link. The site is at /, the app at /app/index.html.
  3. Open the link → Try it → the badge should say "AI: connected".

  No terminal? Upload this folder to a GitHub repository, then on vercel.com:
  Add New → Project → import it → add GEMINI_API_KEY under Environment
  Variables → Deploy.

Presenting
  Open the site full screen (F11 on Windows). Scroll with the mouse, trackpad,
  arrow keys or Page Down. At "It already works. Try it." click the button:
  the app opens in a new tab, and the pitch stays where you left it.
