// Bir Derdim Var — istemci
// Gerçek Socket.io istemcisi. Bot yok, sahte mesaj yok, demo veri yok.
// Eşleşme olmazsa kullanıcı beklemede kalır; sunucu asla bot uydurmaz.

const socket = io();

const INTERESTS = [
  'Müzik', 'Film', 'Dizi', 'Oyun', 'Kitap', 'Spor', 'Yemek', 'Gezi',
  'Fotoğraf', 'Teknoloji', 'Araba', 'Moda', 'Astroloji', 'Kahve', 'Doğa', 'Sanat',
];
const EMOJIS = ['😀','😂','🥲','😢','😡','❤️','💔','🫂','🙏','👍','👎','🔥','😴','🤔','😅','🥺','😎','🙄','🤗','💬'];
// ---- Rastgele hayvan rumuzu ----
// Rumuz kullanıcıya otomatik verilir; yazma ve değiştirme yoktur.
// Her girişte yeni bir rumuz atanır: Sıfat/Rol + Hayvan.
// Çoğu komik / çelişkili / hafif küfürlü, arada güzel sıfatlar ve
// meslek/rol/unvan da var: "Zottirik Kurt", "Korkak Aslan",
// "Sikik Yılan", "Türkücü Sivrisinek", "Solist Karga" gibi.
const ADJECTIVES = [
  // Çelişkili / komik / hafif küfürlü sıfatlar:
  'Zottirik', 'Korkak', 'Sikik', 'Tembel', 'Sinirli', 'Utangaç', 'Açgözlü',
  'Huysuz', 'Şımarık', 'Yaramaz', 'Sakar', 'Uykucu', 'Aç', 'Kızgın', 'Sinsi',
  'Çılgın', 'Dalgın', 'Geveze', 'Somurtkan', 'Nazlı', 'Pinti', 'Obur', 'Kurnaz',
  'Saf', 'Haylaz', 'Mızmız', 'Gıcık', 'Tombul', 'Sıska', 'Pasaklı', 'Titiz',
  'Hızlı', 'Yavaş', 'Uysal',
  // Arada güzeller:
  'Cesur', 'Bilge', 'Sakin', 'Neşeli', 'Sadık', 'Meraklı',
  // Meslek / rol / unvan:
  'Türkücü', 'Solist', 'DJ', 'Rapçi', 'Aşçı', 'Pilot', 'Doktor', 'Hoca',
  'Şair', 'Dansçı', 'Futbolcu', 'Büyücü', 'Dedektif', 'Kaptan', 'Profesör',
  'Avukat', 'Berber', 'Kasap', 'Çoban', 'Marangoz', 'Garson', 'Postacı',
  'İtfaiyeci', 'Astronot', 'Korsan', 'Şövalye', 'Muhtar', 'Başkan', 'Müdür',
  'Usta',
  // Komik / absürt haller (eğlenceli, hakaret yok):
  'Emekli', 'İflas Etmiş', 'Borçlu', 'Bekar', 'Evli', 'Boşanmış',
  'Üniversiteli', 'Lise Terk', 'Sonuncu', 'Gececi', 'Nöbetçi', 'Yedek',
  'Maskeli', 'Pelerinli', 'Terlikli', 'Bıyıklı', 'Sakallı', 'Kel', 'Gözlüklü',
  'Şapkalı', 'Kravatlı', 'Pijamalı', 'Zengin', 'Fakir', 'Cimri', 'Bonkör',
  'Deli', 'Aşık', 'Kırgın', 'Yorgun', 'Falcı', 'Medyum', 'Rüyacı',
  'Uyurgezer', 'Kaçak', 'Aranan', 'Sürgün', 'Gizli',
];
const ANIMALS = [
  // Memeliler:
  'Kurt', 'Aslan', 'Ayı', 'Tilki', 'Kedi', 'Köpek', 'Tavşan', 'Sincap',
  'Geyik', 'At', 'İnek', 'Fare', 'Kirpi', 'Maymun', 'Fil', 'Zürafa', 'Panda',
  'Rakun', 'Puma', 'Çakal', 'Vaşak', 'Koala', 'Kanguru', 'Goril', 'Leopar',
  'Kaplan', 'Çita', 'Su Samuru', 'Kunduz', 'Sansar', 'Gelincik', 'Porsuk',
  'Kokarca', 'Armadillo', 'Karıncayiyen', 'Tapir', 'Gergedan', 'Zebra',
  'Antilop', 'Ceylan', 'Bizon', 'Manda', 'Deve', 'Lama', 'Alpaka', 'Eşek',
  'Keçi', 'Koyun', 'Domuz', 'Hamster',
  // Kuşlar:
  'Kartal', 'Baykuş', 'Karga', 'Güvercin', 'Serçe', 'Kumru', 'Martı',
  'Leylek', 'Flamingo', 'Pelikan', 'Kuğu', 'Ördek', 'Kaz', 'Tavuk', 'Horoz',
  'Hindi', 'Papağan', 'Kanarya', 'Bülbül', 'Saka', 'İspinoz', 'Kırlangıç',
  'Devekuşu', 'Penguen', 'Puffin', 'Albatros', 'Şahin', 'Doğan', 'Atmaca',
  'Akbaba', 'Kuzgun', 'Saksağan', 'Ağaçkakan', 'Tavus Kuşu', 'Sülün',
  // Sürüngenler ve amfibiler:
  'Yılan', 'Kertenkele', 'Bukalemun', 'Timsah', 'İguana', 'Geko', 'Piton',
  'Boa', 'Engerek', 'Kobra', 'Kurbağa', 'Semender', 'Aksolotl',
  'Kaplumbağa', 'Komodo Ejderi',
  // Balıklar ve deniz canlıları:
  'Balina', 'Köpekbalığı', 'Yunus', 'Ahtapot', 'Kalamar', 'Denizanası',
  'Deniz Yıldızı', 'Deniz Atı', 'Yengeç', 'Istakoz', 'Karides', 'Midye',
  'İstiridye', 'Salyangoz', 'Palyaço Balığı', 'Ton Balığı', 'Somon',
  'Alabalık', 'Sazan', 'Yayın Balığı', 'Levrek', 'Çipura', 'Hamsi',
  'Sardalya', 'Uskumru', 'Lüfer', 'Kalkan', 'Vatoz', 'Müren', 'Pirana',
  // Böcekler ve eklembacaklılar:
  'Karınca', 'Arı', 'Kelebek', 'Sivrisinek', 'Sinek', 'Uğur Böceği',
  'Ateş Böceği', 'Cırcır Böceği', 'Çekirge', 'Peygamber Devesi',
  'Hamam Böceği', 'Tahtakurusu', 'Pire', 'Bit', 'Kene', 'Örümcek', 'Akrep',
  'Tarantula', 'Kırkayak', 'Çıyan', 'Solucan', 'Tırtıl', 'Güve',
  'Ağustos Böceği', 'Yusufçuk', 'Eşek Arısı', 'Termit', 'Sümüklü Böcek',
  'Deniz Kestanesi', 'Fener Balığı',
];
function randomNickname() {
  const a = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const b = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
  return `${a} ${b}`;
}
function renderNickname() {
  const el = document.getElementById('nicknameDisplay');
  if (el) el.textContent = myNickname || '…';
}
function setNickname(n) {
  myNickname = n;
  renderNickname();
}

