let isSpeaking = false;

function speakText(btn) {
  if (typeof playTone === "function") playTone(3);
  if (!('speechSynthesis' in window)) return alert("आपके फ़ोन में वॉइस सपोर्ट नहीं है।");

  if (isSpeaking) {
    window.speechSynthesis.cancel();
    isSpeaking = false;
    btn.innerText = "🗣️ सुनें";
    return;
  }

  const card = btn.parentElement;
  const title = card.querySelector('h3') ? card.querySelector('h3').innerText : "";
  const body = card.querySelector('p') ? card.querySelector('p').innerText : "";
  const speech = new SpeechSynthesisUtterance(title + ". " + body);
  speech.lang = 'hi-IN';
  speech.rate = 0.95;

  speech.onstart = () => { isSpeaking = true; btn.innerText = "⏹️ रोकें"; };
  speech.onend = () => { isSpeaking = false; btn.innerText = "🗣️ सुनें"; };
  window.speechSynthesis.speak(speech);
}

window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    document.querySelectorAll('.note-item').forEach(card => {
      if (!card.querySelector('.voice-btn')) {
        const b = document.createElement('button');
        b.className = 'voice-btn';
        b.innerText = '🗣️ सुनें';
        b.style.cssText = 'margin-top:10px;padding:6px 12px;border:none;border-radius:20px;background:#1a73e8;color:#fff;font-size:13px;font-weight:bold;';
        b.onclick = function() { speakText(this); };
        card.appendChild(b);
      }
    });
  }, 350);
});
