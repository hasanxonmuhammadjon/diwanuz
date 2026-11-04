#!/bin/zsh
# Turkiy Devon on this computer, for presentations: double-click to start, close the window to stop.
# The private sources in "foydalanish uchun manbalar/" are used here, so the dictionary shows its definitions.
cd "$(dirname "$0")" || exit 1
echo "Turkiy Devon tayyorlanmoqda, bir daqiqa kuting…"
[ -d node_modules ] || npm install || exit 1
npm run build || { echo "Build bo'lmadi — xatoni Claude'ga yuboring."; read; exit 1; }
(sleep 3; open "http://localhost:3100") &
echo "Sayt ochildi: http://localhost:3100  (to'xtatish uchun bu oynani yoping)"
npm run start -- -p 3100
