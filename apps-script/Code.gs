/**
 * Dear Founder with Mario Cedillo: signup collector.
 *
 * Receives signups from the landing page form and appends them to the Google
 * Sheet "Dear Founder Subscribers", tab "Subscribers". Columns:
 *   Timestamp | Email | First Name (now stores the full name) | Source | User Agent
 *
 * Opens the Sheet by ID, so this works whether the script is created from
 * inside the Sheet (Extensions > Apps Script) or as a standalone project.
 *
 * Setup: see README.md in this folder.
 */

var SPREADSHEET_ID = '1pXF0SZz63DGhK4G-8RjfsyYFbjlfZxzX9SszCSKpAqw';
var SHEET_NAME = 'Subscribers';
var HEADERS = ['Timestamp', 'Email', 'First Name', 'Source', 'User Agent'];
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function doPost(e) {
  // Honeypot: real visitors leave "website" empty. Pretend success for bots.
  var hp = param_(e, 'website');
  if (hp) return json_({ ok: true });

  var email = param_(e, 'email').toLowerCase();
  var firstName = param_(e, 'firstName').slice(0, 80);
  var source = (param_(e, 'source') || 'landing-page').slice(0, 100);
  var userAgent = param_(e, 'userAgent').slice(0, 300);

  if (!EMAIL_RE.test(email) || email.length > 254) {
    return json_({ ok: false, error: 'invalid_email' });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = getSheet_();
    if (isDuplicate_(sheet, email)) {
      return json_({ ok: true, duplicate: true });
    }
    sheet.appendRow([new Date(), safe_(email), safe_(firstName), safe_(source), safe_(userAgent)]);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server_error' });
  } finally {
    lock.releaseLock();
  }
}

// Lets you open the /exec URL in a browser to confirm the deployment is live.
function doGet() {
  return json_({ ok: true, service: 'Dear Founder signups' });
}

function param_(e, name) {
  if (!e || !e.parameter || e.parameter[name] == null) return '';
  return String(e.parameter[name]).trim();
}

// Stops values that start with = + - @ from being treated as spreadsheet formulas.
function safe_(v) {
  v = String(v == null ? '' : v);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function getSheet_() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function isDuplicate_(sheet, email) {
  var last = sheet.getLastRow();
  if (last < 2) return false;
  var emails = sheet.getRange(2, 2, last - 1, 1).getValues();
  for (var i = 0; i < emails.length; i++) {
    if (String(emails[i][0]).replace(/^'/, '').trim().toLowerCase() === email) return true;
  }
  return false;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
