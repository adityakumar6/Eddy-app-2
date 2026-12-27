window.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toDateString();
  const lastDay = localStorage.getItem('streakLastDay');
  let count = parseInt(localStorage.getItem('streakCount') || '0');
  if (lastDay !== today) {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    count = (lastDay === yesterday) ? count + 1 : 1;
    localStorage.setItem('streakLastDay', today);
    localStorage.setItem('streakCount', count);
  }
  const headerTitle = document.querySelector('.header span');
  if (headerTitle) {
    headerTitle.innerHTML += ` <span style="background:rgba(255,255,255,0.2);padding:2px 8px;border-radius:12px;font-size:12px;">🔥 ${count}d</span>`;
  }

  const notesSec = document.getElementById('notes-sec');
  const searchBox = document.getElementById('search-inp');
  if (notesSec && searchBox) {
    const timerCard = document.createElement('div');
    timerCard.className = 'card';
    timerCard.style.cssText = 'display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#1e3c72,#2a5298);color:#fff;';
    timerCard.innerHTML = `
      <div><div style="font-size:12px;opacity:0.9;">⏱️ 25-Min Study Timer</div><div id="pomo-display" style="font-size:22px;font-weight:bold;">25:00</div></div>
      <div style="display:flex;gap:6px;">
        <button id="pomo-btn" onclick="togglePomo()" style="background:#00c853;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:bold;">▶️ Start</button>
        <button onclick="resetPomo()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:8px 10px;border-radius:8px;">🔄</button>
      </div>`;
    searchBox.insertAdjacentElement('afterend', timerCard);
  }

  setTimeout(() => {
    document.querySelectorAll('.note-item').forEach(card => {
      if (!card.querySelector('.wa-share-btn')) {
        const waBtn = document.createElement('button');
        waBtn.className = 'wa-share-btn';
        waBtn.innerText = '📲 WhatsApp शेयर';
        waBtn.style.cssText = 'margin-top:10px;margin-left:8px;padding:6px 12px;border:none;border-radius:20px;background:#25D366;color:#fff;font-size:13px;font-weight:bold;';
        waBtn.onclick = function() {
          if (typeof playTone === "function") playTone(3);
          const title = card.querySelector('h3') ? card.querySelector('h3').innerText : 'Study Note';
          const text = card.querySelector('p') ? card.querySelector('p').innerText : '';
          const msg = `*${title}*\n\n${text}\n\n🎓 _Shared via My Education App_`;
          const waHost = ["api", "whatsapp", "com"].join(".");
          window.open("https://" + waHost + "/send?text=" + encodeURIComponent(msg), "_blank");
        };
        card.appendChild(waBtn);
      }
    });
  }, 500);
});

let pomoSec = 1500, pomoInterval = null;
function togglePomo() {
  if (typeof playTone === "function") playTone(3);
  const btn = document.getElementById('pomo-btn');
  if (pomoInterval) { clearInterval(pomoInterval); pomoInterval = null; btn.innerText = '▶️ Start'; }
  else {
    btn.innerText = '⏸️ Pause';
    pomoInterval = setInterval(() => {
      if (pomoSec > 0) {
        pomoSec--;
        document.getElementById('pomo-display').innerText = `${String(Math.floor(pomoSec / 60)).padStart(2, '0')}:${String(pomoSec % 60).padStart(2, '0')}`;
      } else { clearInterval(pomoInterval); if (typeof playTone === "function") playTone(1); alert('🎉 25 मिनट पूरे हुए!'); }
    }, 1000);
  }
}

function resetPomo() {
  if (typeof playTone === "function") playTone(3);
  clearInterval(pomoInterval); pomoInterval = null; pomoSec = 1500;
  document.getElementById('pomo-display').innerText = '25:00';
  document.getElementById('pomo-btn').innerText = '▶️ Start';
}

function showCertificate(userName, score, total) {
  if (typeof playTone === "function") playTone(1);
  const old = document.getElementById('cert-modal'); if (old) old.remove();
  const modal = document.createElement('div');
  modal.id = 'cert-modal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:10001;display:flex;justify-content:center;align-items:center;padding:20px;';
  modal.innerHTML = `
    <div style="background:#fff;color:#111;border:6px double #d4af37;border-radius:14px;padding:22px;text-align:center;max-width:340px;width:100%;">
      <div style="font-size:40px;">🏆</div><h2 style="color:#b8860b;margin:4px 0;">CERTIFICATE</h2>
      <p style="font-size:12px;color:#555;">OF EXCELLENCE</p><hr style="border:1px solid #eee;margin:10px 0;">
      <p style="font-size:13px;">यह प्रमाणित किया जाता है कि</p>
      <h3 style="font-size:20px;color:#1a73e8;margin:6px 0;">${userName}</h3>
      <p style="font-size:13px;">ने क्विज़ में <b>${score} / ${total}</b> अंक प्राप्त किए हैं।</p>
      <button onclick="document.getElementById('cert-modal').remove()" style="margin-top:15px;width:100%;background:#1a73e8;color:#fff;border:none;padding:10px;border-radius:8px;font-weight:bold;">✅ शानदार!</button>
    </div>`;
  document.body.appendChild(modal);
}
