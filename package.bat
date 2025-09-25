@echo off
echo Building Job Post Date Finder Extension Package...
echo.

REM Create build directory
if not exist "build" mkdir build

REM Create zip package for Chrome Web Store
echo Creating extension package...
powershell -Command "Compress-Archive -Path 'manifest.json','background.js','content.js','popup.html','popup.js','README.md','PRIVACY_POLICY.md' -DestinationPath 'build/job-post-date-finder-v1.2.0.zip' -Force"

REM Create distribution zip with all files
echo Creating full distribution package...
powershell -Command "Compress-Archive -Path '*' -Exclude 'build','*.git*','package.bat' -DestinationPath 'build/job-post-date-finder-full-v1.2.0.zip' -Force"

echo.
echo ✅ Packages created successfully in 'build' folder:
echo    - job-post-date-finder-v1.2.0.zip (Chrome Web Store)
echo    - job-post-date-finder-full-v1.2.0.zip (Full distribution)
echo.
echo Ready for publishing! 🚀
pause
