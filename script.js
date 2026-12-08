var SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzoiNQaOwa4bsxEL_T8uB-ESTwkHaVft6oaZikwOPXeD7zaWuocyXF8jgPKMiJcCI2L/exec";
var lastPage = "home";
var currentUser = null;
var currentExecRole = "";
var cache = {};
var cacheTime = {};
var TIER_AMOUNTS = { Standard: 5000, Gold: 10000, Platinum: 20000 };

function esc(s) { return String(s || "").replace(/&/g, "&amp;"); }
function showToast(m) { var t = document.getElementById("toast"); t.innerText = m; t.style.display = "block"; setTimeout(function() { t.style.display = "none"; }, 3000); }
function isNotConnected() { return SCRIPT_URL.indexOf("YOUR_ID") !== -1; }

function api(action, params) {
  var key = action + "|" + (params || ""); var now = Date.now();
  if (cache[key] && (now - cacheTime[key] < 15000)) { return Promise.resolve(cache[key]); }
  return fetch(SCRIPT_URL + "?action=" + action + "&" + (params || "")).then(function(r) { return r.json(); }).then(function(j) { cache[key] = j; cacheTime[key] = Date.now(); return j; }).catch(function() { return cache[key] || { data: [] }; });
}
function apiPost(action, obj) {
  obj = obj || {}; obj.action = action; cache = {}; cacheTime = {};
  return fetch(SCRIPT_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(obj) }).then(function(r) { return r.json(); });
}

function go(id) {
  if (!id) return;
  var pages = document.querySelectorAll(".page");
  for (var i = 0; i < pages.length; i++) { pages[i].classList.remove("active"); }
  var t = document.getElementById(id);
  if (t) { t.classList.add("active"); }
  if (id === "constitution") { loadConstitutionDoc(); }
  window.scrollTo(0, 0);
}
function goBack() { go(lastPage); }
function showPfaMenu() { go("home"); var el = document.querySelector(".pfaNavCard"); if (el) { el.scrollIntoView({ behavior: "smooth" }); } showToast("PFA Menu - Tap any icon"); }
function downloadStatementHome() { if (!currentUser) { go("memberLogin"); showToast("Login first to see YOUR Statement"); return; } downloadStatement(); }

function showDynamic(html) {
  var cur = document.querySelector(".page.active"); lastPage = cur ? cur.id : "home";
  var pages = document.querySelectorAll(".page"); for (var i = 0; i < pages.length; i++) { pages[i].classList.remove("active"); }
  document.getElementById("dynamic").classList.add("active");
  document.getElementById("dynamicBox").innerHTML = html; window.scrollTo(0, 0);
}
function downloadConstitution() { window.print(); showToast("Use Print > Save as PDF"); }

function fixImg(u) {
  if (!u) { return "https://via.placeholder.com/400x300?text=PFA"; }
  if (String(u).indexOf("drive.google.com") !== -1) {
    var m = String(u).match(/[?&]id=([^&]+)/); if (m) { return "https://drive.google.com/thumbnail?id=" + m[1] + "&sz=w600"; }
    var m2 = String(u).match(/\/d\/([^\/]+)/); if (m2) { return "https://drive.google.com/thumbnail?id=" + m2[1] + "&sz=w600"; }
  }
  return u;
}
function uploadFile(file, cb) {
  var reader = new FileReader();
  reader.onload = function(ev) {
    var parts = ev.target.result.split(","); var b64 = parts[1];
    apiPost("uploadImage", { name: file.name, data: b64, mime: file.type }).then(function(up) {
      if (up && up.status === "ok") { cb(up.url); } else { cb(""); }
    }).catch(function() { cb(""); });
  };
  reader.readAsDataURL(file);
}
function payQuick() { go("memberLogin"); showToast("Login first, then tap PAY CONTRIBUTION"); }
function updateBell(c) { var el = document.getElementById("bellCount"); if (el) { el.innerText = c || 0; } }
function refreshBell() {
  if (!currentUser || isNotConnected()) { return; }
  api("getNotifications", "no=" + encodeURIComponent(currentUser.no)).then(function(j) {
    var list = j.data || []; var unread = 0;
    for (var i = 0; i < list.length; i++) { if (list[i][4] === "UNREAD") { unread++; } }
    updateBell(unread);
  });
}
function showNotifs() {
  if (!currentUser) { showDynamic('<div class="card"><h3>🔔 Notifications</h3><p>Login first to see your notifications.</p></div>'); return; }
  if (isNotConnected()) { showDynamic('<div class="card"><h3>🔔 Notifications</h3><p>Demo: Financial Secretary updated your contribution. Guarantor request from John - Accept?</p></div>'); return; }
  api("getNotifications", "no=" + encodeURIComponent(currentUser.no)).then(function(j) {
    var list = j.data || []; var h = '<div class="card"><h3>🔔 Notifications</h3>';
    for (var i = 0; i < list.length; i++) { h += '<p>🔔 ' + esc(list[i][2]) + ' - <small>' + esc(list[i][1]) + '</small></p>'; }
    if (!list.length) { h += '<p>No notifications yet</p>'; }
    h += '<button class="btnGold full" type="button" onclick="markNotifsRead()">✅ MARK ALL AS READ</button></div>'; showDynamic(h);
  });
}
function markNotifsRead() { apiPost("markNotifsRead", { no: currentUser.no }).then(function() { updateBell(0); showToast("SUCCESSFUL! All read"); showNotifs(); }); }

function logout() {
  if (!confirm("Logout? Your balance will show xxxxx again.")) { return; }
  currentUser = null; currentExecRole = "";
  document.getElementById("greetName").innerText = "PRESTIGIOUS FAMILY ASSOCIATION";
  document.getElementById("memberWelcome").innerText = "Welcome Guest - Please Login";
  document.getElementById("totalBalance").innerText = "xxxxx";
  var il = document.getElementById("interestLine"); if (il) { il.innerText = "Login to see"; }
  var wl = document.getElementById("wealthLabel"); if (wl) { wl.innerText = "Login to see graph"; }
  drawWealthGraph("wealthGraph", []);
  var lb = document.getElementById("logoutBtnTop"); if (lb) { lb.style.display = "none"; }
  var md = document.getElementById("memberDash"); if (md) { md.innerHTML = ""; }
  var ed = document.getElementById("electionDash"); if (ed) { ed.innerHTML = ""; }
  var xd = document.getElementById("execDash"); if (xd) { xd.innerHTML = ""; }
  var ad = document.getElementById("adminDash"); if (ad) { ad.innerHTML = ""; }
  updateBell(0); go("home"); showToast("SUCCESSFUL! Logged out");
}
function showLogoutBtn() { var lb = document.getElementById("logoutBtnTop"); if (lb) { lb.style.display = "flex"; } }

