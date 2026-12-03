// Bir Derdim Var — istemci
// Gerçek Socket.io istemcisi. Bot yok, sahte mesaj yok, demo veri yok.
// Eşleşme olmazsa kullanıcı beklemede kalır; sunucu asla bot uydurmaz.

const socket = io();

const EMOJIS = ['😀','😂','🥲','😢','😡','❤️','💔','🫂','🙏','👍','👎','🔥','😴','🤔','😅','🥺','😎','🙄','🤗','💬'];
// İlgi alanı seçimi yoktur: eşleşme ilgi alanına göre değil, aynı modda
// çevrimiçi olan ilk kişiyle rastgele yapılır.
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
// ---- Rumuz: her yeni sohbette yenisi ----
// Aynı oturumda üst üste aynı rumuz çıkmasın diye verilen rumuzlar
// hatırlanır; randomNickname daha önce verilmemiş bir kombinasyon seçer.
// AYNI sohbete 3 dk içinde geri dönülürken rumuz değişmez (oda kaydındaki
// rumuz olduğu gibi kullanılır); YENİ eşleşmede rumuz yenilenir.
const usedNicknames = new Set();
function randomNickname() {
  for (let i = 0; i < 100; i++) {
    const a = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const b = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
    const n = `${a} ${b}`;
    if (!usedNicknames.has(n)) return n;
  }
  const a = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const b = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
  return `${a} ${b}`;
}
function renderNickname() {
  const el = document.getElementById('nicknameDisplay');
  if (el) el.textContent = myNickname || '…';
  const me = document.getElementById('myNicknameDisplay');
  if (me) me.textContent = myNickname || '—';
  const art = document.getElementById('nickAnimal');
  if (art) art.innerHTML = animalArtSvg(nicknameAnimal(myNickname));
}
function setNickname(n) {
  myNickname = n;
  if (n) usedNicknames.add(n);
  renderNickname();
}

