// Bir Derdim Var — istemci
// Gerçek Socket.io istemcisi. Bot yok, sahte mesaj yok, demo veri yok.
// Eşleşme olmazsa kullanıcı beklemede kalır; sunucu asla bot uydurmaz.

const socket = io();

const INTERESTS = [
  'Müzik', 'Film', 'Dizi', 'Oyun', 'Kitap', 'Spor', 'Yemek', 'Gezi',
  'Fotoğraf', 'Teknoloji', 'Araba', 'Moda', 'Astroloji', 'Kahve', 'Doğa', 'Sanat',
];
const EMOJIS = ['😀','😂','🥲','😢','😡','❤️','💔','🫂','🙏','👍','👎','🔥','😴','🤔','😅','🥺','😎','🙄','🤗','💬'];
const NICK_WORDS = ['Gece', 'Sessiz', 'Yalnız', 'Dertli', 'Rüzgar', 'Deniz', 'Ay', 'Yıldız', 'Sabah', 'Gölge'];
const NICK_WORDS2 = ['Kuşu', 'Yolcusu', 'Dostu', 'Kızı', 'Oğlu', 'Ruhu', 'Sesi', 'İzci', 'Gezer', 'Düşünür'];

let selectedMode = 'dertlesmek';
let selectedInterests = new Set();
let myNickname = '';
let partnerNickname = '';
let searchWaitSec = 0;
let searchTimer = null;
let typingTimer = null;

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
// Doğum tarihi yalnızca tarayıcıda kontrol edilir, sunucuya gönderilmez.
// Onay yalnızca oturum depolamasında (sessionStorage) tutulur; sekme
// kapanınca silinir. Sunucuya yalnızca evet/hayır onayı (join'da) gider.
const CONSENT_KEY = 'bdv-consent-v1';
let gatePassed = false;

function calcAge(birthDate) {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age -= 1;
  return age;
}

function passGate() {
  gatePassed = true;
  try {
    sessionStorage.setItem(CONSENT_KEY, JSON.stringify({ ok: true, at: new Date().toISOString() }));
  } catch (_) { /* depolama kapalıysa kapı yine de bu oturumda geçer */ }
  show('lobby');
}

document.getElementById('btnAdult').addEventListener('click', () => {
  const err = document.getElementById('gateError');
  err.classList.add('hidden');
  const raw = document.getElementById('birthDate').value;
  if (!raw) { err.textContent = 'Devam etmek için doğum tarihini gir.'; err.classList.remove('hidden'); return; }
  const birth = new Date(raw);
  if (Number.isNaN(birth.getTime())) { err.textContent = 'Geçerli bir doğum tarihi gir.'; err.classList.remove('hidden'); return; }
  if (calcAge(birth) < 18) {
    err.textContent = 'Bu uygulama yalnızca 18 yaş ve üzeri içindir.';
    document.getElementById('minorMsg').classList.remove('hidden');
    return;
  }
  if (!document.getElementById('checkAge').checked) { err.textContent = '"18 yaşından büyüğüm" kutusunu işaretle.'; err.classList.remove('hidden'); return; }
  if (!document.getElementById('checkTerms').checked) { err.textContent = 'Kullanım Koşulları ve Gizlilik Politikası\'nı kabul etmeden devam edemezsin.'; err.classList.remove('hidden'); return; }
  if (!document.getElementById('checkKvkk').checked) { err.textContent = 'KVKK Aydınlatma Metni\'ni okuduğunu onaylamadan devam edemezsin.'; err.classList.remove('hidden'); return; }
  passGate();
});
document.getElementById('btnMinor').addEventListener('click', () => {
  document.getElementById('minorMsg').classList.remove('hidden');
});

// Bu oturumda kapıdan zaten geçildiyse kapıyı atla.
try {
  const saved = JSON.parse(sessionStorage.getItem(CONSENT_KEY) || 'null');
  if (saved && saved.ok) { gatePassed = true; show('lobby'); }
} catch (_) {}

