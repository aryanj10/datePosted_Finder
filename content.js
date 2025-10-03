// === Job Post Date Finder (rescan + SPA-aware) ===

// ---- patterns & utils (same idea as before but trimmed) ----------------
const KEY_PATTERNS = [
  // Standard variations
  /^dateposted$/i, /^date_posted$/i, /^datePosted$/i,
  /^datepublished$/i, /^date_published$/i, /^datePublished$/i,
  /^postedat$/i, /^posted_at$/i, /^postedAt$/i,
  /^createdat$/i, /^created_at$/i, /^createdAt$/i,
  /^publishedat$/i, /^published_at$/i, /^publishedAt$/i,
  /^listedat$/i, /^listed_at$/i, /^listedAt$/i,
  /^submittedat$/i, /^submitted_at$/i, /^submittedAt$/i,
  /^updatedat$/i, /^updated_at$/i, /^updatedAt$/i,
  /^modifiedat$/i, /^modified_at$/i, /^modifiedAt$/i,
  
  // Simple field names
  /^timestamp$/i, /^created$/i, /^posted$/i, /^published$/i,
  /^date$/i, /^time$/i, /^datetime$/i,
  
  // Job-specific patterns
  /^job_posted$/i, /^job_created$/i, /^job_published$/i,
  /^post_date$/i, /^publish_date$/i, /^create_date$/i,
  /^listing_date$/i, /^application_date$/i,
  
  // More flexible patterns for job sites
  /(date|post|publish|create|list|submit|update|modify).{0,15}(date|time|at|on)/i,
  /(job|position|role|listing).{0,10}(date|time|posted|created|published)/i,
  /application.{0,10}(date|deadline|due)/i,
  
  // Catch common variations with underscores
  /^[a-z_]*?(post|publish|create|list|submit|update).*?(date|time|at).*?$/i
];

const RELATIVE_RE = /\bposted\s*(about\s*)?(\d+)\s*(hour|day|week|month|year)s?\s*ago\b/i;

function isLikelyKey(k){
  // Quick high-priority exact matches
  const exactMatches = new Set([
    'dateposted', 'date_posted', 'datePosted',
    'datepublished', 'date_published', 'datePublished', 
    'postedat', 'posted_at', 'postedAt',
    'createdat', 'created_at', 'createdAt',
    'publishedat', 'published_at', 'publishedAt',
    'listedat', 'listed_at', 'listedAt',
    'submittedat', 'submitted_at', 'submittedAt',
    'updatedat', 'updated_at', 'updatedAt',
    'modifiedat', 'modified_at', 'modifiedAt',
    'timestamp', 'created', 'posted', 'published',
    'date', 'time', 'datetime'
  ]);
  
  if (exactMatches.has(k.toLowerCase())) return true;
  
  // Pattern matching for flexible detection
  return KEY_PATTERNS.some(rx => rx.test(k));
}
function normalizeDate(val){
  const out = { raw: String(val), iso: null };
  
  // Handle epoch timestamps
  if (/^\d{10,13}$/.test(out.raw)) { 
    const n = Number(out.raw); 
    const ms = out.raw.length === 13 ? n : n*1000;
    const d = new Date(ms); 
    if (!isNaN(d)) { out.iso = d.toISOString(); return out; }
  }
  
  // Enhanced date parsing with better timezone support
  const cands = [
    out.raw,
    out.raw.replace?.(/\//g,'-'), // Convert slashes to dashes
    out.raw.replace?.(/(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})[+-]\d{2}:\d{2}/, '$1Z'), // Convert timezone to Z
    out.raw.replace?.(/(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})-\d{2}:\d{2}/, '$1Z'), // Handle negative timezones
  ];
  
  for(const c of cands){ 
    if (c) {
      const t = Date.parse(c); 
      if(!isNaN(t)){ 
        out.iso = new Date(t).toISOString(); 
        break; 
      } 
    }
  }
  
  return out;
}
function score(source){
  if (source.includes("JobPosting")) return 100;
  if (source.startsWith("JSON-LD")) return 90;
  if (source.startsWith("script-JSON")) return 85;
  if (source.startsWith("meta")) return 70;
  if (source.startsWith("HTML regex")) return 60;
  if (source.startsWith("relative")) return 45;
  return 20;
}
function dedupe(items){
  const seen = new Set();
  return items.filter(x => { const k = (x.iso||x.raw)+'|'+x.key+'|'+x.source; if(seen.has(k)) return false; seen.add(k); return true; });
}
function finalize(list){
  return [...list].sort((a,b)=> (score(b.source)+(b.iso?5:0)) - (score(a.source)+(a.iso?5:0)));
}

