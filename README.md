# Beezy Towing website

Built by Woodley Solutions for Beezy Towing, Transport & Recovery LLC.

- `main`: demo build (noindex, demo banner, static Beezy Bot, online form send disabled). Netlify publishes the repo root; no build command.
- `launch`: production build (Turnstile-verified Netlify Function, sitemap, canonical URLs). Needs {{DOMAIN}}, {{TURNSTILE_SITE_KEY}}, {{CONTACT_EMAIL}} and Netlify env vars TURNSTILE_SECRET_KEY and DISPATCH_WEBHOOK_URL before it goes live.

Nothing goes live without Woodley's approval of the exact content.
