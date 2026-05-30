@echo off
cd /d "%~dp0"
echo ================================
echo   高考大学地图
echo ================================
echo.
echo 正在启动服务器...
start http://localhost:8899/index.html
python -m http.server 8899
pause