// ---- Rumuz ----
function randomNickname() {
  const a = NICK_WORDS[Math.floor(Math.random() * NICK_WORDS.length)];
  const b = NICK_WORDS2[Math.floor(Math.random() * NICK_WORDS2.length)];
  const n = Math.floor(Math.random() * 90) + 10;
  return `${a}${b}${n}`;
}
document.getElementById('btnDice').addEventListener('click', () => {
  document.getElementById('nickname').value = randomNickname();
});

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
  const nickname = document.getElementById('nickname').value.trim();
  if (nickname.length < 2) { err.textContent = 'Önce bir rumuz yaz ya da 🎲 ile rastgele seç.'; err.classList.remove('hidden'); return; }
  if (selectedInterests.size === 0) { err.textContent = 'En az 1 ilgi alanı seç.'; err.classList.remove('hidden'); return; }

  myNickname = nickname;
  if (!gatePassed) { err.textContent = 'Önce 18+ kapısını geçmelisin.'; err.classList.remove('hidden'); return; }
  socket.emit('join', { nickname, mode: selectedMode, interests: [...selectedInterests], ageConfirmed: true, termsAccepted: true }, (res) => {
    if (!res || !res.ok) { err.textContent = res?.error || 'Bir hata oldu.'; err.classList.remove('hidden'); return; }
    startSearching();
  });
});

function startSearching() {
  show('searching');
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
  document.getElementById('onlineCount').textContent = s.online ?? 0;
  document.getElementById('searchOnline').textContent = s.online ?? 0;
  document.getElementById('searchQueue').textContent = s.searching ?? 0;
  document.getElementById('footerStats').textContent = `Çevrimiçi: ${s.online ?? 0} • Sırada: ${s.searching ?? 0} • Sohbette: ${s.activeChats ?? 0}`;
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
  const reasonText = { reported: 'Karşı taraf sohbeti şikayetle bitirdi.', blocked: 'Sohbet engelleme ile bitti.', next: 'Karşı taraf yeni kişiye geçti.', left: 'Karşı taraf ayrıldı.', disconnected: 'Karşı tarafın bağlantısı koptu.' }[d?.reason] || 'Sohbet bitti.';
  addSystem(`ℹ️ ${reasonText}`);
  setTimeout(() => { show('lobby'); }, 1200);
});
socket.on('reported', () => { closeReport(); show('lobby'); });
socket.on('blocked', () => { show('lobby'); });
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

function addMessage(text, who, from) {
  const el = document.createElement('div');
  el.className = `msg ${who}`;
  el.textContent = text;
  const meta = document.createElement('span');
  meta.className = 'meta';
  meta.textContent = `${from} • ${new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}`;
  el.appendChild(meta);
  document.getElementById('messages').appendChild(el);
  scrollMessages();
}
function addPhoto(url, who, from) {
  const el = document.createElement('div');
  el.className = `msg ${who}`;
  const img = document.createElement('img');
  img.src = url; img.alt = 'Gönderilen fotoğraf'; img.loading = 'lazy';
  el.appendChild(img);
  const meta = document.createElement('span');
  meta.className = 'meta';
  meta.textContent = `${from} • fotoğraf`;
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
  socket.emit('next');
  startSearching();
});
document.getElementById('btnLeave').addEventListener('click', () => {
  socket.emit('leave-chat');
  show('lobby');
});
document.getElementById('btnReport').addEventListener('click', () => document.getElementById('reportModal').classList.remove('hidden'));
document.getElementById('btnCancelReport').addEventListener('click', closeReport);
function closeReport() { document.getElementById('reportModal').classList.add('hidden'); }
document.getElementById('btnSendReport').addEventListener('click', () => {
  const reason = document.getElementById('reportReason').value;
  socket.emit('report', { reason });
});
document.getElementById('btnBlock').addEventListener('click', () => {
  if (!confirm(`${partnerNickname} engellensin mi? Bu oturumda bir daha eşleşmeyeceksiniz.`)) return;
  socket.emit('block');
});

// Canlı sayıyı ilk yüklemede al.
fetch('/api/stats').then((r) => r.json()).then((s) => {
  document.getElementById('onlineCount').textContent = s.online ?? 0;
}).catch(() => {});
