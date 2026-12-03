// Bir Derdim Var — GERÇEK sunucu
// Express + Socket.io. Bot yok, simüle kullanıcı yok, sahte mesaj yok.
// Eşleşme sadece o anda gerçekten çevrimiçi olan iki kişi arasında olur.
// Kimse yoksa kullanıcı beklemede kalır — asla bot uydurulmaz.

require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const cors = require('cors');
const multer = require('multer');
const { Server } = require('socket.io');

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';
const MAX_PHOTO_MB = parseInt(process.env.MAX_PHOTO_MB || '5', 10);
// Yönetici paneli şifresi: ADMIN_PASSWORD ortam değişkeninden okunur.
// Üretimde mutlaka güçlü bir değerle değiştirilmelidir (varsayılan yalnızca yereldir).
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'changeme';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// ---- Klasörler ----
const UPLOAD_DIR = path.join(__dirname, 'public', 'uploads');
const DATA_DIR = path.join(__dirname, 'data');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.writeFileSync(path.join(UPLOAD_DIR, '.gitkeep'), '', { flag: 'a' });
fs.writeFileSync(path.join(DATA_DIR, '.gitkeep'), '', { flag: 'a' });

// ---- Mesaj / fotoğraf geçmişi (işletici erişimi, moderasyon için) ----
// Her odanın mesajları ve fotoğraf bağlantıları data/messages.jsonl dosyasına
// yazılır: oda kimliği, zaman, gönderen rumuz, yazı veya fotoğraf bağlantısı.
// Gerçek kimlik bilgisi tutulmaz. Otomatik silme yoktur (MVP); işletici
// dosyayı silerek temizler. Bu işleme Gizlilik Politikası ve KVKK
// Aydınlatma Metni'nde açıklanmıştır.
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.jsonl');
function logMessage(entry) {
  const line = JSON.stringify({ at: new Date().toISOString(), ...entry }) + '\n';
  fs.appendFile(MESSAGES_FILE, line, () => {});
}
function readMessages() {
  try {
    const raw = fs.readFileSync(MESSAGES_FILE, 'utf-8');
    return raw.split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  } catch { return []; }
}

// ---- Fotoğraf + sesli mesaj yükleme (MVP: yerel dosya. S3 sonraki adım.) ----
// Resim veya ses, en fazla MAX_PHOTO_MB. Başka dosya / daha büyük dosya 400 JSON döner.
const AUDIO_EXTS = ['.webm', '.mp4', '.m4a', '.mp3', '.ogg', '.aac'];
const IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isAudio = file.mimetype.startsWith('audio/');
    const allowed = isAudio ? AUDIO_EXTS : IMAGE_EXTS;
    const safeExt = allowed.includes(ext) ? ext : (isAudio ? '.webm' : '.jpg');
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${safeExt}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: MAX_PHOTO_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype) ||
        /^(audio\/webm|audio\/mp4|audio\/mpeg|audio\/ogg|audio\/x-m4a|audio\/aac)$/.test(file.mimetype)) cb(null, true);
    else cb(new Error('Sadece resim veya ses dosyası gönderilebilir.'));
  },
});

const uploadFields = upload.fields([{ name: 'photo', maxCount: 1 }, { name: 'audio', maxCount: 1 }]);
app.post('/api/upload', uploadFields, (req, res) => {
  const file = (req.files && (req.files.photo?.[0] || req.files.audio?.[0])) || null;
  if (!file) return res.status(400).json({ ok: false, error: 'Dosya alınamadı.' });
  const kind = file.mimetype.startsWith('audio/') ? 'voice' : 'photo';
  return res.json({ ok: true, url: `/uploads/${file.filename}`, kind });
});

// Yükleme hataları (yanlış dosya türü / boyut) 400 JSON dönsün, 500 + yığın olmasın.
app.use('/api/upload', (err, _req, res, _next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ ok: false, error: `Dosya en fazla ${MAX_PHOTO_MB} MB olabilir.` });
  }
  if (err) return res.status(400).json({ ok: false, error: err.message || 'Yükleme başarısız. Sadece resim veya ses dosyası gönderilebilir.' });
  return res.status(400).json({ ok: false, error: 'Yükleme başarısız.' });
});

