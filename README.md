# Ruang Kontrol 360 + preview Telegram

## Jalankan
1. Pasang Node.js 18 atau lebih baru (di HP Android bisa lewat Termux: `pkg install nodejs`).
2. Di folder ini:
   `ACCESS_KEY="ganti-kata-sandi-panjang" BOT_TOKEN="token-dari-BotFather" npm start`
3. Buka http://localhost:3000, ketuk layar, tekan Atur, isi kunci akses, lalu Simpan.

## Sumber preview
- Channel publik: cukup isi @username. BOT_TOKEN tidak perlu.
- Grup: masukkan bot ke grup, lalu matikan privacy mode di BotFather (/setprivacy). Keluarkan dan tambahkan lagi botnya.
- Channel privat: jadikan bot sebagai admin.
- Bot: hanya pesan yang masuk ke bot milik token ini.
Grup/privat/bot: pilih di menu "Pakai tautan di atas" setelah ada pesan baru masuk.

## Penting
- Pakai bot BARU. Bot yang sudah memakai webhook atau polling di tempat lain akan bentrok.
- Jangan bagikan token atau mengunggahnya ke GitHub.
- Untuk akses dari internet, pakai hosting yang mendukung Node dan HTTPS.
- Pesan disimpan di memori server saja (3 terakhir per chat), hilang saat restart.
- Riwayat lama tidak bisa diambil bot. Media tampil sebagai [media].