let selectedMode = 'dertlesmek';
let selectedInterests = new Set();
let myNickname = '';
let partnerNickname = '';
let searchWaitSec = 0;
let searchTimer = null;
let typingTimer = null;

// ---- Sohbete devam (oda kaydı) ----
// Eşleşince oda bilgisi localStorage'a yazılır; sayfa yenilenirse
// 3 dakika içinde aynı oda + jetonla geri dönülür. Bilinçli bitirme
// (Yeni Kişi / Ayrıl / Şikayet / Engelle) kaydı siler.
const ROOM_KEY = 'bdv-room-v1';
let currentRoom = null;
let rejoining = false;
function loadRoom() {
  try {
    const r = JSON.parse(localStorage.getItem(ROOM_KEY) || 'null');
    if (r && r.roomId && r.token && r.nickname) return r;
  } catch (_) {}
  return null;
}
function saveRoom() {
  if (!currentRoom) return;
  try { localStorage.setItem(ROOM_KEY, JSON.stringify({ ...currentRoom, savedAt: Date.now() })); } catch (_) {}
}
function clearRoom() {
  currentRoom = null;
  try { localStorage.removeItem(ROOM_KEY); } catch (_) {}
}
function setSearchTitle(text) {
  const t = document.getElementById('searchTitle');
  if (t) t.textContent = text;
}
function tryAutoRejoin() {
  if (rejoining) return;
  const room = loadRoom();
  if (!room || !gatePassed) return;
  rejoining = true;
  currentRoom = room;
  myNickname = room.nickname;
  renderNickname();
  selectedMode = room.mode || selectedMode;
  selectedInterests = new Set(room.interests || []);
  show('searching');
  setSearchTitle('Sohbete dönülüyor…');
  document.getElementById('searchInfo').textContent = 'Bağlantın yenileniyor, sohbetin kaldığı yerden devam edecek.';
  socket.emit('rejoin', {
    roomId: room.roomId, token: room.token, nickname: room.nickname,
    mode: room.mode, interests: room.interests,
    ageConfirmed: true, termsAccepted: true,
  }, (res) => {
    rejoining = false;
    if (!res || !res.ok) {
      clearRoom();
      setSearchTitle('Sana uygun biri aranıyor…');
      show('lobby');
    }
  });
}
socket.on('connect', () => { if (gatePassed) tryAutoRejoin(); });

