@echo off
if exist "%ProgramFiles(x86)%\cloudflared\cloudflared.exe" (
  echo Opening Cloudflare Quick Tunnel to http://127.0.0.1:3080 ...
  "%ProgramFiles(x86)%\cloudflared\cloudflared.exe" tunnel --url http://127.0.0.1:3080
  exit /b 0
)
where cloudflared >nul 2>&1
if %errorlevel%==0 (
  echo Opening Cloudflare Quick Tunnel to http://127.0.0.1:3080 ...
  cloudflared tunnel --url http://127.0.0.1:3080
) else (
  echo Opening localhost.run SSH Tunnel to http://127.0.0.1:3080 ...
  ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R 80:127.0.0.1:3080 nokey@localhost.run
)