// ---- extractors ---------------------------------------------------------
function fromJSONLD(){
  const out = [];
  const nodes = [...document.querySelectorAll('script[type="application/ld+json"]')];
  for (const s of nodes){
    const txt = s.textContent || "";
    try{
      const data = JSON.parse(txt);
      const arr = Array.isArray(data) ? data : [data];
      for(const obj of arr){
        const isJob = obj?.["@type"] === "JobPosting";
        const stack = [obj];
        while(stack.length){
          const cur = stack.pop();
          if (cur && typeof cur === "object"){
            for(const [k,v] of Object.entries(cur)){
              if (isLikelyKey(k) && (typeof v === "string" || typeof v === "number")){
                const n = normalizeDate(v);
                out.push({key:k, raw:n.raw, iso:n.iso, source:isJob?'JSON-LD(JobPosting)':'JSON-LD'});
              }
              if (v && typeof v === "object") stack.push(v);
            }
          }
        }
        // direct hint
        if (obj?.datePosted){
          const n = normalizeDate(obj.datePosted);
          out.push({key:'datePosted', raw:n.raw, iso:n.iso, source:isJob?'JSON-LD(JobPosting)':'JSON-LD'});
        }
      }
    }catch{}
  }
  return out;
}

function fromAnyScriptJSON(){
  const out = [];
  const scripts = [...document.querySelectorAll('script')]; // ANY type (Ashby uses custom)
  for (const s of scripts){
    const txt = s.textContent || "";
    try{
      JSON.parse(txt, (k,v) => {
        if (k && isLikelyKey(k) && (typeof v === "string" || typeof v === "number")){
          const n = normalizeDate(v);
          out.push({key:k, raw:n.raw, iso:n.iso, source:'script-JSON'});
        }
        return v;
      });
    }catch{
      // Enhanced regex patterns for greenhouse and complex structures
      const patterns = [
        // Original pattern
        /"([A-Za-z0-9_:-]{3,60})"\s*:\s*("([^"]+)"|(\d{10,13}))/gi,
        // Greenhouse specific pattern for published_at
        /"published_at"\s*:\s*"([^"]+)"/gi,
        // General patterns for complex nested structures
        /"(datePosted|datePublished|postedAt|createdAt|publishedAt|published_at|created_at|posted_at|job_posted|listing_date)"\s*:\s*"([^"]+)"/gi,
        // Timestamp patterns
        /"(published_at|datePosted|datePublished|postedAt|createdAt|publishedAt|created_at|posted_at)"\s*:\s*(\d{10,13})/gi,
        // ISO date patterns in text
        /(20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?[+-]\d{2}:\d{2})/g
      ];
      
      for (const pattern of patterns) {
        let m;
        while((m = pattern.exec(txt))){
          let k, val;
          if (pattern.source.includes('published_at')) {
            // Special handling for published_at pattern
            k = 'published_at';
            val = m[1];
          } else if (m.length === 5) {
            // Standard key-value pattern
            k = m[1];
            val = m[3] ?? m[4];
          } else if (m.length === 4) {
            // Three-group pattern
            k = m[1];
            val = m[2];
          } else if (m.length === 2) {
            // ISO date pattern
            k = 'detected_date';
            val = m[1];
          }
          
          if (k && val && (k === 'published_at' || isLikelyKey(k) || k === 'detected_date')) {
            const n = normalizeDate(val);
            out.push({key:k, raw:n.raw, iso:n.iso, source:'script-JSON(regex)'});
          }
        }
      }
    }
  }
  return out;
}

