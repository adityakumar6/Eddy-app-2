const OWNER_PIN = "7860";
const GEMINI_API_KEY = "AQ.Ab8RN6KclRtD4vydh51mFvNXlslc1-Wz_RAYhJtpI-_elGtXYA";

function switchQuizMode(modeId) {
  if (typeof playTone === "function") playTone(3);
  ['obj-box', 'sub-box', 'ai-box', 'img-box', 'owner-box'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = (id === modeId) ? 'block' : 'none';
  });
}

function unlockOwner() {
  if (document.getElementById('owner-pin-inp').value === OWNER_PIN) {
    if (typeof playTone === "function") playTone(1);
    document.getElementById('owner-lock-screen').style.display = 'none';
    document.getElementById('owner-panel').style.display = 'block';
  } else {
    if (typeof playTone === "function") playTone(2);
    alert("❌ गलत Owner PIN!");
  }
}

function addOwnerMCQ() {
  const q = document.getElementById('nq-text').value.trim();
  const opts = [
    document.getElementById('nq-o1').value.trim(),
    document.getElementById('nq-o2').value.trim(),
    document.getElementById('nq-o3').value.trim(),
    document.getElementById('nq-o4').value.trim()
  ];
  const ans = parseInt(document.getElementById('nq-ans').value);
  if (!q || opts.includes("")) return alert("कृपया प्रश्न और चारों ऑप्शन भरें!");
  const list = JSON.parse(localStorage.getItem('ownerMCQs') || '[]');
  list.push({ q, opts, ans });
  localStorage.setItem('ownerMCQs', JSON.stringify(list));
  if (typeof playTone === "function") playTone(1);
  alert("✅ नया Objective (MCQ) जुड़ गया!");
  ['nq-text', 'nq-o1', 'nq-o2', 'nq-o3', 'nq-o4'].forEach(id => document.getElementById(id).value = "");
  loadCustomData();
}

function addOwnerSub() {
  const q = document.getElementById('ns-q').value.trim();
  const a = document.getElementById('ns-a').value.trim();
  if (!q || !a) return alert("कृपया प्रश्न और उत्तर लिखें!");
  const list = JSON.parse(localStorage.getItem('ownerSubs') || '[]');
  list.push({ q, a });
  localStorage.setItem('ownerSubs', JSON.stringify(list));
  if (typeof playTone === "function") playTone(1);
  alert("✅ नया Subjective प्रश्न जुड़ गया!");
  document.getElementById('ns-q').value = "";
  document.getElementById('ns-a').value = "";
  loadCustomData();
}

function loadCustomData() {
  const subList = document.getElementById('subjective-list');
  const subs = JSON.parse(localStorage.getItem('ownerSubs') || '[]');
  if (subList) subList.innerHTML = subs.map(i => `<div class="card"><p><b>प्रश्न:</b> ${i.q}<br><b>उत्तर:</b> ${i.a}</p></div>`).join('');

  const qc = document.getElementById('quiz-container');
  const mcqs = JSON.parse(localStorage.getItem('ownerMCQs') || '[]');
  if (qc && mcqs.length > 0) {
    mcqs.forEach(item => {
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = `<h3>⭐ ${item.q}</h3>` + item.opts.map((opt, i) => `<button class="opt-btn" onclick="checkAns(this, ${i === item.ans})">${opt}</button>`).join('');
      qc.appendChild(div);
    });
    const tq = document.getElementById('total-q');
    if (tq) tq.innerText = document.querySelectorAll('#quiz-container .card').length;
  }
}

async function askGemini(promptText, isJson = false) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY.includes("यहाँ_नई")) {
    throw new Error("पहले ai_admin.js में अपनी नई API Key डालें!");
  }
  const gHost = ["generativelanguage", "googleapis", "com"].join(".");
  const apiUrl = "https://" + gHost + "/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + GEMINI_API_KEY.trim();
  const bodyData = {
    contents: [{ parts: [{ text: promptText }] }],
    generationConfig: { maxOutputTokens: 32768 }
  };
  if (isJson) bodyData.generationConfig.responseMimeType = "application/json";

  const res = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bodyData)
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.candidates[0].content.parts[0].text;
}

let lastAiImgStamp = 0;