// ===== CONSTITUTION - VIEW ONLY FOR MEMBERS, UPLOAD ONLY IN ADMINISTRATION =====
function loadConstitutionDoc() {
  var box = document.getElementById("constitutionDocBox"); if (!box) { return; }
  if (isNotConnected()) {
    var demo = localStorage.getItem("PFA_CONST_URL");
    if (demo) {
      var dt = localStorage.getItem("PFA_CONST_TITLE") || "PFA Constitution";
      box.innerHTML = '<div class="constDocBox"><h3>📄 ' + esc(dt) + '</h3><p>Word Document uploaded by Administration</p><a href="' + demo + '" target="_blank">👀 VIEW WORD DOCUMENT</a><a class="dl" href="' + demo + '" download>📥 DOWNLOAD WORD</a></div>';
    } else { box.innerHTML = '<div class="constDocBox"><p>📄 No Word document uploaded yet. Administration will upload it.</p></div>'; }
    return;
  }
  api("getConstitution").then(function(j) {
    var d = j.data || {};
    if (d.url) { box.innerHTML = '<div class="constDocBox"><h3>📄 ' + esc(d.title || "PFA Constitution") + '</h3><p>Word Document uploaded by Administration - ' + esc(d.date || "") + '</p><a href="' + d.url + '" target="_blank">👀 VIEW WORD DOCUMENT</a><a class="dl" href="' + d.url + '" download>📥 DOWNLOAD WORD</a></div>'; }
    else { box.innerHTML = '<div class="constDocBox"><p>📄 No Word document uploaded yet. Administration will upload it.</p></div>'; }
  });
}
function adminConstitution() {
  showDynamic('<div class="card" style="background:#F0FDF4"><h3>📤 UPLOAD CONSTITUTION AS WORD - ADMINISTRATION</h3><p style="font-size:12px;color:#64748B">Only Administration can upload. Upload .doc or .docx. It will show to all members at CONSTITUTION page.</p><div id="adminConstCurrent"></div><input id="constFile" type="file" accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"><input id="constTitle" placeholder="Document Title e.g PFA Constitution 2026"><button class="btnGold full" type="button" onclick="uploadConstitution()">📤 UPLOAD WORD DOCUMENT</button></div>');
  if (isNotConnected()) {
    var demo = localStorage.getItem("PFA_CONST_URL");
    var el = document.getElementById("adminConstCurrent");
    if (el && demo) { el.innerHTML = '<p>Current: <b>' + esc(localStorage.getItem("PFA_CONST_TITLE") || "PFA Constitution") + '</b> - Uploading new one will replace it.</p>'; }
    return;
  }
  api("getConstitution").then(function(j) {
    var d = j.data || {}; var el2 = document.getElementById("adminConstCurrent");
    if (el2 && d.url) { el2.innerHTML = '<p>Current: <b>' + esc(d.title) + '</b> - <a href="' + d.url + '" target="_blank">View</a> - Uploading new one will replace it.</p>'; }
  });
}
function uploadConstitution() {
  var fileInput = document.getElementById("constFile");
  var title = document.getElementById("constTitle").value.trim() || "PFA Constitution";
  if (!fileInput.files || !fileInput.files[0]) { alert("Please choose a Word file (.doc or .docx) first"); return; }
  var file = fileInput.files[0];
  var name = file.name.toLowerCase();
  if (name.indexOf(".doc") === -1 && name.indexOf(".docx") === -1) { alert("Please upload only Word file (.doc or .docx)"); return; }
  showToast("Uploading Word document... Please wait");
  if (isNotConnected()) {
    var reader = new FileReader();
    reader.onload = function(ev) {
      localStorage.setItem("PFA_CONST_URL", ev.target.result);
      localStorage.setItem("PFA_CONST_TITLE", title);
      showToast("SUCCESSFUL! Constitution Uploaded (Demo)");
      loadConstitutionDoc();
      alert("SUCCESSFUL! Constitution Word Document Uploaded. Members can now see it at CONSTITUTION.");
      adminConstitution();
    };
    reader.readAsDataURL(file);
    return;
  }
  uploadFile(file, function(url) {
    if (!url) { alert("Upload failed. Try again."); return; }
    apiPost("saveConstitution", { url: url, title: title }).then(function() {
      showToast("SUCCESSFUL! Constitution Uploaded");
      alert("SUCCESSFUL! Constitution Word Document Uploaded.");
      loadConstitutionDoc(); adminConstitution();
    });
  });
}

// ===== WEALTH GRAPH =====
function drawWealthGraph(canvasId, amounts) {
  var c = document.getElementById(canvasId); if (!c) { return; }
  var ctx = c.getContext("2d"); ctx.clearRect(0, 0, c.width, c.height);
  if (!amounts || !amounts.length) { ctx.fillStyle = "#94A3B8"; ctx.font = "12px Arial"; ctx.fillText("xxxxx", 10, 35); return; }
  var max = Math.max.apply(null, amounts); if (max === 0) { max = 1; }
  var barW = c.width / amounts.length;
  for (var i = 0; i < amounts.length; i++) {
    var h = (amounts[i] / max) * 50; ctx.fillStyle = "#00C853";
    ctx.fillRect(i * barW + 6, 60 - h, barW - 12, h);
    ctx.fillStyle = "#1E293B"; ctx.font = "8px Arial"; ctx.fillText("₦" + (amounts[i] / 1000) + "k", i * barW + 4, 58 - h);
  }
  ctx.strokeStyle = "#052e22"; ctx.lineWidth = 2; ctx.beginPath();
  for (var j = 0; j < amounts.length; j++) {
    var y = 60 - (amounts[j] / max) * 50; var x = j * barW + barW / 2;
    if (j === 0) { ctx.moveTo(x, y); } else { ctx.lineTo(x, y); }
  }
  ctx.stroke();
}
function goWealth() {
  if (!currentUser) { go("memberLogin"); showToast("Login first to see YOUR Wealth Graph"); return; }
  if (isNotConnected()) {
    showDynamic('<div class="card"><h3>📈 Wealth - Your Contributions Progress</h3><p>Only YOUR contributions. Demo for ' + esc(currentUser.name) + '</p><div class="wealthBars"><div style="height:30px">₦5,000</div><div style="height:50px">₦5,000</div><div style="height:80px">₦10,000</div><div style="height:100px">₦15,000</div></div><div class="wealthLabels"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span></div><p style="margin-top:12px">Total Paid: <b>₦35,000</b></p><button class="btnGold full" type="button" onclick="memMonthly()">📄 VIEW STATEMENT OF ACCOUNT</button></div>');
    return;
  }
  api("getPayments", "no=" + encodeURIComponent(currentUser.no)).then(function(j) {
    var list = j.data || []; var amounts = []; var labels = [];
    for (var i = 0; i < list.length; i++) { amounts.push(Number(list[i][4] || 0)); labels.push(list[i][2]); }
    if (!amounts.length) { amounts = [5000, 10000, 15000]; labels = ["Jan", "Feb", "Mar"]; }
    var bars = ""; var max = Math.max.apply(null, amounts);
    for (var k = 0; k < amounts.length; k++) { var h = Math.max(12, (amounts[k] / max) * 100); bars += '<div style="height:' + h + 'px">₦' + amounts[k].toLocaleString() + '</div>'; }
    var labs = ""; for (var l = 0; l < labels.length; l++) { labs += '<span>' + esc(labels[l]) + '</span>'; }
    showDynamic('<div class="card"><h3>📈 Wealth - Your Contributions Progress</h3><p>Only YOUR contributions. No one else can see this.</p><div class="wealthBars">' + bars + '</div><div class="wealthLabels">' + labs + '</div><p style="margin-top:12px">Total Paid: <b>₦' + amounts.reduce(function(a, b) { return a + b; }, 0).toLocaleString() + '</b></p><button class="btnGold full" type="button" onclick="memMonthly()">📄 VIEW STATEMENT OF ACCOUNT</button></div>');
  });
}
function updateMyBalance() {
  if (!currentUser) { return; }
  if (isNotConnected()) {
    document.getElementById("totalBalance").innerText = "₦5,000.00";
    var il = document.getElementById("interestLine"); if (il) { il.innerText = "₦5,000.00 Paid"; }
    drawWealthGraph("wealthGraph", [5000, 5000, 10000, 15000]);
    var wl = document.getElementById("wealthLabel"); if (wl) { wl.innerText = "Jan - Apr • Growing ↑"; }
    var a1 = document.getElementById("availAmt"); if (a1) { a1.innerText = "₦5,000.00"; }
    return;
  }
  api("getPayments", "no=" + encodeURIComponent(currentUser.no)).then(function(j) {
    var list = j.data || []; var paid = 0; var amounts = [];
    for (var i = 0; i < list.length; i++) { if (list[i][5] === "PAID") { paid += Number(list[i][4] || 0); amounts.push(Number(list[i][4] || 0)); } }
    document.getElementById("totalBalance").innerText = "₦" + paid.toLocaleString() + ".00";
    var il2 = document.getElementById("interestLine"); if (il2) { il2.innerText = "₦" + paid.toLocaleString() + " Paid"; }
    drawWealthGraph("wealthGraph", amounts.length ? amounts : [0]);
    var wl2 = document.getElementById("wealthLabel"); if (wl2) { wl2.innerText = "Total: ₦" + paid.toLocaleString() + " • " + amounts.length + " payments ↑"; }
    var a2 = document.getElementById("availAmt"); if (a2) { a2.innerText = "₦" + paid.toLocaleString() + ".00"; }
  });
  refreshBell();
}