// ---- Hayvan çizimleri (saf SVG, ince çizgi) ----
// Rumuzun hayvanı lobide çizimle gösterilir; arkaplan deseni de bunlardan kurulur.
const ANIMAL_ART = {
  'Kedi': '<circle cx="50" cy="60" r="24"/><path d="M32 44 L26 20 L48 32"/><path d="M68 44 L74 20 L52 32"/><circle cx="41" cy="58" r="2.5"/><circle cx="59" cy="58" r="2.5"/><path d="M44 68 Q50 73 56 68"/><path d="M14 58 H28"/><path d="M72 58 H86"/><path d="M14 66 H28"/><path d="M72 66 H86"/>',
  'Baykuş': '<ellipse cx="50" cy="55" rx="30" ry="34"/><circle cx="38" cy="48" r="9"/><circle cx="62" cy="48" r="9"/><circle cx="38" cy="48" r="2.5"/><circle cx="62" cy="48" r="2.5"/><path d="M48 58 L52 58 L50 64 Z"/><path d="M42 70 L50 88 L58 70"/>',
  'Tilki': '<path d="M50 30 L78 52 Q80 78 50 88 Q20 78 22 52 Z"/><path d="M30 40 L24 16 L46 28"/><path d="M70 40 L76 16 L54 28"/><circle cx="40" cy="54" r="2.5"/><circle cx="60" cy="54" r="2.5"/><path d="M46 72 Q50 76 54 72"/>',
  'Penguen': '<ellipse cx="50" cy="55" rx="26" ry="34"/><ellipse cx="50" cy="62" rx="14" ry="20"/><circle cx="42" cy="44" r="2.5"/><circle cx="58" cy="44" r="2.5"/><path d="M46 50 L54 50 L50 56 Z"/><path d="M34 82 Q50 90 66 82"/>',
  'Kurt': '<path d="M50 34 L76 54 Q78 80 50 88 Q22 80 24 54 Z"/><path d="M32 42 L26 16 L48 30"/><path d="M68 42 L74 16 L52 30"/><circle cx="40" cy="56" r="2.5"/><circle cx="60" cy="56" r="2.5"/><path d="M42 70 L58 70 L50 80 Z"/>',
  'Fil': '<circle cx="50" cy="48" r="26"/><circle cx="26" cy="46" r="12"/><circle cx="40" cy="46" r="2.5"/><circle cx="58" cy="46" r="2.5"/><path d="M52 62 Q62 76 50 88"/>',
  'Termit': '<circle cx="30" cy="50" r="12"/><circle cx="50" cy="50" r="14"/><circle cx="70" cy="50" r="12"/><circle cx="26" cy="48" r="2"/><circle cx="34" cy="48" r="2"/><path d="M24 38 Q18 28 12 26"/><path d="M30 38 Q28 28 24 22"/><path d="M44 62 L40 74"/><path d="M56 62 L60 74"/><path d="M70 62 L74 74"/>',
  'Yılan': '<path d="M30 20 Q70 30 30 50 Q70 60 50 82"/><circle cx="30" cy="20" r="7"/><circle cx="28" cy="18" r="1.5"/><circle cx="32" cy="18" r="1.5"/><path d="M30 13 L30 8"/><path d="M26 10 L30 13 L34 10"/>',
  'Koala': '<circle cx="24" cy="34" r="14"/><circle cx="76" cy="34" r="14"/><circle cx="50" cy="52" r="28"/><circle cx="40" cy="50" r="2.5"/><circle cx="60" cy="50" r="2.5"/><ellipse cx="50" cy="64" rx="7" ry="10"/>',
  'Kaplumbağa': '<path d="M20 62 A30 26 0 0 1 80 62 Z"/><path d="M20 62 H80"/><circle cx="82" cy="58" r="7"/><circle cx="84" cy="56" r="1.5"/><path d="M30 62 L28 74"/><path d="M70 62 L72 74"/><path d="M38 40 L38 54"/><path d="M50 36 L50 54"/><path d="M62 40 L62 54"/>',
  'Balık': '<ellipse cx="46" cy="50" rx="26" ry="16"/><path d="M70 50 L88 34 L88 66 Z"/><circle cx="34" cy="46" r="2.5"/><path d="M46 38 Q54 30 62 34"/>',
  'Kuş': '<ellipse cx="50" cy="58" rx="22" ry="14"/><circle cx="66" cy="46" r="10"/><path d="M74 44 L80 46 L74 49"/><circle cx="68" cy="44" r="1.5"/><path d="M34 52 Q28 40 18 38"/><path d="M40 68 L36 78"/><path d="M56 68 L60 78"/>',
};
const PAW_ART = '<circle cx="50" cy="62" r="14"/><circle cx="32" cy="44" r="7"/><circle cx="50" cy="38" r="7"/><circle cx="68" cy="44" r="7"/>';
function animalArtSvg(animal) {
  const inner = ANIMAL_ART[animal] || PAW_ART;
  return `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}
function nicknameAnimal(nick) {
  if (!nick) return '';
  let best = '';
  for (const a of ANIMALS) {
    if ((nick === a || nick.endsWith(' ' + a)) && a.length > best.length) best = a;
  }
  return best;
}
// Arkaplan: dağınık, çok düşük opasiteli hayvan çizimleri (siyah-pembe konsept).
(function buildBgArt() {
  const spots = [
    { a: 'Kedi', top: '4%', left: '3%', size: 120, rot: -14, op: 0.06 },
    { a: 'Baykuş', top: '9%', left: '78%', size: 100, rot: 10, op: 0.05 },
    { a: 'Tilki', top: '38%', left: '88%', size: 130, rot: -8, op: 0.06 },
    { a: 'Penguen', top: '62%', left: '2%', size: 110, rot: 8, op: 0.05 },
    { a: 'Kurt', top: '76%', left: '80%', size: 140, rot: -12, op: 0.06 },
    { a: 'Termit', top: '48%', left: '45%', size: 90, rot: 20, op: 0.04 },
    { a: 'Yılan', top: '22%', left: '45%', size: 100, rot: -18, op: 0.05 },
    { a: 'Koala', top: '85%', left: '35%', size: 100, rot: 6, op: 0.05 },
    { a: 'Fil', top: '30%', left: '6%', size: 120, rot: 12, op: 0.04 },
    { a: 'Balık', top: '68%', left: '55%', size: 90, rot: -10, op: 0.05 },
  ];
  const div = document.createElement('div');
  div.className = 'bg-art';
  div.setAttribute('aria-hidden', 'true');
  div.innerHTML = spots.map((s) =>
    `<span style="top:${s.top};left:${s.left};width:${s.size}px;opacity:${s.op};transform:rotate(${s.rot}deg)">${animalArtSvg(s.a)}</span>`
  ).join('');
  document.body.prepend(div);
})();
let selectedMode = 'dertlesmek';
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
  show('searching');
  setSearchTitle('Sohbete dönülüyor…');
  document.getElementById('searchInfo').textContent = 'Bağlantın yenileniyor, sohbetin kaldığı yerden devam edecek.';
  socket.emit('rejoin', {
    roomId: room.roomId, token: room.token, nickname: room.nickname,
    mode: room.mode,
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
  // Sohbet ekranı tam ekran: üst bar ve footer gizlenir.
  document.body.classList.toggle('chat-active', name === 'chat');
  window.scrollTo(0, 0);
}

// ---- Alt yazılar (footer): varsayılan kapalı, "Hakkında / Yasal"a dokununca açılır ----
document.getElementById('footerToggle').addEventListener('click', () => {
  const body = document.getElementById('footerBody');
  const btn = document.getElementById('footerToggle');
  const open = body.classList.toggle('hidden') === false;
  btn.setAttribute('aria-expanded', String(open));
  btn.textContent = open ? 'Hakkında / Yasal ▴' : 'Hakkında / Yasal ▾';
});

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

// ---- İlgi alanları: yok ----
// Lobide ilgi seçimi kaldırıldı. Eşleşme yalnızca moda göre yapılır.

// ---- Eşleşmeye başla ----
document.getElementById('btnStart').addEventListener('click', () => {
  const err = document.getElementById('lobbyError');
  err.classList.add('hidden');
  const nickname = myNickname || randomNickname();
  setNickname(nickname);
  if (nickname.length < 2) { err.textContent = 'Rumuz alınamadı, sayfayı yenile.'; err.classList.remove('hidden'); return; }

  if (!gatePassed) { err.textContent = 'Önce 18+ kapısını geçmelisin.'; err.classList.remove('hidden'); return; }
  socket.emit('join', { nickname, mode: selectedMode, interests: [], ageConfirmed: true, termsAccepted: true }, (res) => {
    if (!res || !res.ok) { err.textContent = res?.error || 'Bir hata oldu.'; err.classList.remove('hidden'); return; }
    startSearching();
  });
});

function startSearching() {
  show('searching');
  setSearchTitle('Sana uygun biri aranıyor…');
  document.getElementById('searchTags').innerHTML =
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

const MODE_LABELS = { dertlesmek: 'Dertleşmek', eglenmek: 'Eğlenmek', flort: 'Flört' };
function modeLine(partnerModeLabel) {
  return `Sen: ${MODE_LABELS[selectedMode] || selectedMode} • Karşı taraf: ${partnerModeLabel || '—'}`;
}

socket.on('matched', (data) => {
  clearInterval(searchTimer);
  partnerNickname = data.partnerNickname;
  currentRoom = {
    roomId: data.roomId, token: data.reconnectToken, nickname: myNickname,
    mode: selectedMode, interests: [],
    partnerNickname: data.partnerNickname,
    partnerModeLabel: data.partnerModeLabel,
    commonInterests: [],
  };
  saveRoom();
  document.getElementById('partnerName').textContent = partnerNickname;
  document.getElementById('partnerSub').textContent = modeLine(data.partnerModeLabel);
  renderNickname();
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
    mode: selectedMode, interests: [],
    partnerNickname: data.partnerNickname,
    partnerModeLabel: data.partnerModeLabel,
    commonInterests: [],
  };
  saveRoom();
  document.getElementById('partnerName').textContent = partnerNickname || '—';
  document.getElementById('partnerSub').textContent = modeLine(data.partnerModeLabel);
  renderNickname();
  document.getElementById('messages').innerHTML = '';
  (data.history || []).forEach((h) => {
    const who = h.from === myNickname ? 'me' : 'them';
    if (h.type === 'photo' && h.url) addPhoto(h.url, who, h.from, h.at);
    else if (h.type === 'voice' && h.url) addVoice(h.url, who, h.from, h.at);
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
socket.on('voice', (m) => {
  addVoice(m.url, 'them', m.from);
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
// Yazma alanı çok satır yazınca otomatik büyüsün (en fazla CSS'teki 150 px).
function autoGrowInput() {
  msgInput.style.height = 'auto';
  msgInput.style.height = Math.min(msgInput.scrollHeight, 150) + 'px';
}
function sendMessage() {
  const text = msgInput.value.trim();
  if (!text) return;
  socket.emit('message', { text });
  addMessage(text, 'me', myNickname);
  msgInput.value = '';
  autoGrowInput();
  updateSendBtn();
  socket.emit('stop-typing');
}
document.getElementById('btnSend').addEventListener('click', sendMessage);
// Gönder butonu: yazı yokken "＋", yazı varken pembe "➤" olur.
function updateSendBtn() {
  const b = document.getElementById('btnSend');
  if (!b) return;
  const has = msgInput.value.trim().length > 0;
  b.classList.toggle('has-text', has);
  b.textContent = has ? '➤' : '＋';
}
updateSendBtn();
// Enter = gönder, Shift+Enter = alt satır.
msgInput.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } });
msgInput.addEventListener('input', () => {
  autoGrowInput();
  updateSendBtn();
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
function addVoice(url, who, from, at) {
  const el = document.createElement('div');
  el.className = `msg voice-msg ${who}`;
  const row = document.createElement('div');
  row.className = 'voice-row';
  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'voice-play';
  playBtn.textContent = '▶';
  playBtn.setAttribute('aria-label', 'Sesli mesajı oynat');
  const track = document.createElement('div');
  track.className = 'voice-track';
  const fill = document.createElement('div');
  fill.className = 'voice-fill';
  track.appendChild(fill);
  const dur = document.createElement('span');
  dur.className = 'voice-dur';
  dur.textContent = '0:00';
  row.appendChild(playBtn);
  row.appendChild(track);
  row.appendChild(dur);
  el.appendChild(row);
  const meta = document.createElement('span');
  meta.className = 'meta';
  const when = at ? new Date(at) : new Date();
  meta.textContent = `${from} • sesli mesaj • ${when.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}`;
  el.appendChild(meta);
  document.getElementById('messages').appendChild(el);
  scrollMessages();

  const audio = new Audio(url);
  audio.preload = 'metadata';
  const fmt = (s) => {
    if (!isFinite(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${String(sec).padStart(2, '0')}`;
  };
  audio.addEventListener('loadedmetadata', () => { dur.textContent = fmt(audio.duration); });
  audio.addEventListener('timeupdate', () => {
    if (audio.duration) fill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
    dur.textContent = fmt(audio.currentTime);
  });
  audio.addEventListener('ended', () => {
    playBtn.textContent = '▶';
    fill.style.width = '0%';
    if (currentVoiceAudio === audio) currentVoiceAudio = null;
  });
  playBtn.addEventListener('click', () => {
    if (currentVoiceAudio && currentVoiceAudio !== audio) { currentVoiceAudio.pause(); }
    if (audio.paused) {
      currentVoiceAudio = audio;
      audio.play().catch(() => { playBtn.textContent = '▶'; });
      playBtn.textContent = '⏸';
    } else {
      audio.pause();
      playBtn.textContent = '▶';
    }
  });
  // Diğer ses çalarken bu duraklatılsın diye takip edilir.
  audio.addEventListener('pause', () => { if (playBtn.textContent === '⏸') playBtn.textContent = '▶'; });
}
let currentVoiceAudio = null;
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
// Klavye açılınca giriş alanı görünür kalsın, son mesaj görünsün.
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', () => scrollMessages());
}

