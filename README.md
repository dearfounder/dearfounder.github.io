# Dear Founder with Mario Cedillo: landing page

Static landing page for the Dear Founder newsletter, hosted free on GitHub Pages:
https://dearfounder.github.io/

## Files
- `index.html`: page content
- `styles.css`: styling (near-black background, orange #FF7F4C accent, self-hosted fonts)
- `config.js`: signup endpoint URL (the deployed Google Apps Script web app)
- `signup.js`: form handling (Full name + Email address validation, honeypot, loading state, thank-you state)
- `assets/`: wordmark, DF favicon/icons, Mario portrait, social preview image, self-hosted fonts
- `apps-script/`: Google Apps Script signup collector (deployed) and deploy steps

## Signups
Signups are connected. The form sends Full name, Email address, Source and User Agent to the Apps Script
web app in `config.js`, which appends each signup to the Google Sheet "Dear Founder Subscribers", tab
`Subscribers` (https://docs.google.com/spreadsheets/d/1pXF0SZz63DGhK4G-8RjfsyYFbjlfZxzX9SszCSKpAqw/edit).

The Full name is sent as `firstName`, the parameter the deployed script reads into column C, and also as
`fullName`. Column C holds the subscriber's full name.

The page sends the form with `fetch` in `no-cors` mode, so the browser can't read the script's reply.
The thank-you message means the request was sent, not that the row was confirmed.

## Open items
- "Free, every Sunday." comes from the draft landing copy. The brief marks Sunday as the send day for Mario to confirm.
- No mailing address or contact email in the footer yet.
- Newsletter sending (Kit free plan proposed) is not set up yet.
