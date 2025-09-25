# Installation Guide

## Method 1: Load Unpacked Extension (Developer Mode)

### For Chrome/Chromium/Edge:

1. **Download the Extension**
   - Download the latest release from GitHub
   - Extract the ZIP file to a folder on your computer

2. **Open Extensions Page**
   - Open your browser (Chrome, Edge, etc.)
   - Navigate to `chrome://extensions/` (or `edge://extensions/`)
   - Or click the three dots menu → More tools → Extensions

3. **Enable Developer Mode**
   - Toggle "Developer mode" ON in the top-right corner

4. **Load the Extension**
   - Click "Load unpacked" button
   - Select the folder where you extracted the extension
   - The extension should now appear in your extensions list

5. **Pin the Extension (Optional)**
   - Click the puzzle piece icon in your toolbar
   - Click the pin icon next to "Job Post Date Finder"
   - The extension icon will now be visible in your toolbar

### For Firefox:

1. **Open Add-ons Page**
   - Navigate to `about:debugging#/runtime/this-firefox`
   - Or go to about:addons → Settings gear → Debug Add-ons

2. **Load Temporary Add-on**
   - Click "Load Temporary Add-on"
   - Select the `manifest.json` file from the extension folder

**Note**: In Firefox, the extension will be removed when you restart the browser (temporary installation).

## Method 2: Chrome Web Store (When Available)

Once published to the Chrome Web Store:
1. Go to the Chrome Web Store
2. Search for "Job Post Date Finder"
3. Click "Add to Chrome"
4. Confirm installation

## Verification

After installation:
1. Visit any job posting website (LinkedIn, Indeed, etc.)
2. You should see a green notification appear automatically
3. Or click the extension icon to manually check for dates
4. Try the keyboard shortcut: `Ctrl+Shift+Y`

## Troubleshooting

**Extension doesn't appear**: 
- Make sure Developer mode is enabled
- Try refreshing the extensions page

**Not working on websites**:
- Refresh the job posting page
- Check if the page actually contains job posting data
- Open browser console (F12) to check for errors

**Need help?**: Create an issue on our GitHub repository with details about the problem.
