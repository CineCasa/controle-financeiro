#!/bin/sh
# Uso: ./publicar.sh "o que mudou"
set -e
msg="${1:-Atualização}"
python3 tools/build.py web || true
git add -A
git commit -m "$msg" || echo "Nada novo para enviar."
git push origin main
echo "Enviado. A Vercel publica em cerca de 1 minuto: https://visorfinances.vercel.app"
