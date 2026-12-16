# Signup backend (Google Apps Script), not deployed yet

This script saves landing page signups into a Google Sheet that you own.
It has **not** been deployed. Nothing is collected until you do these steps.

## What it does
- Adds a row to a tab named `Subscribers` with: Timestamp, Email, First Name (optional), Source, User Agent.
- Creates the `Subscribers` tab and header row if they don't exist.
- Ignores submissions where the hidden honeypot field (`website`) is filled in.
- Skips an email that is already in the sheet (case-insensitive), so no duplicates.
- Rejects values that don't look like an email address.

## Deploy steps
1. In Google Drive, create a new Google Sheet and name it something like **Dear Founder Subscribers**.
2. In that Sheet, open **Extensions > Apps Script**.
3. Delete the default code in `Code.gs`, paste in the contents of `apps-script/Code.gs`, and save.
4. Click **Deploy > New deployment**. Click the gear icon and choose **Web app**.
5. Set **Execute as: Me**, and **Who has access: Anyone**. Click **Deploy**.
6. Approve the permissions Google asks for (it needs access to this spreadsheet).
7. Copy the **Web app URL**. It ends in `/exec`.
8. In this repo, open `config.js` and paste the URL:
   `window.DF_SIGNUP_ENDPOINT = "https://script.google.com/macros/s/.../exec";`
9. Commit and push. GitHub Pages updates within a minute or two.
10. Test: submit your own email on the live page and check that a row appears in `Subscribers`.

## Notes
- The page sends the form with `fetch` in `no-cors` mode, so the browser can't read the script's reply. The thank-you message means the request was sent, not that the row was confirmed. Check the sheet after testing.
- If you change the script later, use **Deploy > Manage deployments > Edit > New version** so the same URL keeps working.
