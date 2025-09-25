// Service worker: context menu, badge control, and one-click copy+notify

const MENU_ID = "find_job_post_date";

// defaults
const DEFAULT_SETTINGS = { autoCopy: true, notify: true };

// helper: get settings from storage
async function getSettings() {
  return new Promise(resolve => {
    chrome.storage.sync.get(DEFAULT_SETTINGS, (data) => resolve({ ...DEFAULT_SETTINGS, ...data }));
  });
}

// Make a context menu on install/update
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: "Find job post date",
    contexts: ["page", "selection", "link"]
  });
});

// When content.js finishes, it will message us with results so we can set the badge.
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === "JOB_DATE_RESULTS" && sender.tab?.id) {
    const found = (msg.results && msg.results.length > 0);
    chrome.action.setBadgeText({ tabId: sender.tab.id, text: found ? "✓" : "—" });
    chrome.action.setBadgeBackgroundColor({ tabId: sender.tab.id, color: found ? "#1a7f37" : "#9aa0a6" });
  }
  sendResponse?.();
});

// Context menu click -> compute best date in-page, copy (if enabled), notify, and set badge
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab?.id) return;
  const settings = await getSettings();

  const [{ result } = {}] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      // If content already ran, use it; otherwise, run the same finder quickly.
      function pickBest(results) { return Array.isArray(results) && results.length ? results[0] : null; }
      const have = window.__JOB_DATE_FINDER__?.results;
      if (have && have.length) {
        return { best: pickBest(have), all: have };
      }
      // Minimal fallback: scan HTML for common keys (fast)
      const html = document.documentElement?.outerHTML || "";
      const rx = /"(dateposted|date_posted|datePosted|postedat|posted_at|postedAt|datepublished|date_published|datePublished|createdat|created_at|createdAt|publishedat|published_at|publishedAt)"\s*:\s*("([^"]+)"|(\d{10,13}))/gi;
      let m, hits = [];
      while ((m = rx.exec(html))) {
        const key = m[1], val = m[3] ?? m[4];
        hits.push({ key, raw: String(val), iso: /^\d{10,13}$/.test(String(val)) ? new Date((String(val).length===13?+val:+val*1000)).toISOString() : (isNaN(Date.parse(String(val)))?null:new Date(Date.parse(String(val))).toISOString()), source: "HTML regex" });
      }
      return { best: hits[0] || null, all: hits };
    }
  });

  const best = result?.best;
  const found = !!best;
  chrome.action.setBadgeText({ tabId: tab.id, text: found ? "✓" : "—" });
  chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: found ? "#1a7f37" : "#9aa0a6" });

  if (!best) {
    if (settings.notify) chrome.notifications.create({
      type: "basic",
      iconUrl: "icon128.png",
      title: "Job Post Date",
      message: "No posting date found on this page."
    });
    return;
  }

  const textToCopy = best.iso || best.raw;

  if (settings.autoCopy) {
    // Copy inside the page (clipboard in SW is restricted)
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      args: [textToCopy],
      func: async (t) => { try { await navigator.clipboard.writeText(t); } catch {} }
    });
  }

  if (settings.notify) {
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icon128.png",
      title: "Job Post Date",
      message: `${textToCopy} ${best.key ? `\n(${best.key})` : ""}`
    });
  }
});
