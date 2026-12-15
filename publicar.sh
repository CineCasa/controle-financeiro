#!/bin/sh
# Uso: ./publicar.sh "o que mudou"
set -e
msg="${1:-Atualização}"
git add -A
git commit -m "$msg" || echo "Nada novo para enviar."
git push origin main
echo "Enviado. A Vercel publica em cerca de 1 minuto: https://visorfinances.vercel.app"
