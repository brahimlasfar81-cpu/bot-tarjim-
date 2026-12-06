const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const pino = require('pino');
const axios = require('axios');
async function start() {
const { state, saveCreds } = await useMultiFileAuthState('auth');
const sock = makeWASocket({ auth: state, logger: pino({ level: 'silent' }) });
sock.ev.on('creds.update', saveCreds);
sock.ev.on('connection.update', (u) => { if (u.connection === 'open') console.log('Bot wajad'); });
if (!state.creds.registered) {
setTimeout(async () => {
try {
const code = await sock.requestPairingCode('212621678062');
console.log('CODE DIALK :', code);
} catch(e) { console.log('KHATA:', e.message); }
}, 5000);
}
sock.ev.on('messages.upsert', async ({ messages }) => {
const m = messages[0];
if (!m.message || m.key.fromMe) return;
const text = m.message.conversation || m.message.extendedTextMessage?.text || '';
if (!text) return;
const res = await axios.get('https://api.mymemory.translated.net/get', { params: { q: text, langpair: 'ar|en' } });
await sock.sendMessage(m.key.remoteJid, { text: res.data.responseData.translatedText });
});
}
start();
