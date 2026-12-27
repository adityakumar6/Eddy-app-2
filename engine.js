function openMyChannel() {
  if (typeof playTone === "function") playTone(3);
  window.open("https://youtube.com", "_blank");
}

function toggleTheme() {
  if (typeof playTone === "function") playTone(3);
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  document.getElementById('theme-btn').innerText = isDark ? '☀️' : '🌙';
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function loadProfile() {
  const name = localStorage.getItem('user') || "A";
  const pic = localStorage.getItem('userPic');
  const av = document.getElementById('profile-avatar');
  if (!av) return;
  av.innerHTML = pic ? `<img src="${pic}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">` : name.charAt(0).toUpperCase();
}

function openLogin() { if (typeof playTone === "function") playTone(3); document.getElementById('login-screen').style.display = 'flex'; }
function closeLogin() { document.getElementById('login-screen').style.display = 'none'; }

function saveUser() {
  if (typeof playTone === "function") playTone(1);
  const name = document.getElementById('user-name').value.trim() || "A";
  const file = document.getElementById('user-pic').files[0];
  localStorage.setItem('user', name);
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => { localStorage.setItem('userPic', e.target.result); loadProfile(); closeLogin(); };
    reader.readAsDataURL(file);
  } else { loadProfile(); closeLogin(); }
}

function openTab(id, el) {
  if (typeof playTone === "function") playTone(3);
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  el.classList.add('active');
}

function searchNotes() {
  const q = document.getElementById('search-inp').value.toLowerCase();
  document.querySelectorAll('#notes-container .card').forEach(c => { c.style.display = c.innerText.toLowerCase().includes(q) ? 'block' : 'none'; });
}

let score = 0, answered = 0;

function checkAns(btn, isCorrect) {
  const parent = btn.parentElement;
  if (parent.dataset.done) return;
  parent.dataset.done = "1";
  answered++;

  if (isCorrect) {
    if (typeof playTone === "function") playTone(1);
    btn.style.background = '#28a745';
    btn.style.color = '#fff';
    score++;
  } else {
    if (typeof playTone === "function") playTone(2);
    btn.style.background = '#dc3545';
    btn.style.color = '#fff';
    if (navigator.vibrate) navigator.vibrate(150);

    // गलत होने पर सही वाले बटन को अपने आप हरा (Green) करना
    parent.querySelectorAll('.opt-btn').forEach(optBtn => {
      if (optBtn.getAttribute('onclick').includes('true')) {
        optBtn.style.background = '#28a745';
        optBtn.style.color = '#fff';
      }
    });
  }

  document.getElementById('score').innerText = score;
  const total = document.querySelectorAll('#quiz-container .card').length;
  if (answered === total && typeof showCertificate === "function") {
    setTimeout(() => showCertificate(localStorage.getItem('user') || "Smart Student", score, total), 500);
  }
}

function resetQuiz() {
  if (typeof playTone === "function") playTone(3);
  score = 0; answered = 0;
  document.getElementById('score').innerText = '0';
  renderApp();
}

function renderApp() {
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark');
    const tb = document.getElementById('theme-btn');
    if (tb) tb.innerText = '☀️';
  }
  loadProfile();
  const nc = document.getElementById('notes-container');
  if (nc && typeof notesData !== "undefined") {
    nc.innerHTML = notesData.map(n => `<div class="card note-item"><h3>📘 ${n.title}</h3><p>${n.text}</p></div>`).join('');
  }
  const qc = document.getElementById('quiz-container');
  if (qc && typeof quizData !== "undefined") {
    document.getElementById('total-q').innerText = quizData.length;
    qc.innerHTML = quizData.map((item, idx) => `<div class="card"><h3>Q${idx + 1}. ${item.q}</h3>${item.opts.map((opt, i) => `<button class="opt-btn" onclick="checkAns(this, ${i === item.ans})">${opt}</button>`).join('')}</div>`).join('');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  let p = 0;
  const bar = document.getElementById('progress-bar'), txt = document.getElementById('percent-text'), ls = document.getElementById('loading-screen');
  const iv = setInterval(() => {
    p += 5;
    if (bar) bar.style.width = p + '%';
    if (txt) txt.innerText = p + '%';
    if (p >= 100) {
      clearInterval(iv);
      if (typeof playTone === "function") playTone(1);
      if (ls) ls.style.display = 'none';
      renderApp();
    }
  }, 35);
});
setInterval(() => {
  document.querySelectorAll('.note-item').forEach(card => {
    if (!card.querySelector('.voice-btn') && typeof speakText === "function") {
      const b = document.createElement('button');
      b.className = 'voice-btn';
      b.innerText = '🗣️ सुनें';
      b.style.cssText = 'margin-top:10px;padding:6px 12px;border:none;border-radius:20px;background:#1a73e8;color:#fff;font-size:13px;font-weight:bold;';
      b.onclick = function() { speakText(this); };
      card.appendChild(b);
    }
    if (!card.querySelector('.wa-share-btn')) {
      const w = document.createElement('button');
      w.className = 'wa-share-btn';
      w.innerText = '📲 WhatsApp शेयर';
      w.style.cssText = 'margin-top:10px;margin-left:8px;padding:6px 12px;border:none;border-radius:20px;background:#25D366;color:#fff;font-size:13px;font-weight:bold;';
      w.onclick = function() {
        if (typeof playTone === "function") playTone(3);
        const t = card.querySelector('h3') ? card.querySelector('h3').innerText : 'Note';
        const p = card.querySelector('p') ? card.querySelector('p').innerText : '';
        const waHost = ["api", "whatsapp", "com"].join(".");
        window.open("https://" + waHost + "/send?text=" + encodeURIComponent(`*${t}*\n\n${p}\n\n🎓 _My Education App_`), "_blank");
      };
      card.appendChild(w);
    }
  });
}, 800);
AQ.Ab8RN6L3R0d7wN2LXC17UsN0dXuWiLICx7bLzhLU2pWZ3YZP9Q