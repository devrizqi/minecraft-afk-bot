require('dotenv').config();
const mineflayer = require('mineflayer');

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseOptionalFloat(value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

const config = {
  host: process.env.MC_HOST || 'localhost',
  port: Number(process.env.MC_PORT) || 25565,
  username: process.env.MC_USERNAME || 'AfkMinerBot',
  version: process.env.MC_VERSION?.trim() || false,
  loginPassword: process.env.MC_LOGIN_PASSWORD || '',
  loginDelayMs: Number(process.env.MC_LOGIN_DELAY_MS) || 3000,
  miningEnabled: String(process.env.MINING_ENABLED || 'true').toLowerCase() === 'true',
  hotbarSlot: Math.min(8, Math.max(0, Number(process.env.MINING_HOTBAR_SLOT) || 0)),
  maxDistance: Number(process.env.MINING_MAX_DISTANCE) || 4,
  yaw: parseOptionalFloat(process.env.MINING_YAW),
  pitch: parseOptionalFloat(process.env.MINING_PITCH) ?? 0,
  reconnectDelayMs: Number(process.env.RECONNECT_DELAY_MS) || 10000,
};

function startBot() {
  console.log(`[BOT] Menghubungkan ke ${config.host}:${config.port} sebagai ${config.username}...`);

  const bot = mineflayer.createBot({
    host: config.host,
    port: config.port,
    username: config.username,
    auth: 'offline',
    version: config.version,
  });

  let isEnded = false;
  let isMining = false;
  let hasSentLogin = false;
  let reconnectScheduled = false;

  function scheduleReconnect() {
    if (reconnectScheduled) return;
    reconnectScheduled = true;
    console.log(`[BOT] Mencoba reconnect dalam ${config.reconnectDelayMs / 1000} detik...`);
    setTimeout(startBot, config.reconnectDelayMs);
  }

  async function runStraightMining() {
    if (isMining || isEnded) return;
    isMining = true;

    try {
      bot.setQuickBarSlot(config.hotbarSlot);

      // Atur arah pandang jika yaw/pitch dikonfigurasi
      const targetYaw = config.yaw !== null ? config.yaw : bot.entity.yaw;
      await bot.look(targetYaw, config.pitch, true);

      console.log('[MINING] Mulai mining lurus di tempat.');

      while (isMining && !isEnded) {
        try {
          const targetBlock = bot.blockAtCursor(config.maxDistance);

          if (targetBlock && targetBlock.boundingBox === 'block') {
            await bot.dig(targetBlock);
          } else {
            await sleep(250);
          }
        } catch (err) {
          // Abaikan error sementara saat blok hilang/lag, lanjut loop
          await sleep(300);
        }
      }
    } catch (err) {
      console.error('[MINING] Error pada loop mining:', err.message);
    } finally {
      isMining = false;
    }
  }

  bot.on('spawn', async () => {
    console.log('[BOT] Berhasil spawn di server.');

    if (config.loginPassword && !hasSentLogin) {
      hasSentLogin = true;
      await sleep(config.loginDelayMs);
      if (isEnded) return;

      console.log('[AUTH] Mengirim perintah /login...');
      bot.chat(`/login ${config.loginPassword}`);
      // Beri jeda sebentar setelah /login sebelum mulai mining
      await sleep(1500);
    }

    if (config.miningEnabled && !isEnded) {
      runStraightMining();
    }
  });

  bot.on('message', (jsonMsg) => {
    const text = jsonMsg.toString().trim();
    if (text) {
      console.log(`[CHAT] ${text}`);
    }
  });

  bot.on('kicked', (reason) => {
    console.warn('[BOT] Terkena kick:', reason);
  });

  bot.on('error', (err) => {
    console.error('[BOT] Error koneksi:', err.message);
  });

  bot.on('end', () => {
    isEnded = true;
    isMining = false;
    console.log('[BOT] Koneksi terputus.');
    scheduleReconnect();
  });
}

startBot();