// ---- Ekranlar ----
const screens = {
  gate: document.getElementById('screen-gate'),
  lobby: document.getElementById('screen-lobby'),
  searching: document.getElementById('screen-searching'),
  chat: document.getElementById('screen-chat'),
};
function show(name) {
  Object.values(screens).forEach((s) => s.classList.remove('active'));
  screens[name].classList.add('active');
  window.scrollTo(0, 0);
}

// ---- 18+ kapısı ----
// Doğum tarihi sorulmaz ve toplanmaz. Yaş yalnızca "18 yaşından büyüğüm"
// onay kutusuyla beyan edilir. Onay yalnızca oturum depolamasında
// (sessionStorage) tutulur; sekme kapanınca silinir. Sunucuya yalnızca
// evet/hayır onayı (join'da) gider.
const CONSENT_KEY = 'bdv-consent-v1';
let gatePassed = false;

function passGate() {
  gatePassed = true;
  try {
    sessionStorage.setItem(CONSENT_KEY, JSON.stringify({ ok: true, at: new Date().toISOString() }));
  } catch (_) { /* depolama kapalıysa kapı yine de bu oturumda geçer */ }
  // Açık bir sohbet varsa kapıyı atlayıp doğrudan sohbete dön.
  if (loadRoom()) { tryAutoRejoin(); return; }
  if (!myNickname) setNickname(randomNickname());
  show('lobby');
}

document.getElementById('btnAdult').addEventListener('click', () => {
  const err = document.getElementById('gateError');
  err.classList.add('hidden');
  if (!document.getElementById('checkAge').checked) { err.textContent = '"18 yaşından büyüğüm" kutusunu işaretle.'; err.classList.remove('hidden'); return; }
  if (!document.getElementById('checkTerms').checked) { err.textContent = 'Kullanım Koşulları ve Gizlilik Politikası\'nı kabul etmeden devam edemezsin.'; err.classList.remove('hidden'); return; }
  if (!document.getElementById('checkKvkk').checked) { err.textContent = 'KVKK Aydınlatma Metni\'ni okuduğunu onaylamadan devam edemezsin.'; err.classList.remove('hidden'); return; }
  passGate();
});
document.getElementById('btnMinor').addEventListener('click', () => {
  document.getElementById('minorMsg').classList.remove('hidden');
});

// Bu oturumda kapıdan zaten geçildiyse kapıyı atla.
// Açık bir sohbet varsa "Sohbete dönülüyor…" göster, soket bağlanınca
// geri dönüş otomatik başlar.
try {
  const saved = JSON.parse(sessionStorage.getItem(CONSENT_KEY) || 'null');
  if (saved && saved.ok) {
    gatePassed = true;
    if (loadRoom()) { show('searching'); setSearchTitle('Sohbete dönülüyor…'); }
    else { if (!myNickname) setNickname(randomNickname()); show('lobby'); }
  }
} catch (_) {}

// ---- Rumuz: otomatik verilir, yazma ve değiştirme yoktur ----
// Lobi açılınca sistem rastgele bir hayvan rumuzu atar. Her girişte
// yeni bir rumuz verilir; kullanıcı rumuz seçemez ve değiştiremez.
function newNicknameForEntry() {
  setNickname(randomNickname());
}