function fromMetaAndHTML(){
  const out = [];
  // meta
  const metas = [
    'meta[property="article:published_time"]',
    'meta[name="date"]',
    'meta[name="publishdate"]',
    'meta[name="pubdate"]',
    'meta[itemprop="datePublished"]',
    'meta[itemprop="datePosted"]',
    'meta[property="og:updated_time"]',
    'time[datetime]'
  ];
  for (const sel of metas){
    const el = document.querySelector(sel);
    if (!el) continue;
    const val = el.getAttribute('content') || el.getAttribute('datetime');
    if (!val) continue;
    const n = normalizeDate(val);
    out.push({key: sel, raw:n.raw, iso:n.iso, source:'meta'});
  }

  // raw HTML regex (catches what you see in view-source)
  const html = document.documentElement?.outerHTML || "";
  const htmlRX = [
    // Standard date fields
    /"(dateposted|date_posted|datePosted)"\s*:\s*"([^"]+)"/ig,
    /"(datepublished|date_published|datePublished)"\s*:\s*"([^"]+)"/ig,
    /"(postedat|posted_at|postedAt)"\s*:\s*"([^"]+)"/ig,
    /"(createdat|created_at|createdAt)"\s*:\s*"([^"]+)"/ig,
    /"(publishedat|published_at|publishedAt)"\s*:\s*"([^"]+)"/ig,
    /"(listedat|listed_at|listedAt)"\s*:\s*"([^"]+)"/ig,
    /"(submittedat|submitted_at|submittedAt)"\s*:\s*"([^"]+)"/ig,
    /"(updatedat|updated_at|updatedAt)"\s*:\s*"([^"]+)"/ig,
    // Timestamp formats
    /"(dateposted|date_posted|datePosted|postedat|posted_at|postedAt|datepublished|date_published|datePublished|createdat|created_at|createdAt|publishedat|published_at|publishedAt|listedat|listed_at|listedAt)"\s*:\s*(\d{10,13})\b/ig,
    // Common job site patterns
    /"(job_date|posting_date|application_date|deadline)"\s*:\s*"([^"]+)"/ig,
    /"(created|posted|published|listed|submitted|updated)"\s*:\s*"([^"]+)"/ig,
    // Enhanced support for published_at and similar patterns
    /"(published_at|created_at|posted_at|updated_at|listed_at|submitted_at)"\s*:\s*"([^"]+)"/ig,
    // ISO date patterns in HTML (enhanced with timezone support)
    /\b(20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?(?:Z|[+-]\d{2}:\d{2})?)\b/g,
    // Timezone-aware date patterns
    /"[^"]*?(20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?[+-]\d{2}:\d{2})[^"]*?"/g,
    // Date attributes in HTML elements
    /datetime\s*=\s*["']([^"']+)["']/ig,
    /content\s*=\s*["'](20\d{2}-\d{2}-\d{2}[^"']*?)["']/ig
  ];
  for (const rx of htmlRX){
    let m;
    while((m = rx.exec(html))){
      let key, val;
      if (m.length === 2) {
        // For patterns that capture just the date (like ISO patterns)
        key = 'detected'; 
        val = m[1];
      } else {
        // For patterns with key-value pairs
        key = m[1]; 
        val = m[2] || m[1];
      }
      if (val) {
        const n = normalizeDate(val);
        out.push({key, raw:n.raw, iso:n.iso, source:'HTML regex'});
      }
    }
  }

  // visible relative text
  const text = document.body?.innerText || "";
  const rel = RELATIVE_RE.exec(text);
  if (rel){
    const n = parseInt(rel[2],10); const unit = rel[3].toLowerCase(); const d = new Date();
    if (unit==='hour') d.setHours(d.getHours()-n);
    else if(unit==='day') d.setDate(d.getDate()-n);
    else if(unit==='week') d.setDate(d.getDate()-7*n);
    else if(unit==='month') d.setMonth(d.getMonth()-n);
    else if(unit==='year') d.setFullYear(d.getFullYear()-n);
    out.push({key:'relative', raw:`posted ${n} ${unit} ago`, iso:d.toISOString(), source:'relative'});
  }

  return out;
}

// ---- runner with rescan & SPA hooks ------------------------------------
let lastResultsStr = "";
let lastEmitTs = 0;

function scanAndEmit(reason="scan"){
  const results = finalize(dedupe([
    ...fromJSONLD(),
    ...fromAnyScriptJSON(),
    ...fromMetaAndHTML()
  ]));
  const payload = JSON.stringify(results.slice(0,5)); // compact diff key

  // debounce identical payloads
  if (payload === lastResultsStr && Date.now()-lastEmitTs < 1500) return;
  lastResultsStr = payload; lastEmitTs = Date.now();

  window.__JOB_DATE_FINDER__ = { results };
  document.dispatchEvent(new CustomEvent("JOB_DATE_READY"));
  
  try { chrome.runtime?.sendMessage({ type:"JOB_DATE_RESULTS", results, reason }); } catch {}
}

// run a few times after startup (Ashby often injects late)
function scheduleInitialPasses(){
  scanAndEmit("initial-0");
  setTimeout(()=>scanAndEmit("initial-500"), 500);
  setTimeout(()=>scanAndEmit("initial-1500"), 1500);
  setTimeout(()=>scanAndEmit("initial-3000"), 3000);
}

// observe DOM changes (script/json added later)
const mo = new MutationObserver(() => {
  // small debounce
  clearTimeout(mo._t); mo._t = setTimeout(()=>scanAndEmit("mutation"), 120);
});

// hook SPA navigations (pushState/replaceState/popstate)
(function hookHistory(){
  const _ps = history.pushState; const _rs = history.replaceState;
  history.pushState = function(){ const r = _ps.apply(this, arguments); setTimeout(()=>scanAndEmit("pushState"), 200); return r; };
  history.replaceState = function(){ const r = _rs.apply(this, arguments); setTimeout(()=>scanAndEmit("replaceState"), 200); return r; };
  window.addEventListener("popstate", ()=> setTimeout(()=>scanAndEmit("popstate"), 200));
})();

// start
if (document.readyState === "loading"){
  document.addEventListener("DOMContentLoaded", scheduleInitialPasses, { once:true });
} else {
  scheduleInitialPasses();
}

// begin observing after DOM ready
window.addEventListener("load", () => {
  mo.observe(document.documentElement || document.body, { childList:true, subtree:true });
  // one more after load settles
  setTimeout(()=>scanAndEmit("post-load-1000"), 1000);
});