// Basit güvenlik başlıkları (helmet yok, MVP için yeterli).
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

// Fotoğraflar sohbet bitince silinmez (MVP). Kalıcı silme / S3 geçişi README'de.
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '1d' }));
app.use(express.static(path.join(__dirname, 'public')));

// ---- Canlı durum (kişisel veri yok) ----
function stats() {
  return {
    ok: true,
    online: users.size,
    searching: queue.length,
    activeChats: rooms.size,
    // Dürüstlük için: bot sayısı her zaman 0'dır.
    bots: 0,
    now: new Date().toISOString(),
  };
}
app.get('/api/health', (_req, res) => res.json({ ok: true, ...stats() }));
app.get('/api/stats', (_req, res) => res.json(stats()));

// ---- Yönetici paneli API'si (yalnızca işletici) ----
// Giriş: POST /api/admin/login { password } -> { ok, token }
// Token 8 saat geçerlidir, isteklerde x-admin-token başlığıyla gönderilir.
const adminTokens = new Map(); // token -> son geçerlilik zamanı
function requireAdmin(req, res, next) {
  const token = req.headers['x-admin-token'];
  const exp = token && adminTokens.get(token);
  if (!exp || exp < Date.now()) return res.status(401).json({ ok: false, error: 'Yetkisiz. Önce yönetici girişi yapın.' });
  next();
}
app.post('/api/admin/login', (req, res) => {
  if (String((req.body && req.body.password) || '') !== ADMIN_PASSWORD) {
    return res.status(401).json({ ok: false, error: 'Şifre yanlış.' });
  }
  const token = crypto.randomBytes(24).toString('hex');
  adminTokens.set(token, Date.now() + 8 * 60 * 60 * 1000);
  res.json({ ok: true, token });
});
app.get('/api/admin/rooms', requireAdmin, (_req, res) => {
  const rooms = {};
  for (const m of readMessages()) {
    if (!m.roomId) continue;
    const r = (rooms[m.roomId] = rooms[m.roomId] || { roomId: m.roomId, participants: [], count: 0, photos: 0, voices: 0, firstAt: m.at, lastAt: m.at });
    if (m.from && !r.participants.includes(m.from)) r.participants.push(m.from);
    r.count++;
    if (m.type === 'photo') r.photos++;
    if (m.type === 'voice') r.voices++;
    if (m.at < r.firstAt) r.firstAt = m.at;
    if (m.at > r.lastAt) r.lastAt = m.at;
  }
  const list = Object.values(rooms).sort((a, b) => (a.lastAt < b.lastAt ? 1 : -1));
  res.json({ ok: true, rooms: list });
});
app.get('/api/admin/rooms/:roomId', requireAdmin, (req, res) => {
  const roomId = String(req.params.roomId || '');
  if (!/^[A-Za-z0-9-]+$/.test(roomId)) return res.status(400).json({ ok: false, error: 'Geçersiz oda kimliği.' });
  const messages = readMessages().filter((m) => m.roomId === roomId);
  res.json({ ok: true, roomId, messages });
});

// ---- Gerçek zamanlı eşleşme durumu ----
// users: socketId -> { nickname, mode, interests, status, partnerId, blocked:Set, joinedAt, lastMessageAt }
const users = new Map();
// queue: socketId listesi, bekleme sırasına göre (en eski başta)
const queue = [];
// pairs: socketId -> partnerSocketId (yalnızca iki taraf da canlıyken)
const pairs = new Map();