// ---- Mod ----
document.querySelectorAll('.mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedMode = btn.dataset.mode;
  });
});

// ---- İlgi alanları ----
const interestsEl = document.getElementById('interests');
INTERESTS.forEach((name) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chip';
  b.textContent = name;
  b.addEventListener('click', () => {
    if (selectedInterests.has(name)) {
      selectedInterests.delete(name);
      b.classList.remove('active');
    } else {
      if (selectedInterests.size >= 5) {
        alert('En fazla 5 ilgi alanı seçebilirsin.');
        return;
      }
      selectedInterests.add(name);
      b.classList.add('active');
    }
  });
  interestsEl.appendChild(b);
});

// ---- Eşleşmeye başla ----
document.getElementById('btnStart').addEventListener('click', () => {
  const err = document.getElementById('lobbyError');
  err.classList.add('hidden');
  const nickname = myNickname || randomNickname();
  setNickname(nickname);
  if (nickname.length < 2) { err.textContent = 'Rumuz alınamadı, sayfayı yenile.'; err.classList.remove('hidden'); return; }
  if (selectedInterests.size === 0) { err.textContent = 'En az 1 ilgi alanı seç.'; err.classList.remove('hidden'); return; }

  if (!gatePassed) { err.textContent = 'Önce 18+ kapısını geçmelisin.'; err.classList.remove('hidden'); return; }
  socket.emit('join', { nickname, mode: selectedMode, interests: [...selectedInterests], ageConfirmed: true, termsAccepted: true }, (res) => {
    if (!res || !res.ok) { err.textContent = res?.error || 'Bir hata oldu.'; err.classList.remove('hidden'); return; }
    startSearching();
  });
});

function startSearching() {
  show('searching');
  setSearchTitle('Sana uygun biri aranıyor…');
  document.getElementById('searchTags').innerHTML =
    [...selectedInterests].map((i) => `<span class="tag">${i}</span>`).join('') +
    `<span class="tag">${selectedMode === 'dertlesmek' ? '🫂 Dertleşmek' : selectedMode === 'eglenmek' ? '😄 Eğlenmek' : '💗 Flört'}</span>`;
  searchWaitSec = 0;
  document.getElementById('searchWait').textContent = '0 sn';
  clearInterval(searchTimer);
  searchTimer = setInterval(() => {
    searchWaitSec += 1;
    document.getElementById('searchWait').textContent = `${searchWaitSec} sn`;
  }, 1000);
  socket.emit('find-partner', (res) => {
    if (res && !res.ok) alert(res.error || 'Eşleşme başlatılamadı.');
  });
}

document.getElementById('btnCancelSearch').addEventListener('click', () => {
  clearInterval(searchTimer);
  socket.emit('cancel-search');
  show('lobby');
});

// ---- Sunucudan gelenler ----
socket.on('stats', (s) => {
  const online = s.online ?? 0;
  document.getElementById('onlineCount').textContent = online;
  document.getElementById('searchOnline').textContent = online;
  document.getElementById('searchQueue').textContent = s.searching ?? 0;
  document.getElementById('footerStats').textContent = `Çevrimiçi: ${online} • Sırada: ${s.searching ?? 0} • Sohbette: ${s.activeChats ?? 0}`;
  // Çevrimiçi sayısı lobide ve sohbette de belirgin görünür; 0 ise bile gizlenmez.
  const lobbyOnline = document.getElementById('lobbyOnline');
  if (lobbyOnline) lobbyOnline.textContent = online;
  const chatOnline = document.getElementById('chatOnline');
  if (chatOnline) chatOnline.textContent = online;
});

socket.on('search-status', (s) => {
  document.getElementById('searchOnline').textContent = s.online ?? 0;
  document.getElementById('searchQueue').textContent = s.searching ?? 0;
  if (typeof s.waitingSec === 'number') document.getElementById('searchWait').textContent = `${s.waitingSec} sn`;
  document.getElementById('searchInfo').textContent =
    `Sıradasın (${s.position}. kişi). ${s.online} kişi çevrimiçi. Gerçek biri gelince bağlanacaksın.`;
});

