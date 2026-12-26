// Writes JSON content files straight to GitHub via the Contents API, using a
// token only the site owner holds. Used by the /api/update-* routes so
// non-technical friends can publish updates with just a password — no GitHub
// account of their own needed.
const REPO = 'ashwinpatrick47/nepalin10';
const BRANCH = 'main';
const API_BASE = process.env.GITHUB_API_BASE || 'https://api.github.com';

function githubHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'live-run-tracker',
  };
}

// Used by addJournalEntry() below, which needs the file's current contents
// (not just its sha) so it can append to the existing entries list instead
// of overwriting it.
async function readJsonFile(token, filePath) {
  const url = `${API_BASE}/repos/${REPO}/contents/${filePath}?ref=${BRANCH}`;
  const res = await fetch(url, { headers: githubHeaders(token) });
  if (!res.ok) {
    throw new Error(`GitHub read failed: ${res.status} ${await res.text()}`);
  }
  const current = await res.json();
  return JSON.parse(Buffer.from(current.content, 'base64').toString('utf8'));
}

async function writeJsonFile(token, filePath, data, message) {
  const url = `${API_BASE}/repos/${REPO}/contents/${filePath}`;
  const headers = githubHeaders(token);

  const getRes = await fetch(`${url}?ref=${BRANCH}`, { headers });
  if (!getRes.ok) {
    throw new Error(`GitHub read failed: ${getRes.status} ${await getRes.text()}`);
  }
  const current = await getRes.json();

  const content = Buffer.from(JSON.stringify(data, null, 2) + '\n', 'utf8').toString('base64');
  const putRes = await fetch(url, {
    method: 'PUT',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, content, sha: current.sha, branch: BRANCH }),
  });
  if (!putRes.ok) {
    throw new Error(`GitHub write failed: ${putRes.status} ${await putRes.text()}`);
  }
  return putRes.json();
}

function updateLivetrackFile(token, data) {
  return writeJsonFile(
    token,
    'live-run-tracker/content/livetrack.json',
    data,
    'Update LiveTrack link via /update.html',
  );
}

function updateSiteSettingsFile(token, data) {
  return writeJsonFile(
    token,
    'src/content/site-settings.json',
    data,
    'Update site settings via /update.html',
  );
}

function updateRunStatusFile(token, data) {
  return writeJsonFile(
    token,
    'live-run-tracker/content/run-status.json',
    data,
    'Mark run as started',
  );
}

// Periodic trail backup — see server.js's saveCheckpoint()/loadCheckpoint().
// Lets an unexpected restart mid-event recover the last few minutes of
// trail instead of starting from a blank map, which matters far more for
// a 10-day public event than it did for a single test run.
function updateTrailCheckpointFile(token, data) {
  return writeJsonFile(
    token,
    'live-run-tracker/content/trail-checkpoint.json',
    data,
    'Checkpoint trail',
  );
}

// Appends one entry to src/content/journal.json's "entries" list — the same
// file Decap's "Journal (press coverage)" collection edits — so PR agencies
// can publish a new press link with just a password, no GitHub login. Reads
// the file fresh each time rather than caching it, since two people could
// publish minutes apart.
async function addJournalEntry(token, entry) {
  const current = await readJsonFile(token, 'src/content/journal.json');
  const entries = Array.isArray(current.entries) ? current.entries : [];
  entries.push(entry);
  return writeJsonFile(
    token,
    'src/content/journal.json',
    { entries },
    `Add journal entry via /admin: ${entry.title}`,
  );
}

// Overwrites src/content/journal.json's whole "entries" list with exactly
// what's given — used for reordering and deleting (the admin page sends
// back the full list, already reordered/trimmed, rather than a diff).
function setJournalEntries(token, entries) {
  return writeJsonFile(
    token,
    'src/content/journal.json',
    { entries },
    'Reorder/delete journal entries via /admin',
  );
}

module.exports = {
  updateLivetrackFile,
  updateSiteSettingsFile,
  updateRunStatusFile,
  updateTrailCheckpointFile,
  addJournalEntry,
  setJournalEntries,
};