// ---- Emoji ----
const emojiPanel = document.getElementById('emojiPanel');
EMOJIS.forEach((e) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = e;
  b.addEventListener('click', () => { msgInput.value += e; autoGrowInput(); updateSendBtn(); msgInput.focus(); });
  emojiPanel.appendChild(b);
});
document.getElementById('btnEmoji').addEventListener('click', () => emojiPanel.classList.toggle('hidden'));

// ---- Fotoğraf ----
document.getElementById('btnPhoto').addEventListener('click', () => document.getElementById('photoInput').click());
document.getElementById('btnGallery').addEventListener('click', () => document.getElementById('photoInput').click());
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
    addPhoto(data.url, 'me', myNickname);
  } catch (err) {
    alert('Fotoğraf gönderilemedi: ' + err.message);
  }
});

// ---- Sesli mesaj ----
// Dokun-başlat / dokun-bitir (mobilde basılı tutmadan daha güvenilir).
// En fazla 60 sn, 5 MB. İzin yoksa / desteklenmiyorsa buton gizlenir.
const btnMic = document.getElementById('btnMic');
const recBar = document.getElementById('recBar');
const recTimeEl = document.getElementById('recTime');
const VOICE_MAX_SEC = 60;
let mediaRecorder = null;
let recChunks = [];
let recStream = null;
let recStartTs = 0;
let recTimer = null;
let recording = false;
if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
  if (btnMic) btnMic.style.display = 'none';
}
function fmtRec(s) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}
function stopRecTracks() {
  if (recStream) { recStream.getTracks().forEach((t) => t.stop()); recStream = null; }
}
function showRecBar(show) {
  if (recBar) recBar.classList.toggle('hidden', !show);
  if (btnMic) btnMic.classList.toggle('recording', show);
}
async function startRecording() {
  try {
    recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (_) {
    alert('Mikrofon izni verilmedi, sesli mesaj gönderemezsin.');
    return;
  }
  const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', ''].find((m) => {
    try { return !m || MediaRecorder.isTypeSupported(m); } catch (_) { return false; }
  });
  try {
    mediaRecorder = mime ? new MediaRecorder(recStream, { mimeType: mime }) : new MediaRecorder(recStream);
  } catch (_) {
    alert('Bu tarayıcıda ses kaydı desteklenmiyor.');
    stopRecTracks();
    return;
  }
  recChunks = [];
  mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size) recChunks.push(e.data); };
  mediaRecorder.onstop = () => { stopRecTracks(); };
  mediaRecorder.start(250);
  recording = true;
  recStartTs = Date.now();
  if (recTimeEl) recTimeEl.textContent = '0:00';
  showRecBar(true);
  clearInterval(recTimer);
  recTimer = setInterval(() => {
    const sec = (Date.now() - recStartTs) / 1000;
    if (recTimeEl) recTimeEl.textContent = fmtRec(sec);
    if (sec >= VOICE_MAX_SEC) stopRecording(true);
  }, 250);
}
function stopRecording(send) {
  if (!recording || !mediaRecorder) return;
  recording = false;
  clearInterval(recTimer);
  showRecBar(false);
  const rec = mediaRecorder;
  mediaRecorder = null;
  // DİKKAT: recChunks'i burada sıfırlama! stop() tetiklediğinde son
  // dataavailable parçası ondataavailable ile AYNI diziye eklenir
  // (Safari/iOS'ta parça genelde sadece stop anında gelir). Diziyi
  // onstop içinde, blob oluşturulduktan SONRA temizle.
  const mimeType = rec.mimeType || 'audio/webm';
  rec.onstop = async () => {
    stopRecTracks();
    if (!send) { recChunks = []; return; }
    // Son dataavailable parçası artık bu dizide.
    const chunks = recChunks;
    recChunks = [];
    const blob = new Blob(chunks, { type: mimeType });
    if (!blob.size) { alert('Ses kaydedilemedi, tekrar dene.'); return; }
    if (blob.size > 5 * 1024 * 1024) { alert('Sesli mesaj 5 MB\'den küçük olmalı.'); return; }
    const ext = mimeType.includes('mp4') ? 'mp4' : mimeType.includes('mpeg') ? 'mp3' : 'webm';
    const fd = new FormData();
    fd.append('audio', blob, `ses.${ext}`);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Yükleme başarısız.');
      socket.emit('voice', { url: data.url });
      addVoice(data.url, 'me', myNickname);
    } catch (err) {
      alert('Sesli mesaj gönderilemedi: ' + err.message);
    }
  };
  try { rec.stop(); } catch (_) { stopRecTracks(); }
}
if (btnMic) btnMic.addEventListener('click', () => {
  if (recording) stopRecording(true);
  else startRecording();
});
document.getElementById('btnRecCancel').addEventListener('click', () => stopRecording(false));
document.getElementById('btnRecSend').addEventListener('click', () => stopRecording(true));