async function generateAIImage() {
  const userText = document.getElementById('img-prompt').value.trim();
  const out = document.getElementById('ai-img-output');
  if (!userText) return alert("कृपया पहले लिखें कि किस चीज़ की फोटो बनानी है!");
  if (typeof playTone === "function") playTone(3);

  out.innerHTML = `<div class="card"><p>🎨 चित्र तैयार हो रहा है, कृपया 2 सेकंड रुकें...</p></div>`;

  try {
    let engTopic = userText;
    if (GEMINI_API_KEY && !GEMINI_API_KEY.includes("यहाँ_नई")) {
      engTopic = await askGemini(`Convert this Hinglish image request into a clean 3-to-8 word English description (plain text only, no quotes): "${userText}"`);
      engTopic = engTopic.replace(/["'.]/g, "").trim();
    }

    const now = Date.now();
    const canUseFreeAI = (now - lastAiImgStamp) > 46000;

    if (canUseFreeAI) {
      lastAiImgStamp = now;
      const seed = Math.floor(Math.random() * 999999);
      const imgHost = ["image", "pollinations", "ai"].join(".");
      const aiUrl = `https://${imgHost}/prompt/${encodeURIComponent(engTopic)}?width=768&height=768&seed=${seed}&nologo=true`;

      out.innerHTML = `
        <div class="card" style="text-align:center;">
          <p style="font-size:12px;color:var(--sub);margin-bottom:8px;">✨ <b>AI Prompt:</b> ${engTopic}</p>
          <img src="${aiUrl}" onload="if(typeof playTone==='function') playTone(1)" style="width:100%;border-radius:10px;margin-bottom:10px;" alt="AI Image">
          <button onclick="downloadDirectImg('${aiUrl}')" class="start-btn" style="background:#28a745;">⬇️ HD Image Download करें</button>
        </div>`;
      return;
    }

    const wikiHost = ["commons", "wikimedia", "org"].join(".");
    const wUrl = `https://${wikiHost}/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(engTopic)}&gsrnamespace=6&gsrlimit=1&prop=imageinfo&iiprop=url&iiurlwidth=800&format=json&origin=*`;
    const wRes = await fetch(wUrl);
    const wData = await wRes.json();
    const pages = wData.query?.pages ? Object.values(wData.query.pages) : [];
    const realImg = pages[0]?.imageinfo?.[0]?.thumburl || pages[0]?.imageinfo?.[0]?.url;

    if (realImg) {
      out.innerHTML = `
        <div class="card" style="text-align:center;">
          <p style="font-size:12px;color:var(--sub);margin-bottom:8px;">🖼️ <b>Instant HD Result:</b> ${engTopic}</p>
          <img src="${realImg}" onload="if(typeof playTone==='function') playTone(1)" style="width:100%;border-radius:10px;margin-bottom:10px;" alt="HD Image">
          <button onclick="downloadDirectImg('${realImg}')" class="start-btn" style="background:#28a745;">⬇️ HD Image Download करें</button>
        </div>`;
    } else {
      out.innerHTML = `<div class="card"><p>⏳ अगली AI इमेज के लिए कुछ सेकंड रुककर फिर से दबाएं।</p></div>`;
    }
  } catch (e) {
    out.innerHTML = `<div class="card"><p>❌ एरर: ${e.message}</p></div>`;
  }
}

async function generateAIQuiz() {
  const topic = document.getElementById('ai-topic').value.trim();
  const out = document.getElementById('ai-quiz-output');
  if (!topic) return alert("कृपया विषय लिखें!");
  if (typeof playTone === "function") playTone(3);

  out.innerHTML = `<div class="card"><p>🤖 AI शुद्ध हिंदी में ढेर सारे सवाल तैयार कर रहा है, कृपया रुकें...</p></div>`;

  try {
    const prompt = `User request: "${topic}". Generate high-quality MCQ questions strictly in pure Hindi (Devanagari script). Return strictly a JSON array of objects with exact keys: [{"q":"हिंदी में प्रश्न","opts":["A) विकल्प 1","B) विकल्प 2","C) विकल्प 3","D) विकल्प 4"],"ans":0}] where ans is 0, 1, 2, or 3.`;
    const rawJson = await askGemini(prompt, true);
    const aiQs = JSON.parse(rawJson);

    out.innerHTML = `<div class="card" style="background:#e8f5e9;color:#1b5e20;"><b>✅ शुद्ध हिंदी में कुल ${aiQs.length} सवाल तैयार हैं!</b></div>` +
      aiQs.map((item, idx) => `
        <div class="card">
          <h3>🤖 Q${idx + 1}. ${item.q}</h3>
          ${item.opts.map((opt, i) => `<button class="opt-btn" onclick="checkAns(this, ${i === item.ans})">${opt}</button>`).join('')}
        </div>`).join('');
    if (typeof playTone === "function") playTone(1);
  } catch (e) {
    out.innerHTML = `<div class="card"><p>❌ एरर: ${e.message}</p></div>`;
  }
}

async function downloadDirectImg(imgUrl) {
  if (typeof playTone === "function") playTone(3);
  try {
    const res = await fetch(imgUrl);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `Study_HD_Image_${Date.now()}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(blobUrl);
    if (typeof playTone === "function") playTone(1);
  } catch (e) {
    window.open(imgUrl, "_blank");
  }
}

setTimeout(loadCustomData, 600);
