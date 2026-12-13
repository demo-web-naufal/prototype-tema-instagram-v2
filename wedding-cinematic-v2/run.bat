@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  start "Wedding Invitation" http://localhost:8000
  py -m http.server 8000
) else (
  where python >nul 2>nul
  if %errorlevel%==0 (
    start "Wedding Invitation" http://localhost:8000
    python -m http.server 8000
  ) else (
    echo Python belum terpasang. Install Python atau jalankan: npx http-server -p 8000
    pause
  )
)