// ---- Sohbete devam (yenileyince sohbet bitmez) ----
// Oda 3 dakika boyunca açık tutulur. Biri bağlantısı koparsa / sayfayı
// yenilerse oda hemen kapanmaz; aynı oda + jetonla geri dönerse sohbet
// kaldığı yerden devam eder. 3 dakika dolarsa oda kapanır.
const RECONNECT_WINDOW_MS = parseInt(process.env.RECONNECT_WINDOW_MS || '180000', 10);
// rooms: roomId -> { roomId, commonInterests, createdAt, timer, members: Map<token, member> }
// member: { nickname, mode, interests, token, socketId|null }
const rooms = new Map();
function roomHistory(roomId) {
  return readMessages().filter((m) => m.roomId === roomId).slice(-50)
    .map((m) => ({ type: m.type, from: m.from, text: m.text || null, url: m.url || null, at: m.at }));
}
function cancelRoomTimer(room) {
  if (room && room.timer) { clearTimeout(room.timer); room.timer = null; }
}
function livePartnerSocket(room, mySocketId) {
  for (const m of room.members.values()) {
    if (m.socketId && m.socketId !== mySocketId) return m.socketId;
  }
  return null;
}
function otherMember(room, token) {
  for (const [t, m] of room.members.entries()) {
    if (t !== token) return m;
  }
  return null;
}
// Odayı kapat: canlı üyeleri sıfırla, skipSocketId hariç diğerlerine chat-ended gönder.
function endRoom(roomId, reason, skipSocketId) {
  const room = rooms.get(roomId);
  if (!room) return;
  cancelRoomTimer(room);
  rooms.delete(roomId);
  for (const member of room.members.values()) {
    const sid = member.socketId;
    if (!sid) continue;
    pairs.delete(sid);
    const u = users.get(sid);
    if (u) { u.status = 'idle'; u.partnerId = null; u.roomId = null; u.reconnectToken = null; }
    if (sid !== skipSocketId) io.to(sid).emit('chat-ended', { reason: reason || 'ended' });
  }
}

const MODES = ['dertlesmek', 'eglenmek', 'flort'];
const MODE_LABEL = { dertlesmek: 'Dertleşmek', eglenmek: 'Eğlenmek', flort: 'Flört' };

function broadcastStats() {
  io.emit('stats', { online: users.size, searching: queue.length, activeChats: pairs.size });
}

function removeFromQueue(socketId) {
  const i = queue.indexOf(socketId);
  if (i !== -1) queue.splice(i, 1);
}

function queuePosition(socketId) {
  const i = queue.indexOf(socketId);
  return i === -1 ? 0 : i + 1;
}

function endPair(socketId, reason) {
  const me = users.get(socketId);
  if (!me || !me.roomId) return;
  // endRoom: başlatana chat-ended gönderme (istemci kendi geçişini yapar),
  // karşı tarafa bildir. Oda ve jetonlar silinir, geri dönüş kapanır.
  endRoom(me.roomId, reason, socketId);
}

