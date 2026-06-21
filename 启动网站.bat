@echo off
chcp 65001 >nul
title 济南英雄人物纪念网站

echo ============================================
echo     济南英雄人物纪念网站 - 启动中...
echo ============================================
echo.

:: Check node
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Node.js，请先安装 Node.js
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

:: Check dependencies
if not exist "node_modules" (
    echo [安装] 正在安装依赖...
    call npm install
    echo.
)

:: Build frontend if needed
if not exist "dist" (
    echo [构建] 正在构建前端...
    call npx vite build
    echo.
)

:: Check .env
if not exist ".env" (
    echo [配置] 未检测到 .env 文件，正在从模板创建...
    copy .env.example .env
    echo [提示] 请编辑 .env 文件配置你的 AI API 密钥，否则对话功能不可用
    echo.
)

:: Start server
echo [启动] 服务启动中...
echo.
echo ============================================
echo   网站地址: http://localhost:3001
echo   按 Ctrl+C 停止服务
echo ============================================
echo.

start http://localhost:3001
npx tsx api/server.ts
