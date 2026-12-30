# Minecraft AFK Straight-Mining Bot

Bot AFK Minecraft untuk server **cracked/offline-mode** dengan fitur:
- Auto `/login <password>` saat masuk server
- Mining lurus di tempat tanpa bergerak (`bot.blockAtCursor` + `bot.dig`)
- Auto-reconnect jika koneksi terputus atau server restart

## 1. Setup Lokal / VPS

1. Masuk ke folder project:
   ```bash
   cd minecraft-afk-bot
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Salin `.env.example` menjadi `.env` lalu isi konfigurasinya:
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   - `MC_HOST`: IP atau domain server Minecraft target
   - `MC_PORT`: Port server (default `25565`)
   - `MC_USERNAME`: Username akun bot
   - `MC_LOGIN_PASSWORD`: Password untuk `/login`
   - `MINING_YAW`: Kosongkan jika ingin memakai arah hadap terakhir, atau isi dalam radian (`0` = Selatan, `1.5708` = Barat, `3.1416` = Utara, `-1.5708` = Timur)

4. Jalankan untuk tes:
   ```bash
   npm start
   ```

## 2. Jalankan 24/7 di VPS dengan PM2

Install PM2 secara global (jika belum ada):
```bash
npm install -g pm2
```

Jalankan bot di background:
```bash
pm2 start ecosystem.config.js
```

Perintah berguna PM2:
- Lihat log bot: `pm2 logs minecraft-afk-bot`
- Restart bot: `pm2 restart minecraft-afk-bot`
- Stop bot: `pm2 stop minecraft-afk-bot`
- Agar otomatis jalan lagi saat VPS reboot:
  ```bash
  pm2 save
  pm2 startup
  ```
