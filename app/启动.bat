@echo off
chcp 65001 > nul
title 会议工作管家

cd /d "%~dp0"
echo 正在启动会议工作管家...

:: 检查是否已安装依赖
if not exist "node_modules\electron" (
    echo 首次运行，正在安装依赖（约需1-3分钟）...
    npm install --save-dev electron@29 electron-builder@24
    if errorlevel 1 (
        echo 依赖安装失败，请检查网络连接
        pause
        exit /b 1
    )
    echo 依赖安装完成！
)

:: 启动 Electron 应用
npx electron .

