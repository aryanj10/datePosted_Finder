# Release Notes

## Version 1.2.0 (September 25, 2025)

### 🎉 New Features
- **Visual Indicator**: Beautiful green notification appears automatically when job dates are detected
- **Click-to-Copy Indicator**: Click the notification to instantly copy the date
- **Enhanced UI**: Completely redesigned popup with modern styling and better information display
- **Time Context**: Shows "X days ago" format alongside standard dates
- **Dual Copy Options**: Copy formatted date or raw date value separately

### 🔍 Improved Detection
- **Expanded Pattern Recognition**: Added support for more date field variations (`listedAt`, `submittedAt`, `updatedAt`, etc.)
- **Better Job Site Support**: Improved compatibility with various ATS systems and job boards
- **Enhanced Regex Patterns**: More robust detection of ISO dates and embedded JSON
- **Direct HTML Scanning**: Finds dates in HTML attributes and content

### 🎨 UI/UX Improvements
- **Modern Design**: Gradient backgrounds, better typography, hover effects
- **Visual Feedback**: Copy buttons change state when clicked
- **Organized Information**: Clear hierarchy with badges, time context, and source information
- **Responsive Layout**: Better spacing and alignment throughout the interface

### 🐛 Bug Fixes
- Fixed edge cases in date parsing and normalization
- Improved handling of malformed JSON in script tags
- Better error handling for clipboard operations
- Enhanced compatibility with dynamic content loading

### 🛠️ Technical Improvements
- Optimized content script performance
- Better debouncing for mutation observers
- Enhanced SPA (Single Page Application) support
- Improved scoring algorithm for date reliability

---

## Version 1.1.2 (Previous)

### Features
- Basic date detection from multiple sources
- JSON-LD and script tag parsing
- Context menu integration
- Auto-copy functionality
- Keyboard shortcuts (Ctrl+Shift+Y)
- Settings for notifications and auto-copy

---

## Upcoming Features (Roadmap)

- 🌐 Support for more international date formats
- 📊 Date freshness scoring and warnings
- 🔄 Automatic refresh detection for updated postings
- 📱 Mobile browser support improvements
- 🎯 Job board specific optimizations
- 📈 Usage analytics (privacy-focused)