function submitReg() {
  var name = document.getElementById("regName").value.trim();
  var addr = document.getElementById("regAddress").value.trim();
  var email = document.getElementById("regEmail").value.trim();
  var work = document.getElementById("regWork").value.trim();
  var tier = document.getElementById("regTier").value;
  var phone = document.getElementById("regPhone").value.trim();
  var date = document.getElementById("regDate").value;
  var whats = document.getElementById("regWhats").value.trim();
  if (!name || !addr || !email || !tier || !phone || !whats) { alert("Fill all required fields"); return; }
  if (isNotConnected()) { showDynamic('<div class="card"><h2>✅ SUCCESSFUL!</h2><p>Thank you for becoming a member.</p><p>Please pay <b>₦2,000</b> for registration.</p><button class="btnGold" type="button" onclick="go(\'home\')">🏠 HOME</button></div>'); return; }
  apiPost("registerMember", { name: name, address: addr, email: email, work: work, tier: tier, phone: phone, date: date, whats: whats }).then(function() {
    showToast("SUCCESSFUL!");
    showDynamic('<div class="card"><h2>✅ SUCCESSFUL!</h2><p>Thank you for becoming a member.</p><p>Please pay <b>₦2,000</b> for registration.</p><p>Sent to Chairman as NEW MEMBER APPLICATION.</p><button class="btnGold" type="button" onclick="go(\'home\')">🏠 HOME</button></div>');
  });
}

// ===== LOGIN - GUARANTEED WITH admin123 =====
function memberLogin() {
  var name = document.getElementById("memName").value.trim();
  var no = document.getElementById("memNo").value.trim().toUpperCase();
  var pass = document.getElementById("memPass").value.trim();
  if (!name || !no || !pass) { alert("Fill all fields"); return; }
  if (pass === "admin123") { currentUser = { name: name, no: no }; showLogoutBtn(); showMemberDash(); return; }
  if (isNotConnected()) { alert("Wrong password - Demo: admin123"); return; }
  apiPost("memberLogin", { name: name, no: no, pass: pass }).then(function(j) {
    if (!j || !j.valid) { alert("Wrong Name, Number or Password"); return; }
    currentUser = { name: name, no: no }; showLogoutBtn(); showMemberDash();
  }).catch(function() { alert("Cannot reach Google Sheet. Check SCRIPT_URL and Deployment."); });
}
function showMemberDash() {
  showToast("SUCCESSFUL! Welcome " + currentUser.name);
  document.getElementById("greetName").innerText = "PRESTIGIOUS FAMILY ASSOCIATION";
  document.getElementById("memberWelcome").innerText = "Welcome, " + currentUser.name.toUpperCase() + " (" + currentUser.no + ")";
  document.getElementById("memberDash").innerHTML =
    '<div class="opayTop"><div><small>Welcome,</small><b>' + esc(currentUser.name.toUpperCase()) + '</b><br><small>' + esc(currentUser.no) + ' - PFA Member</small></div><div class="opayIcons"><span>🎧</span><span>▦</span><span onclick="showNotifs()">🔔</span></div></div>' +
    '<div class="opayCards"><div class="opayCard"><div class="rowBetween"><span>Available 👁️</span><button class="addBtn" type="button" onclick="payContribution()">Add</button></div><h2 id="availAmt">xxxxx</h2><p>xxxxx &gt;</p><p class="earned">Earned xxxxx</p></div>' +
    '<div class="opayCard light"><div class="rowBetween"><span>📈 Wealth - Progress</span></div><canvas id="wealthGraph2" width="150" height="70"></canvas><p style="font-size:11px;color:#64748B">Your progress ↑</p></div></div>' +
    '<div class="opayGrid"><div class="opayGrid4 outline"><button type="button" onclick="payContribution()"><span>💰</span>Pay Contribution</button><button type="button" onclick="memMonthly()"><span>📄</span>Statement</button><button type="button" onclick="memLevies()"><span>🧾</span>Levies</button><button type="button" onclick="memLoan()"><span>🤲</span>Loan</button><button type="button" onclick="memLoan()"><span>🔍</span>Loan Status</button><button type="button" onclick="memGuarantor()"><span>👥</span>Guarantor</button><button type="button" onclick="memTier()"><span>🔄</span>Tier Change</button><button type="button" onclick="memReset()"><span>🔑</span>Password</button></div></div>' +
    '<button class="btnGold full" type="button" onclick="myWallet()">👛 MY WALLET - SEE MY CONTRIBUTION</button>' +
    '<button class="btnLight full" type="button" onclick="logout()" style="background:#FEE2E2;color:#DC2626;font-weight:900">🚪 LOGOUT</button>';
  setTimeout(function() {
    if (isNotConnected()) { drawWealthGraph("wealthGraph2", [5000, 5000, 10000, 15000]); return; }
    api("getPayments", "no=" + encodeURIComponent(currentUser.no)).then(function(j) {
      var list = j.data || []; var amts = [];
      for (var i = 0; i < list.length; i++) { amts.push(Number(list[i][4] || 0)); }
      drawWealthGraph("wealthGraph2", amts.length ? amts : [0]);
    });
  }, 100);
  updateMyBalance();
}

