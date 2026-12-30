/**
 * Geology Concepts: saves website form leads into this Google Sheet.
 * Paste into the sheet's Extensions > Apps Script, then Deploy > New deployment > Web app
 * (Execute as: Me. Who has access: Anyone). Full steps are in DEPLOY.md.
 * Treat the web app URL like a password: anyone who has it can add rows (but not read them).
 */
const TABS = { website: 'Website leads', 'google-ads': 'Google Ads leads' };
const COLUMNS = [
  ['Received (IST)', null], ['Name', 'name'], ['Mobile / WhatsApp', 'phone'], ['Email', 'email'],
  ['Target exam', 'exam'], ['Interested in', 'mode'], ['Found us via', 'source'],
  ['Campaign', 'utm_campaign'], ['Keyword', 'utm_term'], ['Ad content', 'utm_content'],
  ['UTM source', 'utm_source'], ['UTM medium', 'utm_medium'],
  ['Google click ID (gclid)', 'gclid'], ['gbraid', 'gbraid'], ['wbraid', 'wbraid'],
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const lead = JSON.parse(e.postData.contents);
    if (!TABS[lead.form] || !lead.name || !lead.phone) return reply({ ok: false, error: 'Invalid lead' });
    const now = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss');
    // The leading apostrophe makes Sheets store the value as plain text, so nobody can submit a formula.
    const row = COLUMNS.map(([, key]) => (key ? (lead[key] ? "'" + String(lead[key]).slice(0, 300) : '') : now));
    const sheet = tab(TABS[lead.form]);
    sheet.getRange(sheet.getLastRow() + 1, 1, 1, row.length).setValues([row]);
    SpreadsheetApp.flush();
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Run this once from the editor to approve access and create both tabs. */
function setup() {
  Object.values(TABS).forEach(tab);
}

function tab(name) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(name);
  if (!sheet) sheet = book.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS.map(([title]) => title)]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