// ---- Sohbet menüsü (⋯): Yeni Kişi / Şikayet / Engelle / Ayrıl ----
// Tek dokunuş: onay sorusu yok, seçim anında işler.
const chatMenu = document.getElementById('chatMenu');
function closeChatMenu() { if (chatMenu) chatMenu.classList.add('hidden'); }
document.getElementById('btnChatMenu').addEventListener('click', (e) => {
  e.stopPropagation();
  if (chatMenu) chatMenu.classList.toggle('hidden');
});
document.addEventListener('click', (e) => {
  if (chatMenu && !chatMenu.classList.contains('hidden') && !chatMenu.contains(e.target)) closeChatMenu();
});
if (chatMenu) chatMenu.querySelectorAll('button').forEach((b) => b.addEventListener('click', closeChatMenu));

document.getElementById('btnNext').addEventListener('click', () => {
  clearRoom();
  // Yeni sohbet = yeni rumuz: önce yenile, sunucudaki profili güncelle.
  newNicknameForEntry();
  socket.emit('join', { nickname: myNickname, mode: selectedMode, interests: [], ageConfirmed: true, termsAccepted: true });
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
  clearRoom();
  socket.emit('block');
});

// Canlı sayıyı ilk yüklemede al.
fetch('/api/stats').then((r) => r.json()).then((s) => {
  document.getElementById('onlineCount').textContent = s.online ?? 0;
}).catch(() => {});
