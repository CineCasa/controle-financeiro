@echo off
rem Uso: publicar.bat "o que mudou"
set MSG=%~1
if "%MSG%"=="" set MSG=Atualizacao
python tools\build.py web
git add -A
git commit -m "%MSG%"
git push origin main
if errorlevel 1 (echo Algo deu errado. Leia a mensagem acima. & pause & exit /b 1)
echo Enviado. A Vercel publica em cerca de 1 minuto: https://visorfinances.vercel.app
pause
