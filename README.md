# Job Post Date Finder 📅

A smart browser extension that automatically finds and displays job posting dates on any job board website. Say goodbye to manually searching through source code with Ctrl+U and Ctrl+F!

> **Note:** Currently not working on Greenhouse-hosted job sites.

<img src="assets/image.png" />

## Features ✨

- **🔍 Smart Detection**: Automatically finds job posting dates from multiple sources:
  - JSON-LD structured data (JobPosting schema)
  - Script tags and embedded JSON
  - Meta tags and HTML attributes  
  - Raw HTML content patterns
  - Relative date text (e.g., "posted 3 days ago")

- **🎯 Comprehensive Patterns**: Recognizes various date field names:
  - `datePosted`, `datePublished`, `postedAt`, `createdAt`
  - `publishedAt`, `listedAt`, `submittedAt`, `updatedAt`
  - And many more variations and formats

- **⚡ Instant Access**: Multiple ways to find dates:
  - **Popup**: Click the extension icon or use `Ctrl+Shift+Y`
  - **Context Menu**: Right-click anywhere on the page
  - **Visual Indicator**: Automatic notification when dates are found

- **📋 Quick Copy**: One-click copying to clipboard with visual feedback

- **🔄 SPA Support**: Works with single-page applications and dynamic content

- **⚙️ Customizable**: Auto-copy and notification settings

## Installation 🚀

### Method 1: Developer Mode (Recommended)
1. Download or clone this repository
2. Open Chrome/Edge and go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked" and select the extension folder
5. The extension icon should appear in your toolbar

### Method 2: Manual Installation
1. Open `chrome://extensions/`
2. Drag and drop the extension folder directly onto the page

## Usage 📖

### Quick Start
1. Navigate to any job posting page (LinkedIn, Indeed, company careers page, etc.)
2. **Option A**: Click the extension icon in your toolbar
3. **Option B**: Use keyboard shortcut `Ctrl+Shift+Y` (or `Cmd+Shift+Y` on Mac)
4. **Option C**: Right-click anywhere and select "Find job post date"

### Visual Indicator
When the extension automatically finds a posting date, you'll see a green notification in the top-right corner of the page showing the date. Click it to copy to clipboard!

### What You'll See
- **Best Guess**: The most reliable posting date found
- **Source Information**: Where the date was found (JSON-LD, meta tags, etc.)
- **Multiple Formats**: Raw value, ISO format, and local time
- **Time Context**: How long ago the job was posted
- **All Candidates**: View all detected dates for comparison

## Supported Job Sites 🌐

This extension works on virtually any job site, including:
- LinkedIn Jobs
- Indeed
- Glassdoor
- AngelList/Wellfound
- Stack Overflow Jobs
- Monster
- ZipRecruiter
- Company career pages
- ATS systems (Greenhouse, Workday, etc.)
- And many more!

## Examples of Date Patterns Detected 🔍

The extension looks for patterns like:
```json
"datePosted": "2025-09-23T05:52:44Z"
"date_published": "2025-09-23"
"postedAt": 1695456764
"created_at": "Sep 23, 2025"
```

And also finds relative dates in text:
- "Posted 3 days ago"
- "Listed 1 week ago" 
- "Published about 2 hours ago"

## Settings ⚙️

- **Auto-copy**: Automatically copy the best date to clipboard when found
- **Notifications**: Show browser notifications when dates are detected

Access settings through the extension popup.

## Keyboard Shortcuts ⌨️

- `Ctrl+Shift+Y` (Windows/Linux) or `Cmd+Shift+Y` (Mac): Open date finder popup

## Troubleshooting 🔧

### No Date Found?
- Refresh the page and try again (some sites load content dynamically)
- Check if the page is actually a job posting
- The site might use unusual date formats (let us know!)

### Extension Not Working?
- Make sure it's enabled in `chrome://extensions/`
- Try refreshing the page
- Check browser console for errors

## Technical Details 🛠️

The extension uses multiple detection strategies:
1. **JSON-LD parsing** for structured data
2. **Script tag analysis** for embedded JSON
3. **Meta tag scanning** for standard date attributes  
4. **HTML regex patterns** for inline date strings
5. **Text analysis** for relative date expressions

Results are scored and ranked by reliability, with JobPosting schema data given highest priority.

## Privacy 🔒

- No data is sent to external servers
- All processing happens locally in your browser
- Only requires access to view page content (standard for content scripts)

## Contributing 🤝

Found a site where the extension doesn't work? Open an issue with:
- The URL (if public)
- Example of the date format used
- Screenshot of where the date appears

## Version History 📝

### v1.2.0
- Enhanced visual indicator with click-to-copy
- Improved popup UI with better date formatting
- Added more comprehensive date pattern detection
- Better support for various job site formats

### v1.1.2
- SPA (Single Page Application) support
- Context menu integration
- Auto-copy functionality
- Notification system

## License 📄

MIT License - feel free to use and modify!
