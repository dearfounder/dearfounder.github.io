# Dear Founder with Mario Cedillo: landing page

Static landing page for the Dear Founder newsletter, hosted free on GitHub Pages:
https://themariocedillo.github.io/dear-founder/

## Files
- `index.html`: page content
- `styles.css`: styling (black background, orange #FF7F4C accent)
- `config.js`: signup endpoint URL (empty until the Apps Script backend is deployed)
- `signup.js`: form handling (honeypot, validation, thank-you state)
- `assets/`: wordmark, DF favicon/icons, Mario portrait, social preview image, self-hosted fonts
- `apps-script/`: Google Apps Script signup collector and deploy steps (not deployed)

## Signups
Until `DF_SIGNUP_ENDPOINT` in `config.js` is set, submitting the form shows a message that signups aren't connected yet and logs a console warning. Nothing is saved. Follow `apps-script/README.md` to connect the Google Sheet.

## Placeholders / open items
- Signup backend not connected yet.
- "Free, every Sunday." comes from the draft landing copy. The brief marks Sunday as the send day for Mario to confirm.
- No mailing address or contact email in the footer yet.