socket.on('matched', (data) => {
  clearInterval(searchTimer);
  partnerNickname = data.partnerNickname;
  currentRoom = {
    roomId: data.roomId, token: data.reconnectToken, nickname: myNickname,
    mode: selectedMode, interests: [...selectedInterests],
    partnerNickname: data.partnerNickname,
    partnerModeLabel: data.partnerModeLabel,
    commonInterests: data.commonInterests || [],
  };
  saveRoom();
  document.getElementById('partnerName').textContent = partnerNickname;
  document.getElementById('partnerSub').textContent = `${data.partnerModeLabel} • ${data.commonInterests.length ? 'Ortak ilgi: ' + data.commonInterests.join(', ') : 'Ortak ilgi bulunamadı, kural gevşetildi'}`;
  document.getElementById('commonBar').innerHTML =
    data.commonInterests.length
      ? 'Ortak ilgi: ' + data.commonInterests.map((i) => `<span class="tag">${i}</span>`).join('')
      : 'Ortak ilgi yok — yine de sohbet edebilirsiniz.';
  document.getElementById('messages').innerHTML = '';
  addSystem(`🎉 ${partnerNickname} ile eşleştin. Bu kişi gerçek bir insan. Selam ver, içini dök.`);
  show('chat');
  document.getElementById('msgInput').focus();
});

socket.on('rejoined', (data) => {
  clearInterval(searchTimer);
  partnerNickname = data.partnerNickname || partnerNickname;
  currentRoom = {
    roomId: data.roomId, token: data.reconnectToken, nickname: myNickname,
    mode: selectedMode, interests: [...selectedInterests],
    partnerNickname: data.partnerNickname,
    partnerModeLabel: data.partnerModeLabel,
    commonInterests: data.commonInterests || [],
  };
  saveRoom();
  document.getElementById('partnerName').textContent = partnerNickname || '—';
  document.getElementById('partnerSub').textContent = `${data.partnerModeLabel || ''}${data.commonInterests && data.commonInterests.length ? ' • Ortak ilgi: ' + data.commonInterests.join(', ') : ''}`;
  document.getElementById('commonBar').innerHTML =
    data.commonInterests && data.commonInterests.length
      ? 'Ortak ilgi: ' + data.commonInterests.map((i) => `<span class="tag">${i}</span>`).join('')
      : 'Ortak ilgi yok — yine de sohbet edebilirsiniz.';
  document.getElementById('messages').innerHTML = '';
  (data.history || []).forEach((h) => {
    const who = h.from === myNickname ? 'me' : 'them';
    if (h.type === 'photo' && h.url) addPhoto(h.url, who, h.from, h.at);
    else if (h.text) addMessage(h.text, who, h.from, h.at);
  });
  addSystem('🔄 Sohbete geri döndün. Mesajların kaldığı yerden devam ediyor.');
  show('chat');
  document.getElementById('msgInput').focus();
});

socket.on('partner-away', (d) => {
  addSystem(`ℹ️ ${d.nickname || partnerNickname} bağlantısı koptu. 3 dakika içinde geri dönerse sohbet devam edecek.`);
});
socket.on('partner-rejoined', (d) => {
  addSystem(`🎉 ${d.nickname || partnerNickname} tekrar bağlandı.`);
});

socket.on('message', (m) => {
  addMessage(m.text, 'them', m.from);
  hideTyping();
});
socket.on('photo', (m) => {
  addPhoto(m.url, 'them', m.from);
  hideTyping();
});
socket.on('typing', () => document.getElementById('typingIndicator').classList.remove('hidden'));
socket.on('stop-typing', hideTyping);
function hideTyping() { document.getElementById('typingIndicator').classList.add('hidden'); }

socket.on('chat-ended', (d) => {
  hideTyping();
  clearRoom();
  const reasonText = { reported: 'Karşı taraf sohbeti şikayetle bitirdi.', blocked: 'Sohbet engelleme ile bitti.', next: 'Karşı taraf yeni kişiye geçti.', left: 'Karşı taraf ayrıldı.', disconnected: 'Karşı tarafın bağlantısı koptu.' }[d?.reason] || 'Sohbet bitti.';
  addSystem(`ℹ️ ${reasonText}`);
  setTimeout(() => { newNicknameForEntry(); show('lobby'); }, 1200);
});
socket.on('reported', () => { closeReport(); clearRoom(); newNicknameForEntry(); show('lobby'); });
socket.on('blocked', () => { clearRoom(); newNicknameForEntry(); show('lobby'); });
socket.on('search-cancelled', () => {});

