let popupCount = 0;

function openInsta() {
  if (typeof playTone === "function") playTone(3);
  const igHost = ["www", "instagram", "com"].join(".");
  window.open("https://" + igHost + "/azxox_?knvt=MWF0Y2Fka2l4Zjk2NQ==", "_blank");
}

function triggerUpdatePopups() { popupCount = 1; showUpdateModal(); }

function showUpdateModal() {
  if (typeof playTone === "function") playTone(1);
  if (navigator.vibrate) navigator.vibrate(120);
  document.getElementById('up-badge').innerText = `🔥 v2.0 Update (Reminder ${popupCount}/3)`;
  document.getElementById('update-modal').style.display = 'flex';
}

function handleClosePopup() {
  if (typeof playTone === "function") playTone(2);
  document.getElementById('update-modal').style.display = 'none';
  if (popupCount < 3) { popupCount++; setTimeout(showUpdateModal, 600); }
}

function goToUpdateWebsite() {
  if (typeof playTone === "function") playTone(1);
  document.getElementById('update-modal').style.display = 'none';
  const ytHost = ["www", "youtube", "com"].join(".");
  window.open("https://" + ytHost + "/@greengameroffical", "_blank");
}
