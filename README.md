# Beezy Towing site

Static HTML/CSS/JS on Netlify. Online form submissions are verified with Cloudflare Turnstile in `netlify/functions/dispatch.js`.
Pages: / · /impound/ · /property-managers/ · /privacy/ · 404

## Still to fill before launch
{{DOMAIN}}, {{TURNSTILE_SITE_KEY}}, {{CONTACT_EMAIL}}, {{PRIVACY_DATE}}, {{RETENTION_PERIOD_TEXT}}, {{OTHER_PROCESSORS_E_G_DISPATCH_TOOL}}
Find them all: grep -rn "{{" .

## Netlify environment variables (Site settings > Environment variables)
- TURNSTILE_SECRET_KEY
- DISPATCH_WEBHOOK_URL   (e.g. a Zapier/Make hook that texts or emails dispatch)

## Deploy (only after Woodley approves the exact content)
Preview:    npx netlify-cli deploy --dir=. --functions=netlify/functions
Production: npx netlify-cli deploy --prod --dir=. --functions=netlify/functions