// ---- Mesaj gönderme ----
const msgInput = document.getElementById('msgInput');
function sendMessage() {
  const text = msgInput.value.trim();
  if (!text) return;
  socket.emit('message', { text });
  addMessage(text, 'me', 'Sen');
  msgInput.value = '';
  socket.emit('stop-typing');
}
document.getElementById('btnSend').addEventListener('click', sendMessage);
msgInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMessage(); });
msgInput.addEventListener('input', () => {
  socket.emit('typing');
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => socket.emit('stop-typing'), 2000);
});

function addMessage(text, who, from, at) {
  const el = document.createElement('div');
  el.className = `msg ${who}`;
  el.textContent = text;
  const meta = document.createElement('span');
  meta.className = 'meta';
  const when = at ? new Date(at) : new Date();
  meta.textContent = `${from} • ${when.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}`;
  el.appendChild(meta);
  document.getElementById('messages').appendChild(el);
  scrollMessages();
}
function addPhoto(url, who, from, at) {
  const el = document.createElement('div');
  el.className = `msg ${who}`;
  const img = document.createElement('img');
  img.src = url; img.alt = 'Gönderilen fotoğraf'; img.loading = 'lazy';
  el.appendChild(img);
  const meta = document.createElement('span');
  meta.className = 'meta';
  const when = at ? new Date(at) : new Date();
  meta.textContent = `${from} • fotoğraf • ${when.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}`;
  el.appendChild(meta);
  document.getElementById('messages').appendChild(el);
  scrollMessages();
}
function addSystem(text) {
  const el = document.createElement('div');
  el.className = 'msg system';
  el.textContent = text;
  document.getElementById('messages').appendChild(el);
  scrollMessages();
}
function scrollMessages() {
  const box = document.getElementById('messages');
  box.scrollTop = box.scrollHeight;
}

// ---- Emoji ----
const emojiPanel = document.getElementById('emojiPanel');
EMOJIS.forEach((e) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = e;
  b.addEventListener('click', () => { msgInput.value += e; msgInput.focus(); });
  emojiPanel.appendChild(b);
});
document.getElementById('btnEmoji').addEventListener('click', () => emojiPanel.classList.toggle('hidden'));

// ---- Fotoğraf ----
document.getElementById('btnPhoto').addEventListener('click', () => document.getElementById('photoInput').click());
document.getElementById('photoInput').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) { alert('Sadece resim dosyası gönderebilirsin.'); return; }
  if (file.size > 5 * 1024 * 1024) { alert('Fotoğraf 5 MB\'den küçük olmalı.'); return; }
  const fd = new FormData();
  fd.append('photo', file);
  try {
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Yükleme başarısız.');
    socket.emit('photo', { url: data.url });
    addPhoto(data.url, 'me', 'Sen');
  } catch (err) {
    alert('Fotoğraf gönderilemedi: ' + err.message);
  }
});

// ---- Yeni kişi / ayrıl / şikayet / engelle ----
document.getElementById('btnNext').addEventListener('click', () => {
  if (!confirm('Bu sohbeti bitirip yeni biriyle mi eşleşmek istiyorsun?')) return;
  clearRoom();
  socket.emit('next');
  startSearching();
});
document.getElementById('btnLeave').addEventListener('click', () => {
  clearRoom();
  socket.emit('leave-chat');
  newNicknameForEntry();
  show('lobby');
});
document.getElementById('btnReport').addEventListener('click', () => document.getElementById('reportModal').classList.remove('hidden'));
document.getElementById('btnCancelReport').addEventListener('click', closeReport);
function closeReport() { document.getElementById('reportModal').classList.add('hidden'); }
document.getElementById('btnSendReport').addEventListener('click', () => {
  const reason = document.getElementById('reportReason').value;
  clearRoom();
  socket.emit('report', { reason });
});
document.getElementById('btnBlock').addEventListener('click', () => {
  if (!confirm(`${partnerNickname} engellensin mi? Bu oturumda bir daha eşleşmeyeceksiniz.`)) return;
  clearRoom();
  socket.emit('block');
});

// Canlı sayıyı ilk yüklemede al.
fetch('/api/stats').then((r) => r.json()).then((s) => {
  document.getElementById('onlineCount').textContent = s.online ?? 0;
}).catch(() => {});
