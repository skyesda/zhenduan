@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
if exist "app\runtime\node.exe" (
  cd app
  "runtime\node.exe" server\launch.mjs
  if errorlevel 1 goto failed
  exit /b 0
)
where node >nul 2>nul
if errorlevel 1 (
  echo 请安装 Node.js 24 或使用 Windows 免安装版。
  pause
  exit /b 1
)
if not exist "node_modules\playwright-core\index.mjs" (
  call npm.cmd ci --no-audit --no-fund
  if errorlevel 1 goto failed
)
if not exist "dist\index.html" (
  call npm.cmd run build
  if errorlevel 1 goto failed
)
node server/launch.mjs
if errorlevel 1 goto failed
exit /b 0
:failed
echo 无法启动，请先完整解压，检查端口或查看使用说明。
pause
exit /b 1