function payContribution() {
  showDynamic('<div class="card"><h3>💰 PAY MONTHLY CONTRIBUTION - Mobile Money</h3><p><b>PAY TO:</b><br>Account Name: PRESTIGIOUS FAMILY ASSOCIATION<br>Account Number: <b>PUT YOUR ACCOUNT NUMBER HERE</b><br>Bank: <b>PUT YOUR BANK HERE</b></p><p style="font-size:12px;color:#DC2626">Pay via Bank Transfer / Mobile Money / USSD, then upload receipt.</p><label>CONTRIBUTION TIER</label><select id="payTier" onchange="updatePayAmount()"><option>Standard</option><option>Gold</option><option>Platinum</option></select><label>MONTH</label><input id="payMonth" placeholder="e.g January 2026"><label>AMOUNT</label><input id="payAmount" type="number" value="5000"><label>PAYMENT METHOD</label><select id="payMethod"><option>Bank Transfer</option><option>Mobile Money / USSD</option><option>Cash to Treasurer</option></select><label>UPLOAD RECEIPT</label><input id="payFile" type="file" accept="image/*"><input id="payProof" placeholder="OR paste receipt image URL"><button class="btnGold full" type="button" onclick="submitPay()">✅ SUBMIT PAYMENT</button></div>');
}
function updatePayAmount() { document.getElementById("payAmount").value = TIER_AMOUNTS[document.getElementById("payTier").value] || 5000; }
function submitPay() {
  var tier = document.getElementById("payTier").value;
  var month = document.getElementById("payMonth").value.trim();
  var amt = document.getElementById("payAmount").value;
  var method = document.getElementById("payMethod").value;
  var proof = document.getElementById("payProof").value.trim();
  if (!month || !amt) { alert("Fill Month and Amount"); return; }
  if (isNotConnected()) { showToast("SUCCESSFUL! Payment Submitted (Demo)"); showDynamic('<div class="card"><h2>✅ SUCCESSFUL!</h2><p>Your ₦' + Number(amt).toLocaleString() + ' for ' + esc(month) + ' (' + tier + ') submitted.</p><p>Financial Secretary will confirm.</p></div>'); return; }
  var file = document.getElementById("payFile").files[0];
  if (file) { uploadFile(file, function(url) { finishPay(tier, month, amt, method, url || proof); }); } else { finishPay(tier, month, amt, method, proof); }
}
function finishPay(tier, month, amt, method, proof) {
  apiPost("payContribution", { no: currentUser.no, name: currentUser.name, tier: tier, month: month, amount: amt, method: method, proof: proof }).then(function() {
    showToast("SUCCESSFUL! Payment Submitted");
    showDynamic('<div class="card"><h2>✅ SUCCESSFUL!</h2><p>Your ₦' + Number(amt).toLocaleString() + ' for ' + esc(month) + ' (' + tier + ') submitted.</p><p>Financial Secretary will confirm.</p></div>');
  });
}
function myWallet() {
  if (isNotConnected()) { showDynamic('<div class="walletBox"><h3>👛 MY WALLET - ' + esc(currentUser.no) + '</h3><h1>₦5,000 Total Paid</h1><p>Pending: ₦0 • Demo</p></div><div class="card"><h3>History</h3><p>January 2026 - ₦5,000 - PAID</p></div>'); return; }
  api("getPayments", "no=" + encodeURIComponent(currentUser.no)).then(function(j) {
    var list = j.data || []; var paid = 0, pend = 0;
    for (var i = 0; i < list.length; i++) { if (list[i][5] === "PAID") { paid += Number(list[i][4] || 0); } else { pend += Number(list[i][4] || 0); } }
    var h = '<div class="walletBox"><h3>👛 MY WALLET - ' + esc(currentUser.no) + '</h3><h1>₦' + paid.toLocaleString() + ' Total Paid</h1><p>Pending: ₦' + pend.toLocaleString() + ' • Records: ' + list.length + '</p></div>';
    h += '<div class="card"><h3>Payment History - ONLY YOURS</h3><table><tr><th>MONTH</th><th>TIER</th><th>AMOUNT</th><th>STATUS</th><th>RECEIPT</th></tr>';
    for (var k = 0; k < list.length; k++) { h += '<tr><td>' + esc(list[k][2]) + '</td><td>' + esc(list[k][3]) + '</td><td>₦' + Number(list[k][4] || 0).toLocaleString() + '</td><td>' + esc(list[k][5]) + '</td><td>' + (list[k][6] ? '<a href="' + fixImg(list[k][6]) + '" target="_blank">View</a>' : '-') + '</td></tr>'; }
    h += '</table>' + (!list.length ? '<p>No payments yet.</p>' : '') + '</div>'; showDynamic(h);
  });
}
function memMonthly() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>💳 MONTHLY CONTRIBUTION</h3><p>Demo - January 2026 - ₦5,000 - PAID</p><button class="btnGold full" type="button" onclick="downloadStatement()">📥 DOWNLOAD STATEMENT OF ACCOUNT</button></div>'); return; }
  api("getMonthly", "no=" + encodeURIComponent(currentUser.no)).then(function(j) {
    var list = j.data || []; var h = '<div class="card"><h3>📄 STATEMENT OF ACCOUNT - From Financial Secretary - ONLY YOURS</h3><table><tr><th>MONTH</th><th>AMOUNT</th><th>STATUS</th></tr>';
    for (var i = 0; i < list.length; i++) { h += '<tr><td>' + esc(list[i][1]) + '</td><td>₦' + Number(list[i][2] || 0).toLocaleString() + '</td><td>' + esc(list[i][3]) + '</td></tr>'; }
    h += '</table>' + (!list.length ? '<p>No monthly update yet</p>' : '') + '<button class="btnGold full" type="button" onclick="downloadStatement()">📥 DOWNLOAD STATEMENT OF ACCOUNT</button></div>'; showDynamic(h);
  });
}
function downloadStatement() {
  if (!currentUser) { go("memberLogin"); showToast("Login first to see YOUR Statement"); return; }
  var w = window.open("", "_blank");
  var html = '<html><head><title>Statement - ' + esc(currentUser.no) + '</title></head><body><h2>PRESTIGIOUS FAMILY ASSOCIATION</h2><h3>STATEMENT OF ACCOUNT</h3><p>Name: ' + esc(currentUser.name) + '<br>Membership No: ' + esc(currentUser.no) + '<br>Date: ' + new Date().toLocaleDateString() + '</p><p>Total Balance: ' + document.getElementById("totalBalance").innerText + '</p><p>Thank you for your contribution.</p><button onclick="window.print()">Print / Save as PDF</button></body></html>';
  w.document.write(html); w.document.close(); showToast("SUCCESSFUL! Statement Ready");
}
function memLevies() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>🧾 OTHER LEVIES</h3><p>Demo - ₦2,000 - UNPAID</p></div>'); return; }
  api("getLevies", "no=" + encodeURIComponent(currentUser.no)).then(function(j) {
    var list = j.data || []; var h = '<div class="card"><h3>🧾 OTHER LEVIES - ONLY YOURS</h3><table><tr><th>REASON</th><th>AMOUNT</th><th>STATUS</th></tr>';
    for (var i = 0; i < list.length; i++) { h += '<tr><td>' + esc(list[i][1]) + '</td><td>₦' + Number(list[i][2] || 0).toLocaleString() + '</td><td>' + esc(list[i][3]) + '</td></tr>'; }
    h += '</table>' + (!list.length ? '<p>No levies yet</p>' : '') + '</div>'; showDynamic(h);
  });
}
function memLoan() { showDynamic('<div class="card"><h3>💰 APPLY FOR LOAN</h3><button class="btnGold full" type="button" onclick="loanApply()">📝 APPLY NOW</button><button class="btnDark full" type="button" onclick="loanStatus()">🔍 CHECK LOAN STATUS</button></div>'); }
function loanApply() {
  showDynamic('<div class="card"><h3>📝 APPLY NOW - LOAN FORM</h3><input id="loanNo" placeholder="MEMBERSHIP NUMBER (PFA0000) *" value="' + esc(currentUser.no) + '"><select id="loanType"><option>Business Support</option><option>Emergency Loan</option></select><input id="loanAmount" type="number" placeholder="AMOUNT REQUESTED *"><textarea id="loanReason" placeholder="Reason for loan *"></textarea><h3>👥 GUARANTOR DETAILS</h3><input id="gName" placeholder="GUARANTOR NAME *"><input id="gPhone" placeholder="GUARANTOR PHONE NUMBER *"><input id="gNo" placeholder="GUARANTOR PFA NUMBER e.g PFA0002 *"><input id="gEmail" placeholder="GUARANTOR EMAIL *"><button class="btnGold full" type="button" onclick="submitLoan()">✅ SUBMIT LOAN APPLICATION</button></div>');
}
function submitLoan() {
  var no = document.getElementById("loanNo").value.trim().toUpperCase();
  var type = document.getElementById("loanType").value;
  var amt = document.getElementById("loanAmount").value;
  var reason = document.getElementById("loanReason").value.trim();
  var gName = document.getElementById("gName").value.trim();
  var gPhone = document.getElementById("gPhone").value.trim();
  var gNo = document.getElementById("gNo").value.trim().toUpperCase();
  var gEmail = document.getElementById("gEmail").value.trim();
  if (!no || !amt || !reason || !gName || !gPhone || !gNo || !gEmail) { alert("Fill all fields including Guarantor"); return; }
  if (isNotConnected()) { showToast("SUCCESSFUL! Loan Submitted (Demo)"); showDynamic('<div class="card"><h2>✅ SUCCESSFUL!</h2><p>Loan submitted. Guarantor ' + esc(gName) + ' will get notification to Accept / Decline.</p><p>It will go to Loan Committee 2.</p></div>'); return; }
  apiPost("applyLoan", { no: no, type: type, amount: amt, reason: reason, name: currentUser.name, gName: gName, gPhone: gPhone, gNo: gNo, gEmail: gEmail }).then(function() {
    showToast("SUCCESSFUL!"); showDynamic('<div class="card"><h2>✅ SUCCESSFUL!</h2><p>Loan submitted. Guarantor ' + esc(gName) + ' will get notification.</p><p>Committee 2 → Committee 1 → Chairman.</p></div>');
  });
}
function loanStatus() { showDynamic('<div class="card"><h3>🔍 CHECK LOAN STATUS</h3><input id="loanCheckNo" placeholder="MEMBERSHIP NUMBER (PFA0000)" value="' + esc(currentUser.no) + '"><button class="btnGold full" type="button" onclick="doLoanStatus()">➡️ ENTER</button><div id="loanStatusBox"></div></div>'); }
function doLoanStatus() {
  var no = document.getElementById("loanCheckNo").value.trim().toUpperCase(); if (!no) { alert("Enter membership number"); return; }
  if (isNotConnected()) { document.getElementById("loanStatusBox").innerHTML = '<p>Demo - No loan yet.</p>'; return; }
  api("getLoanStatus", "no=" + encodeURIComponent(no)).then(function(j) {
    var list = j.data || []; if (!list.length) { document.getElementById("loanStatusBox").innerHTML = '<p>No loan found for ' + esc(no) + '</p>'; return; }
    var h = '<table><tr><th>TYPE</th><th>AMOUNT</th><th>GUARANTOR</th><th>GUARANTOR STATUS</th><th>STATUS</th></tr>';
    for (var i = 0; i < list.length; i++) { h += '<tr><td>' + esc(list[i][2]) + '</td><td>₦' + Number(list[i][3] || 0).toLocaleString() + '</td><td>' + esc(list[i][6]) + ' (' + esc(list[i][8]) + ')</td><td>' + esc(list[i][10] || "PENDING") + '</td><td>' + esc(list[i][5]) + '</td></tr>'; }
    h += '</table>'; document.getElementById("loanStatusBox").innerHTML = h;
  });
}
function memTier() { showDynamic('<div class="card"><h3>🔄 TIER CHANGE</h3><p>A member may upgrade his/her tier at any time, but cannot downgrade until after 6 months.</p><select id="newTier"><option>Standard</option><option>Gold</option><option>Platinum</option></select><button class="btnGold full" type="button" onclick="doTierChange()">✅ REQUEST TIER CHANGE</button></div>'); }
function doTierChange() { var t = document.getElementById("newTier").value; if (isNotConnected()) { showToast("SUCCESSFUL! Tier Change Requested (Demo)"); return; } apiPost("tierChange", { no: currentUser.no, tier: t }).then(function() { showToast("SUCCESSFUL! Tier Change Requested"); showDynamic('<div class="card"><h2>✅ SUCCESSFUL!</h2><p>Tier change to ' + esc(t) + ' requested.</p></div>'); }); }
function memReset() { showDynamic('<div class="card"><h3>🔑 RESET PASSWORD</h3><input id="rpOld" type="password" placeholder="OLD PASSWORD"><input id="rpNew" type="password" placeholder="NEW PASSWORD"><button class="btnGold full" type="button" onclick="doMemReset()">💾 SAVE</button></div>'); }
function doMemReset() { var o = document.getElementById("rpOld").value; var n = document.getElementById("rpNew").value; if (!o || !n) { alert("Fill both"); return; } if (isNotConnected()) { showToast("SUCCESSFUL! Password Changed (Demo)"); return; } apiPost("memberResetPass", { no: currentUser.no, old: o, new: n }).then(function(j) { if (j.status === "ok") { showToast("SUCCESSFUL! Password Changed"); alert("SUCCESSFUL! Password Changed"); } else { alert("Wrong Old Password"); } }); }
function memGuarantor() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>👥 GUARANTOR</h3><p>Demo: <b>John (PFA0005)</b> requested you to guarantee his ₦50,000 Business Support loan.</p><button class="btnGreen" type="button" onclick="alert(\'SUCCESSFUL! You Accepted\')">✅ ACCEPT</button> <button class="btnLight" type="button" onclick="alert(\'You Declined\')">❌ DECLINE</button></div>'); return; }
  api("getGuarantorRequests", "no=" + encodeURIComponent(currentUser.no)).then(function(j) {
    var list = j.data || []; var h = '<div class="card"><h3>👥 GUARANTOR - Who Requested You</h3>';
    for (var i = 0; i < list.length; i++) { h += '<div class="card"><p><b>' + esc(list[i][1]) + ' (' + esc(list[i][0]) + ')</b> requested you to guarantee his <b>₦' + Number(list[i][3] || 0).toLocaleString() + ' ' + esc(list[i][2]) + '</b> loan.</p><p>Guarantor Status: <b>' + esc(list[i][10] || "PENDING") + '</b></p><button class="btnGreen" type="button" onclick="guarantorAction(\'' + list[i][0] + '\',\'ACCEPTED\')">✅ ACCEPT</button> <button class="btnLight" type="button" onclick="guarantorAction(\'' + list[i][0] + '\',\'DECLINED\')">❌ DECLINE</button></div>'; }
    if (!list.length) { h += '<p>No one requested you as guarantor yet.</p>'; } h += '</div>'; showDynamic(h);
  });
}
function guarantorAction(memberNo, status) { apiPost("guarantorAction", { memberNo: memberNo, status: status, gNo: currentUser.no }).then(function() { showToast("SUCCESSFUL! You " + status); alert("SUCCESSFUL! You " + status + " the guarantor request."); memGuarantor(); }); }

