@echo off
chcp 65001 > nul
title 打包会议工作管家

cd /d "%~dp0"
echo ================================================
echo  会议工作管家 - 打包为 Windows 安装包
echo ================================================
echo.
echo 正在打包，首次打包需要下载 Electron 约 150MB，请耐心等待...
echo.

npx electron-builder --win --x64

if errorlevel 1 (
    echo.
    echo 打包失败！请检查错误信息。
) else (
    echo.
    echo 打包成功！安装包位于 dist\ 目录
    explorer dist
)
pause
