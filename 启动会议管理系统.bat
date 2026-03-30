@echo off
chcp 65001 > nul
title 会议工作管理系统

:: 检查是否有 Chrome/Edge，用应用模式打开（更像桌面应用）
set "URL=%~dp0index.html"

:: 尝试用 Edge 应用模式打开
where /q msedge.exe 2>nul
if %errorlevel% == 0 (
    start "" "msedge.exe" --app="file:///%URL:\=/%"  --window-size=1300,800 --user-data-dir="%TEMP%\MeetingManager"
    goto :end
)

:: 尝试用 Chrome 应用模式打开
where /q chrome.exe 2>nul
if %errorlevel% == 0 (
    start "" "chrome.exe" --app="file:///%URL:\=/%"  --window-size=1300,800 --user-data-dir="%TEMP%\MeetingManager"
    goto :end
)

:: 找 Chrome 常用路径
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --app="file:///%URL:\=/%"  --window-size=1300,800 --user-data-dir="%TEMP%\MeetingManager"
    goto :end
)
if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" --app="file:///%URL:\=/%"  --window-size=1300,800 --user-data-dir="%TEMP%\MeetingManager"
    goto :end
)
if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
    start "" "%LocalAppData%\Google\Chrome\Application\chrome.exe" --app="file:///%URL:\=/%"  --window-size=1300,800 --user-data-dir="%TEMP%\MeetingManager"
    goto :end
)

:: 找 Edge 常用路径
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app="file:///%URL:\=/%"  --window-size=1300,800 --user-data-dir="%TEMP%\MeetingManager"
    goto :end
)
if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --app="file:///%URL:\=/%"  --window-size=1300,800 --user-data-dir="%TEMP%\MeetingManager"
    goto :end
)

:: 退回到默认浏览器打开
echo 正在用默认浏览器打开...
start "" "%URL%"

:end