function tryMatch() {
  // En uzun bekleyeni önce eşleştir. Bot yok: aday yoksa kimse eşleşmez.
  // Mod filtre değildir: farklı mod seçenler de eşleşir, mod yalnızca
  // sohbette gösterilen bir bilgidir. İlgi alanı seçimi yoktur.
  // Kuyruktaki ilk uygun kişiyle eşleşilir, yoksa beklenir.
  for (let qi = 0; qi < queue.length; qi++) {
    const seekerId = queue[qi];
    const seeker = users.get(seekerId);
    if (!seeker || seeker.status !== 'searching') continue;

    const waitedSec = (Date.now() - seeker.searchStartedAt) / 1000;

    let bestId = null;
    for (let cj = 0; cj < queue.length; cj++) {
      if (cj === qi) continue;
      const candId = queue[cj];
      const cand = users.get(candId);
      if (!cand || cand.status !== 'searching') continue;
      if (seeker.blocked.has(candId) || cand.blocked.has(seekerId)) continue;
      if ((seeker.blockedNicknames && seeker.blockedNicknames.has(cand.nickname)) ||
          (cand.blockedNicknames && cand.blockedNicknames.has(seeker.nickname))) continue;
      bestId = candId;
      break;
    }

    if (!bestId) continue;

    const partner = users.get(bestId);
    removeFromQueue(seekerId);
    removeFromQueue(bestId);

    // Oda kimliği + kişi başı geri dönüş jetonu. Jeton yalnızca o kişiye
    // verilir; başkasının odaya girmesini engeller. Oda 3 dk bekletilebilir.
    const roomId = `oda-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
    const seekerToken = crypto.randomBytes(16).toString('hex');
    const partnerToken = crypto.randomBytes(16).toString('hex');
    seeker.roomId = roomId;
    partner.roomId = roomId;
    seeker.reconnectToken = seekerToken;
    partner.reconnectToken = partnerToken;
    rooms.set(roomId, {
      roomId,
      commonInterests: [],
      createdAt: Date.now(),
      timer: null,
      members: new Map([
        [seekerToken, { nickname: seeker.nickname, mode: seeker.mode, interests: seeker.interests, token: seekerToken, socketId: seekerId }],
        [partnerToken, { nickname: partner.nickname, mode: partner.mode, interests: partner.interests, token: partnerToken, socketId: bestId }],
      ]),
    });

    seeker.status = 'chatting';
    seeker.partnerId = bestId;
    partner.status = 'chatting';
    partner.partnerId = seekerId;
    pairs.set(seekerId, bestId);
    pairs.set(bestId, seekerId);

    const payloadForSeeker = {
      roomId,
      reconnectToken: seekerToken,
      partnerNickname: partner.nickname,
      partnerMode: partner.mode,
      partnerModeLabel: MODE_LABEL[partner.mode] || partner.mode,
      commonInterests: [],
      waitedSec: Math.round(waitedSec),
    };
    const payloadForPartner = {
      roomId,
      reconnectToken: partnerToken,
      partnerNickname: seeker.nickname,
      partnerMode: seeker.mode,
      partnerModeLabel: MODE_LABEL[seeker.mode] || seeker.mode,
      commonInterests: [],
      waitedSec: Math.round((Date.now() - partner.searchStartedAt) / 1000),
    };

    io.to(seekerId).emit('matched', payloadForSeeker);
    io.to(bestId).emit('matched', payloadForPartner);

    console.log(`[eşleşme] ${seeker.nickname} (${seeker.mode}) <-> ${partner.nickname} (${partner.mode})`);
    broadcastStats();
    // Bir eşleşmeden sonra baştan tara (kuyruk değişti).
    return tryMatch();
  }
  broadcastStats();
}

// Kuyruktakilere bekleme durumunu düzenli bildir (pozisyon + çevrimiçi sayısı).
setInterval(() => {
  for (const socketId of [...queue]) {
    const u = users.get(socketId);
    if (!u) continue;
    io.to(socketId).emit('search-status', {
      position: queuePosition(socketId),
      waitingSec: Math.round((Date.now() - u.searchStartedAt) / 1000),
      online: users.size,
      searching: queue.length,
    });
  }
}, 2000);

// ---- Şikayet kaydı (MVP: data/reports.jsonl — PostgreSQL sonraki adım) ----
function logReport(entry) {
  const line = JSON.stringify({ at: new Date().toISOString(), ...entry }) + '\n';
  fs.appendFile(path.join(DATA_DIR, 'reports.jsonl'), line, () => {});
}

io.on('connection', (socket) => {
  console.log(`[bağlantı] ${socket.id}`);
  users.set(socket.id, {
    nickname: null,
    mode: null,
    interests: [],
    status: 'idle',
    partnerId: null,
    roomId: null,
    reconnectToken: null,
    ageConfirmed: false,
    blocked: new Set(),
    blockedNicknames: new Set(),
    joinedAt: Date.now(),
    searchStartedAt: null,
    lastMessageAt: 0,
  });
  broadcastStats();

  socket.emit('stats', { online: users.size, searching: queue.length, activeChats: pairs.size });

  // Profil: otomatik verilen hayvan rumuzu + mod + ilgi alanları.
  // Yaş/şehir/cinsiyet istenmez, doğum tarihi sorulmaz.
  // 18+ kapısı ve koşullar onayı istemcide alınır; sunucu sohbete girmeden
  // önce bu onayı (yalnızca evet/hayır bilgisi) ister.
  socket.on('join', (data, ack) => {
    const u = users.get(socket.id);
    if (!u) return;
    if (!data || data.ageConfirmed !== true || data.termsAccepted !== true) {
      return ack && ack({ ok: false, error: 'Önce 18+ kapısını geçip Kullanım Koşulları ve KVKK metnini kabul etmelisin.' });
    }
    u.ageConfirmed = true;
    const nickname = String((data && data.nickname) || '').trim().slice(0, 30);
    const mode = String((data && data.mode) || '');
    const interests = Array.isArray(data && data.interests)
      ? data.interests.map((x) => String(x).trim()).filter(Boolean).slice(0, 5)
      : [];
    if (nickname.length < 2) return ack && ack({ ok: false, error: 'Rumuz en az 2 karakter olmalı.' });
    if (!MODES.includes(mode)) return ack && ack({ ok: false, error: 'Bir mod seç.' });
    // İlgi alanı seçimi yoktur; interests her zaman boş gelir.

    u.nickname = nickname;
    u.mode = mode;
    u.interests = interests;
    ack && ack({ ok: true });
    broadcastStats();
  });

  // Sohbete geri dönüş (sayfa yenileme / bağlantı kopması).
  // Oda + jeton 3 dk geçerlidir; süre dolduysa veya oda bilinçli
  // bitirildiyse geri dönüş reddedilir.
  socket.on('rejoin', (data, ack) => {
    const roomId = String((data && data.roomId) || '');
    const token = String((data && data.token) || '');
    if (!data || data.ageConfirmed !== true || data.termsAccepted !== true) {
      return ack && ack({ ok: false, error: 'Önce 18+ kapısını geçip koşulları kabul etmelisin.' });
    }
    const room = rooms.get(roomId);
    if (!room) return ack && ack({ ok: false, error: 'Sohbet sona erdi.' });
    const member = room.members.get(token);
    if (!member) return ack && ack({ ok: false, error: 'Sohbet sona erdi.' });
    if (member.socketId) return ack && ack({ ok: false, error: 'Bu sohbet zaten açık.' });
    const nickname = String((data && data.nickname) || '').trim().slice(0, 30);
    if (nickname !== member.nickname) return ack && ack({ ok: false, error: 'Rumuz eşleşmiyor.' });
    const u = users.get(socket.id);
    if (!u) return ack && ack({ ok: false, error: 'Bağlantı kurulamadı.' });

    const other = otherMember(room, token);
    u.ageConfirmed = true;
    u.nickname = nickname;
    u.mode = member.mode;
    u.interests = member.interests;
    u.roomId = roomId;
    u.reconnectToken = token;
    u.status = 'chatting';
    u.searchStartedAt = null;
    member.socketId = socket.id;
    cancelRoomTimer(room);

    const partnerSid = livePartnerSocket(room, socket.id);
    if (partnerSid) {
      const p = users.get(partnerSid);
      if (p) { p.status = 'chatting'; p.partnerId = socket.id; }
      u.partnerId = partnerSid;
      pairs.set(socket.id, partnerSid);
      pairs.set(partnerSid, socket.id);
    } else {
      u.partnerId = null;
    }

    const history = roomHistory(roomId);
    ack && ack({ ok: true });
    socket.emit('rejoined', {
      roomId,
      reconnectToken: token,
      partnerNickname: other ? other.nickname : '',
      partnerMode: other ? other.mode : null,
      partnerModeLabel: other ? (MODE_LABEL[other.mode] || other.mode) : '',
      commonInterests: room.commonInterests || [],
      history,
    });
    if (partnerSid) io.to(partnerSid).emit('partner-rejoined', { nickname });
    console.log(`[geri döndü] ${nickname} odaya ${roomId} geri döndü`);
    broadcastStats();
  });

  socket.on('find-partner', (ack) => {
    const u = users.get(socket.id);
    if (!u || !u.nickname) return ack && ack({ ok: false, error: 'Önce rumuz ve mod seç.' });
    if (!u.ageConfirmed) return ack && ack({ ok: false, error: 'Önce 18+ kapısını geçip koşulları kabul etmelisin.' });
    if (u.status === 'chatting' || u.status === 'waiting') return ack && ack({ ok: false, error: 'Zaten sohbettesin.' });
    if (u.status !== 'searching') {
      u.status = 'searching';
      u.searchStartedAt = Date.now();
      queue.push(socket.id);
    }
    ack && ack({ ok: true, position: queuePosition(socket.id) });
    tryMatch();
  });

  socket.on('cancel-search', () => {
    const u = users.get(socket.id);
    if (!u) return;
    removeFromQueue(socket.id);
    u.status = 'idle';
    u.searchStartedAt = null;
    socket.emit('search-cancelled', {});
    broadcastStats();
  });

  socket.on('message', (data) => {
    const u = users.get(socket.id);
    if (!u || (u.status !== 'chatting' && u.status !== 'waiting')) return;
    const partnerId = pairs.get(socket.id);
    const text = String((data && data.text) || '').trim().slice(0, 1000);
    if (!text) return;
    // Basit spam koruması: 500 ms'de bir mesaj.
    const now = Date.now();
    if (now - u.lastMessageAt < 500) return;
    u.lastMessageAt = now;
    // FİLTRESİZ: kullanıcı isteğiyle küfür filtresi yok.
    // Şikayet/engelle ve 18+ kapısı bunun yerine kullanılır.
    // Karşı taraf geçici kopmuşsa mesaj yine kaydedilir; geri dönünce
    // geçmişten görür.
    if (partnerId) io.to(partnerId).emit('message', { from: u.nickname, text, at: new Date().toISOString() });
    logMessage({ type: 'text', roomId: u.roomId, from: u.nickname, text });
  });

  socket.on('typing', () => {
    const partnerId = pairs.get(socket.id);
    if (partnerId) io.to(partnerId).emit('typing', { from: users.get(socket.id)?.nickname });
  });
  socket.on('stop-typing', () => {
    const partnerId = pairs.get(socket.id);
    if (partnerId) io.to(partnerId).emit('stop-typing', {});
  });

  socket.on('photo', (data) => {
    const u = users.get(socket.id);
    if (!u || (u.status !== 'chatting' && u.status !== 'waiting')) return;
    const partnerId = pairs.get(socket.id);
    const url = String((data && data.url) || '');
    if (!url.startsWith('/uploads/')) return;
    if (partnerId) io.to(partnerId).emit('photo', { from: u.nickname, url, at: new Date().toISOString() });
    logMessage({ type: 'photo', roomId: u.roomId, from: u.nickname, url });
  });

  socket.on('voice', (data) => {
    const u = users.get(socket.id);
    if (!u || (u.status !== 'chatting' && u.status !== 'waiting')) return;
    const partnerId = pairs.get(socket.id);
    const url = String((data && data.url) || '');
    if (!url.startsWith('/uploads/')) return;
    if (partnerId) io.to(partnerId).emit('voice', { from: u.nickname, url, at: new Date().toISOString() });
    logMessage({ type: 'voice', roomId: u.roomId, from: u.nickname, url });
  });

  socket.on('report', (data) => {
    const u = users.get(socket.id);
    if (!u) return;
    const partnerId = pairs.get(socket.id);
    const partner = partnerId ? users.get(partnerId) : null;
    logReport({
      type: 'report',
      roomId: u.roomId || null,
      reporter: u.nickname,
      reportedNickname: partner ? partner.nickname : null,
      reason: String((data && data.reason) || 'belirtilmedi').slice(0, 200),
      // Mesaj içeriği asla kaydedilmez.
    });
    console.log(`[şikayet] ${u.nickname} -> ${partner ? partner.nickname : '?' } : ${data?.reason}`);
    // Şikayet edince sohbet biter, karşı taraf (canlıysa) bilgilendirilir.
    // Karşı taraf geçici kopmuşsa da oda kapanır, geri dönüş olmaz.
    if (u.roomId) endPair(socket.id, 'reported');
    socket.emit('reported', { ok: true });
    broadcastStats();
  });

  socket.on('block', () => {
    const u = users.get(socket.id);
    if (!u) return;
    const partnerId = pairs.get(socket.id);
    // Geri dönüşte soket kimliği değişir; engel rumuzla da saklanır.
    const partner = partnerId ? users.get(partnerId) : null;
    if (partnerId) u.blocked.add(partnerId);
    let partnerNickname = partner && partner.nickname ? partner.nickname : null;
    if (!partnerNickname && u.roomId) {
      const room = rooms.get(u.roomId);
      if (room) {
        const other = otherMember(room, u.reconnectToken);
        if (other) partnerNickname = other.nickname;
      }
    }
    if (partnerNickname) {
      if (!u.blockedNicknames) u.blockedNicknames = new Set();
      u.blockedNicknames.add(partnerNickname);
    }
    if (u.roomId) endPair(socket.id, 'blocked');
    socket.emit('blocked', { ok: true });
    broadcastStats();
  });

  socket.on('next', () => {
    const u = users.get(socket.id);
    if (!u) return;
    if (u.roomId) endPair(socket.id, 'next');
    removeFromQueue(socket.id);
    u.status = 'searching';
    u.searchStartedAt = Date.now();
    queue.push(socket.id);
    socket.emit('searching', { position: queuePosition(socket.id) });
    tryMatch();
  });

  socket.on('leave-chat', () => {
    endPair(socket.id, 'left');
    broadcastStats();
  });

  socket.on('disconnect', () => {
    const u = users.get(socket.id);
    if (!u) return;
    if (u.status === 'searching') {
      removeFromQueue(socket.id);
      users.delete(socket.id);
      console.log(`[ayrıldı] ${socket.id}`);
      broadcastStats();
      return;
    }
    if ((u.status === 'chatting' || u.status === 'waiting') && u.roomId) {
      const roomId = u.roomId;
      const room = rooms.get(roomId);
      if (!room) {
        users.delete(socket.id);
        broadcastStats();
        return;
      }
      // Odayı hemen kapatma: üye "yok" işaretlenir, oda 3 dk bekletilir.
      const member = room.members.get(u.reconnectToken);
      if (member) member.socketId = null;
      pairs.delete(socket.id);
      const partnerSid = livePartnerSocket(room, socket.id);
      if (partnerSid) {
        pairs.delete(partnerSid);
        const p = users.get(partnerSid);
        if (p) { p.status = 'waiting'; p.partnerId = null; }
        io.to(partnerSid).emit('partner-away', {
          nickname: u.nickname,
          secondsLeft: Math.round(RECONNECT_WINDOW_MS / 1000),
        });
      }
      users.delete(socket.id);
      console.log(`[beklemede] ${u.nickname} koptu, oda ${roomId} 3 dk bekleniyor`);
      cancelRoomTimer(room);
      room.timer = setTimeout(() => {
        const r = rooms.get(roomId);
        if (!r) return;
        for (const m of r.members.values()) {
          if (m.socketId) {
            pairs.delete(m.socketId);
            const pu = users.get(m.socketId);
            if (pu) { pu.status = 'idle'; pu.partnerId = null; pu.roomId = null; pu.reconnectToken = null; }
            io.to(m.socketId).emit('chat-ended', { reason: 'disconnected' });
          }
        }
        rooms.delete(roomId);
        broadcastStats();
      }, RECONNECT_WINDOW_MS);
      if (room.timer.unref) room.timer.unref();
      broadcastStats();
      return;
    }
    users.delete(socket.id);
    console.log(`[ayrıldı] ${socket.id}`);
    broadcastStats();
  });
});

// SPA fallback: bilinmeyen yollar ana sayfaya.
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

server.listen(PORT, HOST, () => {
  console.log(`Bir Derdim Var çalışıyor: http://${HOST}:${PORT}`);
  console.log('Bot yok. Eşleşme sadece gerçek çevrimiçi kişiler arasında olur.');
});