function electionLogin() {
  var name = document.getElementById("eleName").value.trim();
  var no = document.getElementById("eleNo").value.trim().toUpperCase();
  var pass = document.getElementById("elePass").value.trim();
  if (!name || !no || !pass) { alert("Fill all fields"); return; }
  if (pass === "admin123") { currentUser = { name: name, no: no }; showLogoutBtn(); showElectionDash(); return; }
  if (isNotConnected()) { alert("Wrong password"); return; }
  apiPost("memberLogin", { name: name, no: no, pass: pass }).then(function(j) {
    if (!j || !j.valid) { alert("Wrong Name, Number or Password"); return; }
    currentUser = { name: name, no: no }; showLogoutBtn(); showElectionDash();
  });
}
function showElectionDash() { showToast("SUCCESSFUL! Welcome " + currentUser.name); document.getElementById("electionDash").innerHTML = '<div class="card"><h3>👋 Welcome, ' + esc(currentUser.name) + '</h3><div class="grid3"><button class="btnGold" type="button" onclick="viewContestants()">👀 VIEW CONTESTANTS</button><button class="btnDark" type="button" onclick="castVote()">🗳️ CAST VOTE</button><button class="btnGold" type="button" onclick="viewResult()">📊 VIEW RESULT</button></div></div><button class="btnLight full" type="button" onclick="logout()" style="background:#FEE2E2;color:#DC2626;font-weight:900">🚪 LOGOUT</button>'; }
function viewContestants() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>👀 VIEW CONTESTANTS</h3><p>Demo - Admin will upload contestants.</p></div>'); return; }
  api("getContestants").then(function(j) {
    var list = j.data || []; var h = '<div class="card"><h3>👀 VIEW CONTESTANTS</h3><div class="grid3">';
    for (var i = 0; i < list.length; i++) { h += '<div class="card"><img src="' + fixImg(list[i][3]) + '" style="width:100%;height:200px;object-fit:cover;border-radius:12px"><h3>' + esc(list[i][1]) + '</h3><p>Office: <b>' + esc(list[i][2]) + '</b></p></div>'; }
    h += '</div>' + (!list.length ? '<p>No contestants yet</p>' : '') + '</div>'; showDynamic(h);
  });
}
function castVote() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>🗳️ CAST VOTE</h3><p>Demo - Connect Sheet.</p></div>'); return; }
  api("getContestants").then(function(j) {
    var list = j.data || []; var h = '<div class="card"><h3>🗳️ CAST VOTE - Vote once per office</h3><div class="grid3">';
    for (var i = 0; i < list.length; i++) { h += '<div class="card"><img src="' + fixImg(list[i][3]) + '" style="width:100%;height:200px;object-fit:cover;border-radius:12px"><h3>' + esc(list[i][1]) + '</h3><p>Office: <b>' + esc(list[i][2]) + '</b></p><button class="btnGold full" type="button" onclick="doVote(\'' + list[i][0] + '\',\'' + esc(list[i][2]) + '\')">✅ VOTE</button></div>'; }
    h += '</div>' + (!list.length ? '<p>No contestants yet</p>' : '') + '</div>'; showDynamic(h);
  });
}
function doVote(id, office) { if (isNotConnected()) { showToast("SUCCESSFUL! Vote Counted (Demo)"); return; } apiPost("castVote", { no: currentUser.no, contestantId: id, office: office }).then(function(j) { if (j.status === "already") { alert("You already voted for " + office); return; } showToast("SUCCESSFUL! Vote Counted"); alert("SUCCESSFUL! Your vote for " + office + " has been counted."); }); }
function viewResult() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>📊 VIEW RESULT</h3><p>Demo - Connect Sheet.</p></div>'); return; }
  api("getContestants").then(function(j) {
    var list = j.data || []; var h = '<div class="card"><h3>📊 VIEW RESULT - Vote numbers cannot be edited</h3><table><tr><th>NAME</th><th>OFFICE</th><th>VOTES</th></tr>';
    for (var i = 0; i < list.length; i++) { h += '<tr><td>' + esc(list[i][1]) + '</td><td>' + esc(list[i][2]) + '</td><td><b>' + Number(list[i][4] || 0) + '</b></td></tr>'; }
    h += '</table>' + (!list.length ? '<p>No contestants yet</p>' : '') + '</div>'; showDynamic(h);
  });
}
function openExec(role) { currentExecRole = role; document.getElementById("execLoginBox").innerHTML = '<div class="card"><h3>' + esc(role) + ' - LOGIN</h3><input id="exName" placeholder="NAME *"><input id="exNo" placeholder="MEMBERSHIP NUMBER (PFA0000) *"><input id="exPass" type="password" placeholder="OFFICE PASSWORD - Default admin123"><button class="btnGold full" type="button" onclick="execLogin()">➡️ ENTER</button></div>'; document.getElementById("execDash").innerHTML = ""; }
function execLogin() {
  var name = document.getElementById("exName").value.trim();
  var no = document.getElementById("exNo").value.trim().toUpperCase();
  var pass = document.getElementById("exPass").value.trim();
  if (!name || !no || !pass) { alert("Fill all fields"); return; }
  if (pass === "admin123") { currentUser = { name: name, no: no }; showLogoutBtn(); showExecDash(); return; }
  if (isNotConnected()) { alert("Wrong password"); return; }
  apiPost("execLogin", { name: name, no: no, pass: pass, role: currentExecRole }).then(function(j) {
    if (!j || !j.valid) { alert("Wrong Name, Number or Office Password"); return; }
    currentUser = { name: name, no: no }; showLogoutBtn(); showExecDash();
  });
}
function showExecDash() {
  showToast("SUCCESSFUL! Welcome " + currentUser.name); var role = currentExecRole;
  var h = '<div class="card"><h3>👋 Welcome ' + esc(currentUser.name) + ' - ' + esc(role) + '</h3><div class="grid3">';
  if (role === "CHAIRMAN") { h += '<button class="btnGold" type="button" onclick="chairNewMember()">📝 NEW MEMBER APPLICATION</button><button class="btnDark" type="button" onclick="chairLoanApproval()">✅ FINAL LOAN APPROVAL</button><button class="btnGold" type="button" onclick="viewFinStatement()">📊 FINANCIAL STATEMENT OF ACCOUNT</button>'; }
  else if (role === "VICE CHAIRMAN") { h += '<button class="btnGold" type="button" onclick="viewFinStatement()">📊 FINANCIAL STATEMENT OF ACCOUNT</button><button class="btnDark" type="button" onclick="viceLoanCommittee1()">✅ LOAN COMMITTEE 1</button>'; }
  else if (role === "TREASURER") { h += '<button class="btnGold" type="button" onclick="viewFinStatement()">📊 FINANCIAL STATEMENT OF ACCOUNT</button><button class="btnDark" type="button" onclick="treasLoanCommittee2()">✅ LOAN COMMITTEE 2</button>'; }
  else if (role === "FINANCIAL SECRETARY") { h += '<button class="btnGold" type="button" onclick="finMemberUpdate()">👤 MEMBER UPDATE</button><button class="btnDark" type="button" onclick="finStatementUpdate()">📊 UPDATE FINANCIAL STATEMENT OF ACCOUNT</button><button class="btnGold" type="button" onclick="finLevies()">🧾 OTHER LEVIES</button><button class="btnDark" type="button" onclick="finConfirmPayments()">✅ CONFIRM PAYMENTS</button>'; }
  else if (role === "AUDITOR") { h += '<button class="btnGold" type="button" onclick="viewFinStatement()">📊 FINANCIAL STATEMENT OF ACCOUNT</button>'; }
  h += '</div></div><button class="btnLight full" type="button" onclick="logout()" style="background:#FEE2E2;color:#DC2626;font-weight:900">🚪 LOGOUT</button>';
  document.getElementById("execDash").innerHTML = h;
}
function chairNewMember() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>📝 NEW MEMBER APPLICATION - Chairman (Demo)</h3><p>Connect Sheet to see real applications.</p></div>'); return; }
  api("getPendingMembers").then(function(j) {
    var list = j.data || []; var h = '<div class="card"><h3>📝 NEW MEMBER APPLICATION</h3><table><tr><th>NAME</th><th>TIER</th><th>PHONE</th><th>ACTION</th></tr>';
    for (var i = 0; i < list.length; i++) { h += '<tr><td>' + esc(list[i][1]) + '</td><td>' + esc(list[i][5]) + '</td><td>' + esc(list[i][6]) + '</td><td><button class="btnGreen" type="button" onclick="approveMember(\'' + list[i][0] + '\')">✅ Approve</button> <button class="btnLight" type="button" onclick="declineMember(\'' + list[i][0] + '\')">❌ Decline</button></td></tr>'; }
    h += '</table>' + (!list.length ? '<p>No pending applications</p>' : '') + '</div>'; showDynamic(h);
  });
}
function approveMember(id) { apiPost("approveMember", { id: id }).then(function() { showToast("SUCCESSFUL! Approved - Sent to Documentation"); alert("SUCCESSFUL! Approved - Now in Documentation"); chairNewMember(); }); }
function declineMember(id) { if (!confirm("Decline this application?")) { return; } apiPost("declineMember", { id: id }).then(function() { showToast("SUCCESSFUL! Declined"); chairNewMember(); }); }
function chairLoanApproval() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>✅ FINAL LOAN APPROVAL - Chairman (Demo)</h3></div>'); return; }
  api("getLoansByStatus", "status=COMMITTEE1_APPROVED").then(function(j) {
    var list = j.data || []; var h = '<div class="card"><h3>✅ FINAL LOAN APPROVAL</h3><table><tr><th>MEMBER</th><th>TYPE</th><th>AMOUNT</th><th>GUARANTOR</th><th>ACTION</th></tr>';
    for (var i = 0; i < list.length; i++) { h += '<tr><td>' + esc(list[i][1]) + ' (' + esc(list[i][0]) + ')</td><td>' + esc(list[i][2]) + '</td><td>₦' + Number(list[i][3] || 0).toLocaleString() + '</td><td>' + esc(list[i][6]) + ' - ' + esc(list[i][10] || "PENDING") + '</td><td><button class="btnGreen" type="button" onclick="approveLoan(\'' + list[i][0] + '\',\'CHAIRMAN_APPROVED\')">✅ Approve</button> <button class="btnLight" type="button" onclick="declineLoan(\'' + list[i][0] + '\')">❌ Decline</button></td></tr>'; }
    h += '</table>' + (!list.length ? '<p>No loans awaiting final approval</p>' : '') + '</div>'; showDynamic(h);
  });
}
function viceLoanCommittee1() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>✅ LOAN COMMITTEE 1 - Vice Chairman (Demo)</h3></div>'); return; }
  api("getLoansByStatus", "status=COMMITTEE2_APPROVED").then(function(j) {
    var list = j.data || []; var h = '<div class="card"><h3>✅ LOAN COMMITTEE 1</h3><table><tr><th>MEMBER</th><th>TYPE</th><th>AMOUNT</th><th>ACTION</th></tr>';
    for (var i = 0; i < list.length; i++) { h += '<tr><td>' + esc(list[i][1]) + ' (' + esc(list[i][0]) + ')</td><td>' + esc(list[i][2]) + '</td><td>₦' + Number(list[i][3] || 0).toLocaleString() + '</td><td><button class="btnGreen" type="button" onclick="approveLoan(\'' + list[i][0] + '\',\'COMMITTEE1_APPROVED\')">✅ Approve</button> <button class="btnLight" type="button" onclick="declineLoan(\'' + list[i][0] + '\')">❌ Decline</button></td></tr>'; }
    h += '</table>' + (!list.length ? '<p>No loans from Committee 2 yet</p>' : '') + '</div>'; showDynamic(h);
  });
}
function treasLoanCommittee2() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>✅ LOAN COMMITTEE 2 - Treasurer (Demo)</h3></div>'); return; }
  api("getLoansByStatus", "status=PENDING").then(function(j) {
    var list = j.data || []; var h = '<div class="card"><h3>✅ LOAN COMMITTEE 2</h3><table><tr><th>MEMBER</th><th>TYPE</th><th>AMOUNT</th><th>ACTION</th></tr>';
    for (var i = 0; i < list.length; i++) { h += '<tr><td>' + esc(list[i][1]) + ' (' + esc(list[i][0]) + ')</td><td>' + esc(list[i][2]) + '</td><td>₦' + Number(list[i][3] || 0).toLocaleString() + '</td><td><button class="btnGreen" type="button" onclick="approveLoan(\'' + list[i][0] + '\',\'COMMITTEE2_APPROVED\')">✅ Approve</button> <button class="btnLight" type="button" onclick="declineLoan(\'' + list[i][0] + '\')">❌ Decline</button></td></tr>'; }
    h += '</table>' + (!list.length ? '<p>No pending loans</p>' : '') + '</div>'; showDynamic(h);
  });
}
function approveLoan(no, nextStatus) { apiPost("approveLoan", { no: no, nextStatus: nextStatus }).then(function() { showToast("SUCCESSFUL! Loan Approved"); alert("SUCCESSFUL! Loan Approved"); if (currentExecRole === "CHAIRMAN") { chairLoanApproval(); } else if (currentExecRole === "VICE CHAIRMAN") { viceLoanCommittee1(); } else { treasLoanCommittee2(); } }); }
function declineLoan(no) { if (!confirm("Decline this loan?")) { return; } apiPost("declineLoan", { no: no }).then(function() { showToast("SUCCESSFUL! Loan Declined"); if (currentExecRole === "CHAIRMAN") { chairLoanApproval(); } else if (currentExecRole === "VICE CHAIRMAN") { viceLoanCommittee1(); } else { treasLoanCommittee2(); } }); }
function viewFinStatement() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>📊 FINANCIAL STATEMENT OF ACCOUNT</h3><p>Demo</p><p>Balance Brought Forward: ₦100,000<br>Total Paid In: ₦50,000<br>Expenses: ₦20,000<br>Loan Disbursement: ₦10,000<br>Total In Bank: ₦120,000</p></div>'); return; }
  api("getFinStatement").then(function(j) {
    var d = j.data || {};
    showDynamic('<div class="card"><h3>📊 FINANCIAL STATEMENT OF ACCOUNT</h3><p>Balance Brought Forward: <b>₦' + Number(d.bbf || 0).toLocaleString() + '</b></p><p>Total Amount Paid In: <b>₦' + Number(d.paidIn || 0).toLocaleString() + '</b></p><p>Expenses: <b>₦' + Number(d.expenses || 0).toLocaleString() + '</b></p><p>Loan Disbursement: <b>₦' + Number(d.loanDisb || 0).toLocaleString() + '</b></p><p>Total Amount In Bank: <b>₦' + Number(d.totalBank || 0).toLocaleString() + '</b></p></div>');
  });
}
function finMemberUpdate() { showDynamic('<div class="card"><h3>👤 MEMBER UPDATE - Monthly Contribution</h3><input id="fmNo" placeholder="MEMBER NUMBER (PFA0000) *"><input id="fmMonth" placeholder="MONTH e.g January 2026 *"><input id="fmAmount" type="number" placeholder="AMOUNT *"><select id="fmStatus"><option>PAID</option><option>UNPAID</option></select><button class="btnGold full" type="button" onclick="doFinMemberUpdate()">💾 SAVE</button></div>'); }
function doFinMemberUpdate() { var no = document.getElementById("fmNo").value.trim().toUpperCase(); var m = document.getElementById("fmMonth").value.trim(); var a = document.getElementById("fmAmount").value; var s = document.getElementById("fmStatus").value; if (!no || !m || !a) { alert("Fill all"); return; } if (isNotConnected()) { showToast("SUCCESSFUL! Member Updated (Demo)"); return; } apiPost("updateMonthly", { no: no, month: m, amount: a, status: s }).then(function() { showToast("SUCCESSFUL! Member Updated - Bell will notify member"); alert("SUCCESSFUL! Member Updated"); }); }
function finStatementUpdate() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>📊 UPDATE FINANCIAL STATEMENT OF ACCOUNT</h3><input id="fsBbf" type="number" placeholder="BALANCE BROUGHT FORWARD"><input id="fsPaid" type="number" placeholder="TOTAL AMOUNT PAID IN"><input id="fsExp" type="number" placeholder="EXPENSES"><input id="fsLoan" type="number" placeholder="LOAN DISBURSMENT"><input id="fsBank" type="number" placeholder="TOTAL AMOUNT IN BANK"><button class="btnGold full" type="button" onclick="doFinStatementUpdate()">💾 SAVE</button></div>'); return; }
  api("getFinStatement").then(function(j) {
    var d = j.data || {};
    showDynamic('<div class="card"><h3>📊 UPDATE FINANCIAL STATEMENT OF ACCOUNT</h3><input id="fsBbf" type="number" placeholder="BALANCE BROUGHT FORWARD" value="' + (d.bbf || 0) + '"><input id="fsPaid" type="number" placeholder="TOTAL AMOUNT PAID IN" value="' + (d.paidIn || 0) + '"><input id="fsExp" type="number" placeholder="EXPENSES" value="' + (d.expenses || 0) + '"><input id="fsLoan" type="number" placeholder="LOAN DISBURSMENT" value="' + (d.loanDisb || 0) + '"><input id="fsBank" type="number" placeholder="TOTAL AMOUNT IN BANK" value="' + (d.totalBank || 0) + '"><button class="btnGold full" type="button" onclick="doFinStatementUpdate()">💾 SAVE</button></div>');
  });
}
function doFinStatementUpdate() { var bbf = document.getElementById("fsBbf").value; var paid = document.getElementById("fsPaid").value; var exp = document.getElementById("fsExp").value; var loan = document.getElementById("fsLoan").value; var bank = document.getElementById("fsBank").value; if (isNotConnected()) { showToast("SUCCESSFUL! Statement Updated (Demo)"); return; } apiPost("updateFinStatement", { bbf: bbf, paidIn: paid, expenses: exp, loanDisb: loan, totalBank: bank }).then(function() { showToast("SUCCESSFUL! Statement Updated"); alert("SUCCESSFUL! Statement Updated"); }); }
function finLevies() { showDynamic('<div class="card"><h3>🧾 OTHER LEVIES - Financial Secretary</h3><input id="flNo" placeholder="MEMBER NUMBER (PFA0000) *"><input id="flReason" placeholder="REASON *"><input id="flAmount" type="number" placeholder="AMOUNT *"><button class="btnGold full" type="button" onclick="doFinLevies()">💾 SAVE</button><button class="btnGreen full" type="button" onclick="doFinLeviesPaid()">✅ PAID</button></div>'); }
function doFinLevies() { var no = document.getElementById("flNo").value.trim().toUpperCase(); var r = document.getElementById("flReason").value.trim(); var a = document.getElementById("flAmount").value; if (!no || !r || !a) { alert("Fill all"); return; } if (isNotConnected()) { showToast("SUCCESSFUL! Levy Saved (Demo)"); return; } apiPost("addLevy", { no: no, reason: r, amount: a, status: "UNPAID" }).then(function() { showToast("SUCCESSFUL! Levy Saved - Bell will notify member"); alert("SUCCESSFUL! Levy Saved"); }); }
function doFinLeviesPaid() { var no = document.getElementById("flNo").value.trim().toUpperCase(); var r = document.getElementById("flReason").value.trim(); var a = document.getElementById("flAmount").value; if (!no || !r || !a) { alert("Fill all"); return; } if (isNotConnected()) { showToast("SUCCESSFUL! Levy Marked PAID (Demo)"); return; } apiPost("addLevy", { no: no, reason: r, amount: a, status: "PAID" }).then(function() { showToast("SUCCESSFUL! Levy Marked PAID"); alert("SUCCESSFUL! Levy Marked PAID"); }); }
function finConfirmPayments() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>✅ CONFIRM PAYMENTS - Financial Secretary (Demo)</h3><p>Connect Sheet to see pending payments.</p></div>'); return; }
  api("getAllPayments").then(function(j) {
    var list = j.data || []; var h = '<div class="card"><h3>✅ CONFIRM PAYMENTS - All Members</h3><table><tr><th>MEMBER</th><th>MONTH</th><th>AMOUNT</th><th>METHOD</th><th>RECEIPT</th><th>STATUS</th><th>ACTION</th></tr>';
    for (var i = 0; i < list.length; i++) { h += '<tr><td>' + esc(list[i][1]) + ' (' + esc(list[i][0]) + ')</td><td>' + esc(list[i][2]) + '</td><td>₦' + Number(list[i][4] || 0).toLocaleString() + '</td><td>' + esc(list[i][7]) + '</td><td>' + (list[i][6] ? '<a href="' + fixImg(list[i][6]) + '" target="_blank">View</a>' : '-') + '</td><td>' + esc(list[i][5]) + '</td><td>' + (list[i][5] === "PENDING" ? '<button class="btnGreen" type="button" onclick="confirmPayment(\'' + list[i][8] + '\')">✅ CONFIRM PAID</button>' : '✓') + '</td></tr>'; }
    h += '</table>' + (!list.length ? '<p>No payments yet</p>' : '') + '</div>'; showDynamic(h);
  });
}
function confirmPayment(id) { apiPost("confirmPayment", { id: id }).then(function() { showToast("SUCCESSFUL! Payment Confirmed PAID"); alert("SUCCESSFUL! Payment Confirmed - Member will see PAID + Bell"); finConfirmPayments(); }); }

