# Signup backend (Google Apps Script), not deployed yet

The Google Sheet **Dear Founder Subscribers** already exists, with a `Subscribers` tab and the header row:
https://docs.google.com/spreadsheets/d/1pXF0SZz63DGhK4G-8RjfsyYFbjlfZxzX9SszCSKpAqw/edit

The script saves landing page signups into that Sheet. It has **not** been deployed. Nothing is collected until the steps below are done.

## What it does
- Adds a row to the `Subscribers` tab with: Timestamp, Email, First Name (optional), Source, User Agent.
- Opens the Sheet by ID (`openById`), so it works from a script bound to the Sheet or a standalone project.
- Creates the `Subscribers` tab and header row if they don't exist.
- Ignores submissions where the hidden honeypot field (`website`) is filled in.
- Skips an email that is already in the sheet (case-insensitive), so no duplicates.
- Rejects values that don't look like an email address.
- Stores values that start with = + - @ as plain text, so they can't run as spreadsheet formulas.

## Deploy steps
1. Open the Sheet above, then **Extensions > Apps Script**.
2. Delete the default code in `Code.gs`, paste in all of `apps-script/Code.gs`, and save.
3. Click **Deploy > New deployment**. Click the gear icon and choose **Web app**.
4. Set **Execute as: Me**, and **Who has access: Anyone**. Click **Deploy**.
5. Approve the permissions Google asks for (it needs access to your spreadsheets).
6. Copy the **Web app URL**. It ends in `/exec`.
7. In this repo, open `config.js` and paste the URL:
   `window.DF_SIGNUP_ENDPOINT = "https://script.google.com/macros/s/.../exec";`
8. Commit and push. GitHub Pages updates within a minute or two.
9. Test: submit a test email on the live page and check that a row appears in `Subscribers`.

## Notes
- The page sends the form with `fetch` in `no-cors` mode, so the browser can't read the script's reply. The thank-you message means the request was sent, not that the row was confirmed. Check the sheet after testing.
- If you change the script later, use **Deploy > Manage deployments > Edit > New version** so the same URL keeps working.
