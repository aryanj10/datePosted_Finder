function render(results) {
  const root = document.getElementById("root");
  if (!results || results.length === 0) {
    root.innerHTML = `
      <div class="empty">
        <div style="margin-bottom: 10px;">❌ No posting date found on this page.</div>
        <div style="font-size: 12px; opacity: 0.7;">
          Try refreshing the page or check if this is a job posting page.
        </div>
      </div>`;
    return;
  }

  const best = results[0];
  const local = best.iso ? new Date(best.iso).toLocaleString() : "—";
  const daysAgo = best.iso ? Math.floor((Date.now() - new Date(best.iso)) / (1000 * 60 * 60 * 24)) : null;
  const timeAgo = daysAgo !== null ? 
    (daysAgo === 0 ? "Today" : 
     daysAgo === 1 ? "1 day ago" : 
     daysAgo < 30 ? `${daysAgo} days ago` : 
     daysAgo < 365 ? `${Math.floor(daysAgo/30)} months ago` : 
     `${Math.floor(daysAgo/365)} years ago`) : "—";

  const html = `
    <div>
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
        <span style="font-size: 20px;">📅</span>
        <div>
          <div><strong>Job Posted</strong></div>
          <div class="badge">${best.source}${best.key ? ` • ${best.key}` : ""}</div>
        </div>
      </div>
      
      <div style="background: #f8f9fa; padding: 8px; border-radius: 4px; margin-bottom: 8px;">
        <div style="font-size: 16px; font-weight: bold; margin-bottom: 4px;">${local}</div>
        <div style="color: #656d76; font-size: 13px;">${timeAgo}</div>
      </div>
      
      <div style="font-size: 12px; margin-bottom: 8px;">
        <div><strong>Raw:</strong> <span class="iso">${best.raw}</span></div>
        <div><strong>ISO:</strong> <span class="iso">${best.iso || "—"}</span></div>
      </div>
      
      <div style="margin-top:8px; display: flex; gap: 8px;">
        <button id="copyBest" style="flex: 1;">📋 Copy Date</button>
        <button id="copyRaw" style="flex: 1;">📄 Copy Raw</button>
      </div>
    </div>
    <details style="margin-top:12px;">
      <summary>All candidates (${results.length}) 🔍</summary>
      ${results.map((r, i) => {
        const rLocal = r.iso ? new Date(r.iso).toLocaleString() : "—";
        const rDaysAgo = r.iso ? Math.floor((Date.now() - new Date(r.iso)) / (1000 * 60 * 60 * 24)) : null;
        const rTimeAgo = rDaysAgo !== null ? 
          (rDaysAgo === 0 ? "Today" : 
           rDaysAgo === 1 ? "1 day ago" : 
           rDaysAgo < 30 ? `${rDaysAgo} days ago` : 
           `${Math.floor(rDaysAgo/30)} months ago`) : "—";
        
        return `
        <div style="margin-top:8px; padding:8px; border-top:1px dashed #ddd; ${i === 0 ? 'background: #f0f8f0;' : ''}">
          <div style="display: flex; justify-content: between; align-items: center;">
            <div><strong>Source:</strong> ${r.source}${r.key ? ` • <code>${r.key}</code>` : ""}</div>
            ${i === 0 ? '<span style="color: #1a7f37; font-size: 12px;">🏆 Best</span>' : ''}
          </div>
          <div><strong>Date:</strong> ${rLocal} <span style="color: #656d76;">(${rTimeAgo})</span></div>
          <div style="font-size: 11px; color: #656d76;">
            <div><strong>Raw:</strong> ${r.raw}</div>
            <div><strong>ISO:</strong> ${r.iso || "—"}</div>
          </div>
        </div>
      `;}).join("")}
    </details>
  `;
  root.innerHTML = html;
  
  document.getElementById("copyBest").onclick = async () => {
    const text = best.iso || best.raw;
    try { 
      await navigator.clipboard.writeText(text);
      document.getElementById("copyBest").textContent = "✓ Copied!";
      setTimeout(() => document.getElementById("copyBest").textContent = "📋 Copy Date", 1500);
    } catch {}
  };
  
  document.getElementById("copyRaw").onclick = async () => {
    try { 
      await navigator.clipboard.writeText(best.raw);
      document.getElementById("copyRaw").textContent = "✓ Copied!";
      setTimeout(() => document.getElementById("copyRaw").textContent = "📄 Copy Raw", 1500);
    } catch {}
  };
}

async function getResults() {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
  const injected = await chrome.scripting.executeScript({
    target: {tabId: tab.id},
    func: () => new Promise(resolve => {
      const payload = () => window.__JOB_DATE_FINDER__?.results || [];
      if (payload().length) return resolve(payload());
      const handler = () => { document.removeEventListener("JOB_DATE_READY", handler); resolve(payload()); };
      document.addEventListener("JOB_DATE_READY", handler);
      setTimeout(() => resolve(payload()), 1200);
    })
  });
  return injected?.[0]?.result || [];
}

function loadSettings() {
  chrome.storage.sync.get({ autoCopy: true, notify: true }, (cfg) => {
    document.getElementById("autoCopy").checked = !!cfg.autoCopy;
    document.getElementById("notify").checked = !!cfg.notify;
  });
}
function wireSettings() {
  document.getElementById("autoCopy").addEventListener("change", (e) => {
    chrome.storage.sync.set({ autoCopy: e.target.checked });
  });
  document.getElementById("notify").addEventListener("change", (e) => {
    chrome.storage.sync.set({ notify: e.target.checked });
  });
}

(async () => {
  loadSettings(); wireSettings();
  const results = await getResults();
  render(results);

  // If autoCopy is ON, copy the best automatically when popup opens
  chrome.storage.sync.get({ autoCopy: true }, async (cfg) => {
    if (!cfg.autoCopy) return;
    const best = results?.[0];
    if (!best) return;
    try { await navigator.clipboard.writeText(best.iso || best.raw); } catch {}
  });
})();