function adminLogin() {
  var name = document.getElementById("admName").value.trim();
  var no = document.getElementById("admNo").value.trim().toUpperCase();
  var pass = document.getElementById("admPass").value.trim();
  if (!name || !no || !pass) { alert("Fill all fields"); return; }
  if (pass === "admin123") { currentUser = { name: name, no: no }; showLogoutBtn(); showAdminDash(); return; }
  if (isNotConnected()) { alert("Wrong password"); return; }
  apiPost("adminLogin", { name: name, no: no, pass: pass }).then(function(j) {
    if (!j || !j.valid) { alert("Wrong Name, Number or Password"); return; }
    currentUser = { name: name, no: no }; showLogoutBtn(); showAdminDash();
  });
}
function showAdminDash() {
  showToast("SUCCESSFUL! Welcome " + currentUser.name);
  document.getElementById("adminDash").innerHTML = '<div class="card"><h3>👋 Welcome Admin, ' + esc(currentUser.name) + '</h3><div class="grid3"><button class="btnGold" type="button" onclick="adminIssueLogins()">🔑 ISSUE LOGINS</button><button class="btnDark" type="button" onclick="adminDocumentation()">📁 DOCUMENTATION</button><button class="btnGold" type="button" onclick="adminElection()">🗳️ ELECTION</button><button class="btnLight" type="button" onclick="adminReset()">🔑 RESET PASSWORD</button><button class="btnGold" type="button" onclick="adminConstitution()">📜 UPLOAD CONSTITUTION AS WORD</button></div></div><button class="btnLight full" type="button" onclick="logout()" style="background:#FEE2E2;color:#DC2626;font-weight:900">🚪 LOGOUT</button>';
}
function adminIssueLogins() { showDynamic('<div class="card"><h3>🔑 ISSUE LOGINS</h3><select id="ilType"><option>MEMBERSHIP LOGIN</option><option>CHAIRMAN</option><option>VICE CHAIRMAN</option><option>TREASURER</option><option>FINANCIAL SECRETARY</option><option>AUDITOR</option></select><input id="ilNo" placeholder="MEMBERSHIP NUMBER (PFA0000) *"><input id="ilPass" placeholder="NEW PASSWORD *"><button class="btnGold full" type="button" onclick="doIssueLogin()">✅ ISSUE PASSWORD</button></div>'); }
function doIssueLogin() { var t = document.getElementById("ilType").value; var no = document.getElementById("ilNo").value.trim().toUpperCase(); var p = document.getElementById("ilPass").value.trim(); if (!no || !p) { alert("Fill all"); return; } if (isNotConnected()) { showToast("SUCCESSFUL! Password Issued (Demo)"); return; } apiPost("issueLogin", { type: t, no: no, pass: p }).then(function() { showToast("SUCCESSFUL! Password Issued"); alert("SUCCESSFUL! Password Issued to " + no + " as " + t); }); }
function adminDocumentation() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>📁 DOCUMENTATION - Admin (Demo)</h3><p>Connect Sheet to see approved applications.</p></div>'); return; }
  api("getApprovedMembers").then(function(j) {
    var approved = j.data || [];
    api("getActiveMembers").then(function(k) {
      var active = k.data || []; var h = '<div class="card"><h3>📁 DOCUMENTATION - Approved Applications</h3><p>Enter new membership number and click ACTIVATE</p><table><tr><th>NAME</th><th>TIER</th><th>MEMBERSHIP NO</th><th>ACTION</th></tr>';
      for (var i = 0; i < approved.length; i++) { h += '<tr><td>' + esc(approved[i][1]) + '</td><td>' + esc(approved[i][5]) + '</td><td><input id="actNo_' + approved[i][0] + '" placeholder="PFA0000" style="width:120px"></td><td><button class="btnGreen" type="button" onclick="activateMember(\'' + approved[i][0] + '\')">✅ ACTIVATE</button></td></tr>'; }
      h += '</table>' + (!approved.length ? '<p>No approved applications waiting</p>' : '') + '</div>';
      h += '<div class="card"><h3>👥 ACTIVE MEMBERS</h3><table><tr><th>NAME</th><th>MEMBERSHIP NO</th><th>ACTION</th></tr>';
      for (var j2 = 0; j2 < active.length; j2++) { h += '<tr><td>' + esc(active[j2][1]) + '</td><td>' + esc(active[j2][0]) + '</td><td><button class="btnLight" type="button" onclick="deactivateMember(\'' + active[j2][0] + '\')">❌ DEACTIVATE</button></td></tr>'; }
      h += '</table>' + (!active.length ? '<p>No active members yet</p>' : '') + '</div>'; showDynamic(h);
    });
  });
}
function activateMember(id) { var el = document.getElementById("actNo_" + id); var no = el ? el.value.trim().toUpperCase() : ""; if (!no) { alert("Enter membership number e.g PFA0001"); return; } apiPost("activateMember", { id: id, no: no }).then(function() { showToast("SUCCESSFUL! Member Activated"); alert("SUCCESSFUL! Membership " + no + " is now ACTIVE"); adminDocumentation(); }); }
function deactivateMember(no) { if (!confirm("Deactivate and delete this member with history?")) { return; } apiPost("deactivateMember", { no: no }).then(function() { showToast("SUCCESSFUL! Member Deactivated"); alert("SUCCESSFUL! Member Deleted"); adminDocumentation(); }); }
function adminElection() {
  if (isNotConnected()) { showDynamic('<div class="card"><h3>🗳️ ELECTION - Admin (Demo)</h3><input id="ecName" placeholder="CONTESTANT NAME *"><input id="ecOffice" placeholder="OFFICE e.g Chairman *"><label>Upload Image</label><input id="ecFile" type="file" accept="image/*"><input id="ecImg" placeholder="OR paste Image URL"><button class="btnGold full" type="button" onclick="saveContestant()">💾 SAVE</button></div>'); return; }
  api("getContestants").then(function(j) {
    var list = j.data || []; var h = '<div class="card"><h3>🗳️ ELECTION - Admin Upload Contestant</h3><input id="ecName" placeholder="CONTESTANT NAME *"><input id="ecOffice" placeholder="OFFICE e.g Chairman *"><label>Upload Image png/jpg</label><input id="ecFile" type="file" accept="image/*"><input id="ecImg" placeholder="OR paste Image URL"><button class="btnGold full" type="button" onclick="saveContestant()">💾 SAVE - Show at VIEW CONTESTANTS</button></div>';
    h += '<div class="card"><h3>👥 CONTESTANTS</h3><table><tr><th>NAME</th><th>OFFICE</th><th>VOTES</th><th>ACTION</th></tr>';
    for (var i = 0; i < list.length; i++) { h += '<tr><td>' + esc(list[i][1]) + '</td><td>' + esc(list[i][2]) + '</td><td>' + Number(list[i][4] || 0) + '</td><td><button class="btnLight" type="button" onclick="deleteContestant(\'' + list[i][0] + '\')">🗑️ DELETE</button></td></tr>'; }
    h += '</table>' + (!list.length ? '<p>No contestants yet</p>' : '') + '</div>'; showDynamic(h);
  });
}
function saveContestant() { var name = document.getElementById("ecName").value.trim(); var office = document.getElementById("ecOffice").value.trim(); var imgUrl = document.getElementById("ecImg").value.trim(); if (!name || !office) { alert("Fill Name and Office"); return; } if (isNotConnected()) { showToast("SUCCESSFUL! Contestant Saved (Demo)"); return; } var file = document.getElementById("ecFile").files[0]; if (file) { uploadFile(file, function(url) { finishContestant(name, office, url || imgUrl); }); } else { finishContestant(name, office, imgUrl); } }
function finishContestant(name, office, imgUrl) { if (!imgUrl) { alert("Upload Image or Paste URL"); return; } apiPost("saveContestant", { name: name, office: office, img: imgUrl }).then(function() { showToast("SUCCESSFUL! Contestant Saved"); alert("SUCCESSFUL! Contestant Saved"); adminElection(); }); }
function deleteContestant(id) { if (!confirm("Delete this contestant with result?")) { return; } apiPost("deleteContestant", { id: id }).then(function() { showToast("SUCCESSFUL! Contestant Deleted"); alert("SUCCESSFUL! Contestant Deleted"); adminElection(); }); }
function adminReset() { showDynamic('<div class="card"><h3>🔑 RESET PASSWORD - Administration</h3><input id="arOld" type="password" placeholder="OLD PASSWORD"><input id="arNew" type="password" placeholder="NEW PASSWORD"><button class="btnGold full" type="button" onclick="doAdminReset()">💾 SAVE</button></div>'); }
function doAdminReset() { var o = document.getElementById("arOld").value; var n = document.getElementById("arNew").value; if (!o || !n) { alert("Fill both"); return; } if (isNotConnected()) { showToast("SUCCESSFUL! Password Changed (Demo)"); return; } apiPost("adminResetPass", { old: o, new: n }).then(function(j) { if (j.status === "ok") { showToast("SUCCESSFUL! Password Changed"); alert("SUCCESSFUL! Password Changed"); } else { alert("Wrong Old Password"); } }); }