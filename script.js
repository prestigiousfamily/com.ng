var SCRIPT_URL = "https://script.google.com/macros/s/AKfycbw3xJy2KJ5T_9HnRhAtnZ4Ij09WgiVA7KHo-W5Wz8pXsLFjOr8SRTZRTr_Idkw0Sjj6Yw/exec";
var MEETING_URL = "https://meet.google.com/tqg-vpwg-gxc";
var currentUser = null;
var currentPage = "home";
var TIER_AMOUNTS = {"Standard":10000,"Gold":25000,"Platinum":50000};
function tierAmount(t){ if(!t) return 10000; if(TIER_AMOUNTS[t]) return TIER_AMOUNTS[t]; return 10000; }
function esc(s){ return String(s || ""); }
function showToast(m){ var t=document.getElementById("toast"); t.innerText=m; t.style.display="block"; setTimeout(function(){t.style.display="none";},3000); }
function isNotConnected(){ return SCRIPT_URL.indexOf("PASTE_YOUR") !== -1; }
function api(a,p){
  var url = SCRIPT_URL + "?action=" + a + "&" + (p || "");
  return fetch(url).then(function(r){ return r.json(); }).catch(function(){ return {data: []}; });
}
function apiPost(a,o){
  o = o || {};
  o.action = a;
  return fetch(SCRIPT_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(o)}).then(function(r){ return r.json(); }).catch(function(){ return {status:"error"}; });
}
function render(h){ document.getElementById("main").innerHTML=h; window.scrollTo(0,0); }
function welcomeBar(){ return '<div class="welcomeBar">👋 Welcome, '+esc(currentUser?currentUser.name:"Guest")+' • '+(currentUser?esc(currentUser.pfa)+" • "+esc(currentUser.role)+(currentUser.tier?" • "+esc(currentUser.tier):""):"")+' <button class="btnLight" type="button" onclick="goHome()">🏠 HOME</button> <button class="btnLight" type="button" onclick="logout()">🚪 LOGOUT</button></div>'; }
function logout(){ currentUser=null; document.getElementById("bellCount").innerText="0"; goHome(); }
function goHome(){ showPage("home"); }
function openBell(){ if(!currentUser){alert("Login first");return;} showPage("bell"); }
function checkBell(){ if(!currentUser||isNotConnected()) return; api("getNotifications","pfa="+encodeURIComponent(currentUser.pfa)).then(function(j){ var l=j.data||[]; document.getElementById("bellCount").innerText=l.length; }); }
function uploadFileGeneric(file, cb){
  var reader = new FileReader();
  reader.onload = function(ev){
    var parts = ev.target.result.split(",");
    var b64 = parts[1];
    var payload = {};
    payload.name = file.name;
    payload.data = b64;
    payload.mime = file.type;
    apiPost("uploadImage", payload).then(function(up){
      if(up && up.status==="ok"){ cb(up.url); } else { cb(""); }
    }).catch(function(){ cb(""); });
  };
  reader.readAsDataURL(file);
}
function showPage(page, extra){
  currentPage = page;
  if(page==="home"){
    render('<div class="card gold"><img src="prest.png" style="width:90px;height:90px;border-radius:50%;border:3px solid #D4AF37;background:#fff;display:block;margin:0 auto"><h2 style="text-align:center;margin-top:10px">PRESTIGIOUS FAMILY ASSOCIATION</h2><p style="text-align:center;margin-top:8px">Together we grow, together we prosper, we help.</p><p style="text-align:center;margin-top:10px">Registration: ₦2,000 • STANDARD ₦10,000 • GOLD ₦25,000 • PLATINUM ₦50,000</p></div><div class="card"><h3>🏠 HOME</h3><div class="grid2"><div class="menuBtn" onclick="showPage(\'register\')"><span>📝</span>NEW REGISTRATION</div><div class="menuBtn" onclick="showPage(\'memberLogin\')"><span>👤</span>MEMBERSHIP LOGGIN</div><div class="menuBtn" onclick="showPage(\'meeting\')"><span>📹</span>ONLINE MEETING</div><div class="menuBtn" onclick="showPage(\'electionLogin\')"><span>🗳️</span>ELECTION</div><div class="menuBtn" onclick="showPage(\'constitution\')"><span>📜</span>CONSTITUTION</div><div class="menuBtn" onclick="showPage(\'executives\')"><span>👑</span>EXECUTIVES WORKSPACE</div><div class="menuBtn" onclick="showPage(\'adminLogin\')"><span>⚙️</span>ADMINISTRATION</div></div></div><div class="card"><h3>📢 Announcement</h3><p>Welcome to Prestigious Family Association. Register, pay ₦2,000, contribute monthly by tier, apply for loan, vote.</p><p style="margin-top:8px"><b>📍 Meeting:</b> Every Second Saturday</p></div>');
  }
  if(page==="register"){
    render('<div class="card"><h3>📝 NEW REGISTRATION</h3><input id="rName" placeholder="👤 Full NAME *"><input id="rAddr" placeholder="🏠 ADDRESS *"><input id="rEmail" placeholder="📧 EMAIL *"><input id="rWork" placeholder="💼 WORK ADDRESS"><label><b>💰 TIER *</b></label><select id="rTier"><option value="Standard">Standard - ₦10,000 / month</option><option value="Gold">Gold - ₦25,000 / month</option><option value="Platinum">Platinum - ₦50,000 / month</option></select><input id="rPhone" placeholder="📞 PHONE *"><input id="rDate" type="date"><input id="rWhats" placeholder="💬 WHATSAPP *"><div class="card" style="background:#FFFBEB"><b> Pay Registration: ₦2,000</b><br>Acct:• Opay • Prestigious Family Association</div><button class="btnGold full" type="button" onclick="submitRegistration()">✅ SUBMIT FORM</button><button class="btnLight full" type="button" onclick="goHome()">⬅️ BACK</button></div>');
  }
  if(page==="memberLogin"){
    render('<div class="card"><h3>👤 MEMBERSHIP LOGGIN</h3><input id="mName" placeholder="👤 NAME "><input id="mPfa" placeholder="🆔 PFA e.g PFA*****"><input id="mPass" type="password" placeholder="🔑 Password "><button class="btnGold full" type="button" onclick="memberLogin()">➡️ ENTER</button><button class="btnLight full" type="button" onclick="goHome()">⬅️ BACK</button></div>');
  }
  if(page==="meeting"){
    render('<div class="card"><h3>📹 ONLINE MEETING</h3><a href="'+MEETING_URL+'" target="_blank"><button class="btnGreen full" type="button">📹 JOIN MEETING NOW</button></a><p style="margin-top:10px">'+MEETING_URL+'</p><button class="btnLight full" type="button" onclick="goHome()">⬅️ BACK</button></div>');
  }
  if(page==="constitution"){
    render('<div class="card"><h3>📜 CONSTITUTION - PDF</h3><div id="constList"><p>Loading...</p></div><button class="btnLight full" type="button" onclick="goHome()">⬅️ BACK</button></div>'); loadConstitution();
  }
  if(page==="executives"){
    render('<div class="card"><h3>👑 EXECUTIVES WORKSPACE</h3><div class="grid2"><div class="menuBtn" onclick="showPage(\'execLogin\',\'CHAIRMAN\')"><span>👑</span>CHAIRMAN</div><div class="menuBtn" onclick="showPage(\'execLogin\',\'VICE CHAIRMAN\')"><span>🥈</span>VICE CHAIRMAN</div><div class="menuBtn" onclick="showPage(\'execLogin\',\'TREASURER\')"><span>💰</span>TREASURER</div><div class="menuBtn" onclick="showPage(\'execLogin\',\'FINANCIAL SECRETARY\')"><span>📊</span>FINANCIAL SECRETARY</div><div class="menuBtn" onclick="showPage(\'execLogin\',\'AUDITOR\')"><span>🔍</span>AUDITOR</div></div><button class="btnLight full" type="button" onclick="goHome()">⬅️ BACK</button></div>');
  }
  if(page==="execLogin"){
    var role = extra || "CHAIRMAN";
    render('<div class="card"><h3>👑 '+esc(role)+' LOGIN</h3><input id="eName" placeholder="👤 NAME "><input id="ePfa" placeholder="🆔 PFA ****"><input id="ePass" type="password" placeholder="🔑 Password"><button class="btnGold full" type="button" onclick="execLogin(\''+esc(role)+'\')">➡️ ENTER</button><button class="btnLight full" type="button" onclick="showPage(\'executives\')">⬅️ BACK</button></div>');
  }
  if(page==="adminLogin"){
    render('<div class="card"><h3>⚙️ ADMINISTRATION LOGIN</h3><input id="aName" placeholder="👤 NAME "><input id="aPfa" placeholder="🆔 PFA****"><input id="aPass" type="password" placeholder="🔑 Password"><button class="btnGold full" type="button" onclick="adminLogin()">➡️ ENTER</button><button class="btnLight full" type="button" onclick="goHome()">⬅️ BACK</button></div>');
  }
  if(page==="electionLogin"){
    render('<div class="card"><h3>🗳️ ELECTION LOGIN</h3><input id="elName" placeholder="👤 NAME "><input id="elPfa" placeholder="🆔 PFA****"><input id="elPass" type="password" placeholder="🔑 Password"><button class="btnGold full" type="button" onclick="electionLogin()">➡️ ENTER</button><button class="btnLight full" type="button" onclick="goHome()">⬅️ BACK</button></div>');
  }
  if(page==="bell"){
    render(welcomeBar()+'<div class="card"><h3>🔔 NOTIFICATIONS</h3><div id="bellList"><p>Loading...</p></div><button class="btnLight full" type="button" onclick="goHome()">⬅️ BACK</button></div>');
    if(isNotConnected()){ document.getElementById("bellList").innerHTML="<p>Demo: No notifications.</p>"; return; }
    if(!currentUser){ document.getElementById("bellList").innerHTML="<p>Login first.</p>"; return; }
    api("getNotifications","pfa="+encodeURIComponent(currentUser.pfa)).then(function(j){ var l=j.data||[]; var h=""; for(var i=0;i<l.length;i++){ h+='<div class="card" style="background:#FFFBEB">🔔 '+esc(l[i].msg)+'<br><small>'+esc(l[i].date)+'</small></div>'; } document.getElementById("bellList").innerHTML=h||"<p>No notifications.</p>"; });
  }
  if(page==="memberDash"){
    var monthly = currentUser && currentUser.tier ? tierAmount(currentUser.tier) : 10000;
    var target = monthly * 12;
    render(welcomeBar()+'<div class="totalCard"><p>💰 TOTAL CONTRIBUTION • Tier: '+(currentUser&&currentUser.tier?esc(currentUser.tier)+" - ₦"+monthly.toLocaleString()+"/month":"")+'</p><div class="totalBig" id="dashTotal">₦0</div><p id="dashSub">Loading...</p><div class="totalRow"><span class="totalPill" id="dashPaid">✅ Paid: ₦0</span><span class="totalPill" id="dashUnpaid">❌ Unpaid: ₦0</span><span class="totalPill" id="dashCount">📅 Entries: 0</span></div><p style="font-size:12px;margin-top:10px" id="dashTargetText">Target: ₦'+target.toLocaleString()+'</p><div class="progressWrap"><div class="progressBar" id="dashProgress" style="width:0%"></div></div><p id="dashPercent" style="font-size:12px;margin-top:6px">0% Completed</p><div class="barChart" id="dashChart"><p>Loading graph...</p></div></div><div class="card"><h3>👤 MEMBER DASHBOARD</h3><div class="grid2"><div class="menuBtn" onclick="showPage(\'monthly\')"><span>💰</span>MONTHLY CONTRIBUTION</div><div class="menuBtn" onclick="showPage(\'levies\')"><span>🧾</span>OTHER LEVIES</div><div class="menuBtn" onclick="showPage(\'loan\')"><span>🏦</span>APPLY FOR LOAN</div><div class="menuBtn" onclick="showPage(\'reset\')"><span>🔑</span>RESET PASSWORD</div><div class="menuBtn" onclick="showPage(\'guarantor\')"><span>🤝</span>GUARANTOR</div><div class="menuBtn" onclick="showPage(\'meeting\')"><span>📹</span>ONLINE MEETING</div></div></div>');
    loadDashboardStats();
  }
  if(page==="monthly"){ render(welcomeBar()+'<div class="card"><h3>💰 MONTHLY CONTRIBUTION</h3><div id="contList"><p>Loading...</p></div><button class="btnGold full" type="button" onclick="downloadStatement()">⬇️ DOWNLOAD STATEMENT</button><button class="btnLight full" type="button" onclick="showPage(\'memberDash\')">⬅️ BACK</button></div>'); loadMyContribution(); }
  if(page==="levies"){ render(welcomeBar()+'<div class="card"><h3>🧾 OTHER LEVIES</h3><div id="levyList"><p>Loading...</p></div><button class="btnLight full" type="button" onclick="showPage(\'memberDash\')">⬅️ BACK</button></div>'); loadMyLevies(); }
  if(page==="loan"){ render(welcomeBar()+'<div class="card"><h3>🏦 LOAN</h3><div class="grid2"><div class="menuBtn" onclick="showPage(\'loanApply\')"><span>📝</span>APPLY NOW</div><div class="menuBtn" onclick="showPage(\'loanStatus\')"><span>🔍</span>CHECK STATUS</div></div><button class="btnLight full" type="button" onclick="showPage(\'memberDash\')">⬅️ BACK</button></div>'); }
  if(page==="loanApply"){ render(welcomeBar()+'<div class="card"><h3>📝 LOAN APPLICATION</h3><input id="lPfa" value="'+esc(currentUser?currentUser.pfa:"")+'" placeholder="🆔 PFA *"><select id="lType"><option>Business Support</option><option>Emergency Loan</option></select><input id="lAmt" type="number" placeholder="💰 Amount *"><input id="gName" placeholder="🤝 Guarantor Name *"><input id="gPhone" placeholder="📞 Guarantor Phone *"><input id="gPfa" placeholder="🆔 Guarantor PFA *"><input id="gEmail" placeholder="📧 Guarantor Email"><button class="btnGold full" type="button" onclick="submitLoan()">✅ SUBMIT</button><button class="btnLight full" type="button" onclick="showPage(\'loan\')">⬅️ BACK</button></div>'); }
  if(page==="loanStatus"){ render(welcomeBar()+'<div class="card"><h3>🔍 LOAN STATUS</h3><input id="lsPfa" value="'+esc(currentUser?currentUser.pfa:"")+'" placeholder="🆔 PFA *"><button class="btnGold full" type="button" onclick="checkLoanStatus()">➡️ ENTER</button><div id="loanStatusBox"></div><button class="btnLight full" type="button" onclick="showPage(\'loan\')">⬅️ BACK</button></div>'); }
  if(page==="reset"){ render(welcomeBar()+'<div class="card"><h3>🔑 RESET PASSWORD</h3><input id="rpOld" type="password" placeholder="🔑 Old Password"><input id="rpNew" type="password" placeholder="🔑 New Password"><button class="btnGold full" type="button" onclick="doReset()">💾 SAVE</button><button class="btnLight full" type="button" onclick="goHome()">⬅️ BACK</button></div>'); }
  if(page==="guarantor"){ render(welcomeBar()+'<div class="card"><h3>🤝 GUARANTOR</h3><div id="guarList"><p>Loading...</p></div><button class="btnLight full" type="button" onclick="showPage(\'memberDash\')">⬅️ BACK</button></div>'); loadGuarantor(); }
  if(page==="chairmanDash"){ render(welcomeBar()+'<div class="card"><h3>👑 CHAIRMAN</h3><div class="grid2"><div class="menuBtn" onclick="showPage(\'chairNew\')"><span>📝</span>NEW APPLICATION</div><div class="menuBtn" onclick="showPage(\'finalLoan\')"><span>🏦</span>FINAL LOAN</div><div class="menuBtn" onclick="showPage(\'finStatement\')"><span>📊</span>STATEMENT</div></div></div>'); }
  if(page==="viceDash"){ render(welcomeBar()+'<div class="card"><h3>🥈 VICE CHAIRMAN</h3><div class="grid2"><div class="menuBtn" onclick="showPage(\'finStatement\')"><span>📊</span>STATEMENT</div><div class="menuBtn" onclick="showPage(\'loanComm1\')"><span>🏦</span>COMMITTEE 1</div></div></div>'); }
  if(page==="treasDash"){ render(welcomeBar()+'<div class="card"><h3>💰 TREASURER</h3><div class="grid2"><div class="menuBtn" onclick="showPage(\'finStatement\')"><span>📊</span>STATEMENT</div><div class="menuBtn" onclick="showPage(\'loanComm2\')"><span>🏦</span>COMMITTEE 2</div></div></div>'); }
  if(page==="finSecDash"){ render(welcomeBar()+'<div class="card"><h3>📊 FINANCIAL SECRETARY</h3><div class="grid2"><div class="menuBtn" onclick="showPage(\'memberUpdate\')"><span>👤</span>MEMBER UPDATE</div><div class="menuBtn" onclick="showPage(\'updateStatement\')"><span>📊</span>UPDATE STATEMENT</div><div class="menuBtn" onclick="showPage(\'finLevies\')"><span>🧾</span>OTHER LEVIES</div></div></div>'); }
  if(page==="auditorDash"){ render(welcomeBar()+'<div class="card"><h3>🔍 AUDITOR</h3><div class="grid2"><div class="menuBtn" onclick="showPage(\'finStatement\')"><span>📊</span>STATEMENT</div></div></div>'); }
  if(page==="adminDash"){ render(welcomeBar()+'<div class="card"><h3>⚙️ ADMINISTRATION</h3><div class="grid2"><div class="menuBtn" onclick="showPage(\'issueLogins\')"><span>🔑</span>ISSUE LOGINS</div><div class="menuBtn" onclick="showPage(\'documentation\')"><span>📁</span>DOCUMENTATION</div><div class="menuBtn" onclick="showPage(\'adminElection\')"><span>🗳️</span>ELECTION</div><div class="menuBtn" onclick="showPage(\'adminConstitution\')"><span>📜</span>CONSTITUTION PDF</div><div class="menuBtn" onclick="showPage(\'reset\')"><span>🔑</span>RESET PASSWORD</div></div></div>'); }
  if(page==="adminConstitution"){ render(welcomeBar()+'<div class="card"><h3>📜 CONSTITUTION PDF - Admin</h3><input id="constTitle" placeholder="📝 Title"><input id="constFile" type="file" accept="application/pdf"><input id="constUrl" placeholder="🔗 OR Paste PDF URL"><button class="btnGold full" type="button" onclick="saveConstitution()">💾 SAVE PDF</button><div id="constAdminList"></div><button class="btnLight full" type="button" onclick="showPage(\'adminDash\')">⬅️ BACK</button></div>'); loadConstitutionAdmin(); }
  if(page==="chairNew"){ render(welcomeBar()+'<div class="card"><h3>📝 NEW APPLICATION - Chairman</h3><div id="appList"><p>Loading...</p></div><button class="btnLight full" type="button" onclick="showPage(\'chairmanDash\')">⬅️ BACK</button></div>'); loadApplications(); }
  if(page==="finalLoan"){ render(welcomeBar()+'<div class="card"><h3>🏦 FINAL LOAN - Chairman</h3><div id="loanListFinal"><p>Loading...</p></div><button class="btnLight full" type="button" onclick="showPage(\'chairmanDash\')">⬅️ BACK</button></div>'); loadLoans("COMMITTEE1","loanListFinal","final"); }
  if(page==="loanComm1"){ render(welcomeBar()+'<div class="card"><h3>🏦 COMMITTEE 1 - Vice Chairman</h3><div id="loanListC1"><p>Loading...</p></div><button class="btnLight full" type="button" onclick="showPage(\'viceDash\')">⬅️ BACK</button></div>'); loadLoans("COMMITTEE2","loanListC1","comm1"); }
  if(page==="loanComm2"){ render(welcomeBar()+'<div class="card"><h3>🏦 COMMITTEE 2 - Treasurer</h3><div id="loanListC2"><p>Loading...</p></div><button class="btnLight full" type="button" onclick="showPage(\'treasDash\')">⬅️ BACK</button></div>'); loadLoans("PENDING","loanListC2","comm2"); }
  if(page==="finStatement"){ render(welcomeBar()+'<div class="card"><h3>📊 FINANCIAL STATEMENT</h3><div id="stmtBox"><p>Loading...</p></div><button class="btnLight full" type="button" onclick="goHome()">⬅️ BACK</button></div>'); loadStatement(); }
  if(page==="memberUpdate"){ render(welcomeBar()+'<div class="card"><h3>👤 MEMBER UPDATE</h3><input id="muPfa" placeholder="🆔 PFA *"><button class="btnGold full" type="button" onclick="lookupMemberUpdate()">➡️ ENTER</button><div id="muBox"></div><button class="btnLight full" type="button" onclick="showPage(\'finSecDash\')">⬅️ BACK</button></div>'); }
  if(page==="updateStatement"){ render(welcomeBar()+'<div class="card"><h3>📊 UPDATE STATEMENT</h3><input id="sBbf" type="number" placeholder="💰 BALANCE BROUGHT FORWARD *"><input id="sPaid" type="number" placeholder="💰 TOTAL PAID IN *"><input id="sExp" type="number" placeholder="💰 EXPENSES *"><input id="sLoan" type="number" placeholder="💰 LOAN DISBURSMENT *"><input id="sBank" type="number" placeholder="💰 TOTAL IN BANK *"><button class="btnGold full" type="button" onclick="saveStatement()">💾 SAVE</button><button class="btnLight full" type="button" onclick="showPage(\'finSecDash\')">⬅️ BACK</button></div>'); }
  if(page==="finLevies"){ render(welcomeBar()+'<div class="card"><h3>🧾 OTHER LEVIES</h3><input id="flPfa" placeholder="🆔 PFA *"><input id="flReason" placeholder="📝 Reason"><input id="flAmt" type="number" placeholder="💰 Amount"><button class="btnGold full" type="button" onclick="saveLevy()">💾 SAVE LEVY</button><button class="btnLight full" type="button" onclick="showPage(\'finSecDash\')">⬅️ BACK</button></div>'); }
  if(page==="issueLogins"){ render(welcomeBar()+'<div class="card"><h3>🔑 ISSUE LOGINS</h3><select id="ilRole"><option>MEMBER</option><option>CHAIRMAN</option><option>VICE CHAIRMAN</option><option>TREASURER</option><option>FINANCIAL SECRETARY</option><option>AUDITOR</option></select><input id="ilPfa" placeholder="🆔 PFA *"><input id="ilName" placeholder="👤 Name *"><input id="ilPass" placeholder="🔑 Password *"><button class="btnGold full" type="button" onclick="issueLogin()">💾 ISSUE</button><button class="btnLight full" type="button" onclick="showPage(\'adminDash\')">⬅️ BACK</button></div>'); }
  if(page==="documentation"){ render(welcomeBar()+'<div class="card"><h3>📁 DOCUMENTATION</h3><div id="docList"><p>Loading...</p></div><h3 style="margin-top:16px">✅ ACTIVE MEMBERS</h3><div id="activeList"><p>Loading...</p></div><button class="btnLight full" type="button" onclick="showPage(\'adminDash\')">⬅️ BACK</button></div>'); loadDocumentation(); }
  if(page==="adminElection"){ render(welcomeBar()+'<div class="card"><h3>🗳️ ELECTION - Upload Contestant</h3><input id="cImg" placeholder="🖼️ Image URL"><input id="cFile" type="file" accept="image/*"><input id="cName" placeholder="👤 Name *"><select id="cOffice"><option>CHAIRMAN</option><option>VICE CHAIRMAN</option><option>SECRETARY</option><option>TREASURER</option><option>FINANCIAL SECRETARY</option><option>AUDITOR</option></select><button class="btnGold full" type="button" onclick="saveContestant()">💾 SAVE</button><div id="contestAdminList"></div><button class="btnLight full" type="button" onclick="showPage(\'adminDash\')">⬅️ BACK</button></div>'); loadContestantsAdmin(); }
  if(page==="electionDash"){ render(welcomeBar()+'<div class="card"><h3>🗳️ ELECTION</h3><div class="grid2"><div class="menuBtn" onclick="showPage(\'viewContestants\')"><span>👀</span>VIEW CONTESTANTS</div><div class="menuBtn" onclick="showPage(\'castVote\')"><span>✅</span>CAST VOTE</div><div class="menuBtn" onclick="showPage(\'viewResult\')"><span>📊</span>VIEW RESULT</div></div></div>'); }
  if(page==="viewContestants"){ render(welcomeBar()+'<div class="card"><h3>👀 VIEW CONTESTANTS</h3><div id="contestView"></div><button class="btnLight full" type="button" onclick="showPage(\'electionDash\')">⬅️ BACK</button></div>'); loadContestantsView(); }
  if(page==="castVote"){ render(welcomeBar()+'<div class="card"><h3>✅ CAST VOTE</h3><div id="castList"></div><button class="btnLight full" type="button" onclick="showPage(\'electionDash\')">⬅️ BACK</button></div>'); loadCastVote(); }
  if(page==="viewResult"){ render(welcomeBar()+'<div class="card"><h3>📊 VIEW RESULT</h3><div id="resultList"></div><button class="btnLight full" type="button" onclick="showPage(\'electionDash\')">⬅️ BACK</button></div>'); loadResult(); }
}
function submitRegistration(){
  var name=document.getElementById("rName").value.trim();
  var addr=document.getElementById("rAddr").value.trim();
  var email=document.getElementById("rEmail").value.trim();
  var work=document.getElementById("rWork").value.trim();
  var tier=document.getElementById("rTier").value;
  var phone=document.getElementById("rPhone").value.trim();
  var date=document.getElementById("rDate").value;
  var whats=document.getElementById("rWhats").value.trim();
  if(!name||!addr||!email||!phone||!whats){ alert("Fill Name, Address, Email, Phone, WhatsApp"); return; }
  if(isNotConnected()){ showToast("SUCCESSFUL! Registration Submitted"); alert("SUCCESSFUL! Demo - Connect Sheet to save real."); goHome(); return; }
  var payload = {};
  payload.name = name; payload.address = addr; payload.email = email; payload.work = work; payload.tier = tier; payload.phone = phone; payload.date = date; payload.whatsapp = whats;
  apiPost("submitRegistration", payload).then(function(j){
    if(j && j.status==="error"){ alert("Error: "+j.message); return; }
    showToast("SUCCESSFUL! Registration Submitted"); alert("SUCCESSFUL! Pay ₦2,000. Sent to Chairman."); goHome();
  });
}
function memberLogin(){
  var name=document.getElementById("mName").value.trim();
  var pfa=document.getElementById("mPfa").value.trim().toUpperCase();
  var pass=document.getElementById("mPass").value;
  if(!name||!pfa||!pass){ alert("Fill all"); return; }
  if(isNotConnected()){ currentUser={name:name,pfa:pfa,role:"MEMBER",tier:"Standard"}; showPage("memberDash"); return; }
  var payload = {}; payload.name = name; payload.pfa = pfa; payload.pass = pass;
  apiPost("memberLogin", payload).then(function(j){
    if(!j||!j.valid){ alert("Wrong Name / PFA / Password. Contact Admin if not activated."); return; }
    currentUser={name:name,pfa:pfa,role:"MEMBER",tier:j.tier||"Standard"}; alert("Welcome "+name); showPage("memberDash"); checkBell();
  });
}
function execLogin(role){
  var name=document.getElementById("eName").value.trim();
  var pfa=document.getElementById("ePfa").value.trim().toUpperCase();
  var pass=document.getElementById("ePass").value;
  if(!name||!pfa||!pass){ alert("Fill all"); return; }
  if(isNotConnected()){ currentUser={name:name,pfa:pfa,role:role}; goExecDash(role); return; }
  var payload = {}; payload.name = name; payload.pfa = pfa; payload.pass = pass; payload.role = role;
  apiPost("execLogin", payload).then(function(j){
    if(!j||!j.valid){ alert("Wrong Login for "+role); return; }
    currentUser={name:name,pfa:pfa,role:role,tier:j.tier||""}; alert("Welcome "+name+" - "+role); goExecDash(role);
  });
}
function goExecDash(role){ if(role==="CHAIRMAN") showPage("chairmanDash"); else if(role==="VICE CHAIRMAN") showPage("viceDash"); else if(role==="TREASURER") showPage("treasDash"); else if(role==="FINANCIAL SECRETARY") showPage("finSecDash"); else if(role==="AUDITOR") showPage("auditorDash"); }
function adminLogin(){
  var name=document.getElementById("aName").value.trim();
  var pfa=document.getElementById("aPfa").value.trim().toUpperCase();
  var pass=document.getElementById("aPass").value;
  if(!name||!pfa||!pass){ alert("Fill all"); return; }
  if(isNotConnected()){ currentUser={name:name,pfa:pfa,role:"ADMIN"}; showPage("adminDash"); return; }
  var payload = {}; payload.name = name; payload.pfa = pfa; payload.pass = pass; payload.role = "ADMIN";
  apiPost("execLogin", payload).then(function(j){
    if(!j||!j.valid){ alert("Wrong Admin Login"); return; }
    currentUser={name:name,pfa:pfa,role:"ADMIN"}; alert("Welcome "+name); showPage("adminDash");
  });
}
function electionLogin(){
  var name=document.getElementById("elName").value.trim();
  var pfa=document.getElementById("elPfa").value.trim().toUpperCase();
  var pass=document.getElementById("elPass").value;
  if(!name||!pfa||!pass){ alert("Fill all"); return; }
  if(isNotConnected()){ currentUser={name:name,pfa:pfa,role:"MEMBER",tier:"Standard"}; showPage("electionDash"); return; }
  var payload = {}; payload.name = name; payload.pfa = pfa; payload.pass = pass;
  apiPost("memberLogin", payload).then(function(j){
    if(!j||!j.valid){ alert("Wrong Login"); return; }
    currentUser={name:name,pfa:pfa,role:"MEMBER",tier:j.tier||"Standard"}; showPage("electionDash");
  });
}
function loadConstitution(){
  if(isNotConnected()){ document.getElementById("constList").innerHTML='<p>Demo PDF - Admin will upload real PDF.</p>'; return; }
  api("getConstitution").then(function(j){
    var l=j.data||[]; var h="";
    for(var i=0;i<l.length;i++){ h+='<div class="pdfRow"><span>📄</span><div style="flex:1"><b>'+esc(l[i].title)+'</b></div><a href="'+esc(l[i].url)+'" target="_blank"><button class="btnGold" type="button">📥 VIEW PDF</button></a></div>'; }
    document.getElementById("constList").innerHTML=h||"<p>No PDF yet.</p>";
  });
}
function loadConstitutionAdmin(){
  if(isNotConnected()){ document.getElementById("constAdminList").innerHTML='<p>Demo: No PDF yet.</p>'; return; }
  api("getConstitution").then(function(j){
    var l=j.data||[]; var h="";
    for(var i=0;i<l.length;i++){ h+='<div class="pdfRow"><span>📄</span><div style="flex:1"><b>'+esc(l[i].title)+'</b></div><button class="btnRed" type="button" onclick="deleteConstitution(\''+l[i].id+'\')">🗑️ DELETE</button></div>'; }
    document.getElementById("constAdminList").innerHTML=h;
  });
}
function saveConstitution(){
  var title=document.getElementById("constTitle").value.trim()||"PFA Constitution";
  var url=document.getElementById("constUrl").value.trim();
  var file=document.getElementById("constFile").files[0];
  if(!file&&!url){ alert("Upload PDF or paste URL"); return; }
  if(isNotConnected()){ alert("SUCCESSFUL! Demo PDF Saved"); loadConstitutionAdmin(); return; }
  if(file){ uploadFileGeneric(file,function(u){ finishConstitution(title, u||url); }); } else { finishConstitution(title, url); }
}
function finishConstitution(title,url){
  if(!url){ alert("Upload failed"); return; }
  var payload = {}; payload.title = title; payload.url = url;
  apiPost("saveConstitution", payload).then(function(){ alert("SUCCESSFUL! PDF Saved"); loadConstitutionAdmin(); });
}
function deleteConstitution(id){
  if(!confirm("Delete PDF?")) return;
  if(isNotConnected()){ loadConstitutionAdmin(); return; }
  var payload = {}; payload.id = id;
  apiPost("deleteConstitution", payload).then(function(){ alert("SUCCESSFUL! Deleted"); loadConstitutionAdmin(); });
}
function loadDashboardStats(){
  if(isNotConnected()){
    var demo=[{note:"Jan",amount:tierAmount(currentUser?currentUser.tier:"Standard"),status:"PAID"},{note:"Feb",amount:tierAmount(currentUser?currentUser.tier:"Standard"),status:"PAID"},{note:"Mar",amount:tierAmount(currentUser?currentUser.tier:"Standard"),status:"UNPAID"}];
    drawDashboard(demo); return;
  }
  api("getMyContribution","pfa="+encodeURIComponent(currentUser.pfa)).then(function(j){ drawDashboard(j.data||[]); });
}
function drawDashboard(list){
  var total=0,paid=0,unpaid=0;
  for(var i=0;i<list.length;i++){ var amt=Number(list[i].amount||0); total+=amt; if(list[i].status==="PAID") paid+=amt; else unpaid+=amt; }
  var monthly=tierAmount(currentUser?currentUser.tier:"Standard");
  var target=monthly*12;
  var percent=Math.min(100,Math.round((paid/target)*100));
  document.getElementById("dashTotal").innerText="₦"+total.toLocaleString();
  document.getElementById("dashSub").innerText="Tier: "+(currentUser?currentUser.tier:"")+" - ₦"+monthly.toLocaleString()+"/month • Target ₦"+target.toLocaleString();
  document.getElementById("dashPaid").innerText="✅ Paid: ₦"+paid.toLocaleString();
  document.getElementById("dashUnpaid").innerText="❌ Unpaid: ₦"+unpaid.toLocaleString();
  document.getElementById("dashCount").innerText="📅 Entries: "+list.length;
  document.getElementById("dashTargetText").innerText="Target: ₦"+target.toLocaleString();
  document.getElementById("dashProgress").style.width=percent+"%";
  document.getElementById("dashPercent").innerText=percent+"% Completed • ₦"+paid.toLocaleString()+" of ₦"+target.toLocaleString();
  var last=list.slice(-6);
  if(!last.length){ document.getElementById("dashChart").innerHTML="<p>No contribution yet.</p>"; return; }
  var max=0;
  for(var k=0;k<last.length;k++){ if(Number(last[k].amount)>max) max=Number(last[k].amount); }
  var h="";
  for(var j=0;j<last.length;j++){
    var height=Math.max(10,Math.round((Number(last[j].amount)/(max||1))*90));
    var color=last[j].status==="PAID"?"linear-gradient(180deg,#D4AF37,#FDE68A)":"linear-gradient(180deg,#DC2626,#FCA5A5)";
    var label=String(last[j].note||"").substring(0,6);
    h+='<div class="barCol"><b>₦'+Number(last[j].amount).toLocaleString()+'</b><div class="barFill" style="height:'+height+'px;background:'+color+'"></div><small>'+label+'</small><small>'+last[j].status+'</small></div>';
  }
  document.getElementById("dashChart").innerHTML=h;
}
function loadMyContribution(){
  if(isNotConnected()){ document.getElementById("contList").innerHTML='<table><tr><th>MONTH</th><th>AMOUNT</th><th>STATUS</th></tr><tr><td>Demo - Jan</td><td>₦'+tierAmount(currentUser?currentUser.tier:"Standard").toLocaleString()+'</td><td><span class="badge paid">PAID</span></td></tr></table>'; return; }
  api("getMyContribution","pfa="+encodeURIComponent(currentUser.pfa)).then(function(j){
    var l=j.data||[]; var h='<table><tr><th>MONTH</th><th>AMOUNT</th><th>STATUS</th></tr>';
    for(var i=0;i<l.length;i++){ h+='<tr><td>'+esc(l[i].note)+'</td><td>₦'+Number(l[i].amount||0).toLocaleString()+'</td><td><span class="badge '+(l[i].status==="PAID"?"paid":"unpaid")+'">'+esc(l[i].status)+'</span></td></tr>'; }
    h+='</table>'+(!l.length?"<p>No contribution yet.</p>":""); document.getElementById("contList").innerHTML=h;
  });
}
function downloadStatement(){ alert("SUCCESSFUL! Statement Downloaded"); window.print(); }
function loadMyLevies(){
  if(isNotConnected()){ document.getElementById("levyList").innerHTML='<p>Demo: No levies.</p>'; return; }
  api("getMyLevies","pfa="+encodeURIComponent(currentUser.pfa)).then(function(j){
    var l=j.data||[]; var h='<table><tr><th>REASON</th><th>AMOUNT</th><th>STATUS</th></tr>';
    for(var i=0;i<l.length;i++){ h+='<tr><td>'+esc(l[i].reason)+'</td><td>₦'+Number(l[i].amount||0).toLocaleString()+'</td><td><span class="badge '+(l[i].status==="PAID"?"paid":"unpaid")+'">'+esc(l[i].status)+'</span></td></tr>'; }
    h+='</table>'+(!l.length?"<p>No levies.</p>":""); document.getElementById("levyList").innerHTML=h;
  });
}
function submitLoan(){
  var pfa=document.getElementById("lPfa").value.trim().toUpperCase();
  var type=document.getElementById("lType").value;
  var amt=document.getElementById("lAmt").value;
  var gName=document.getElementById("gName").value.trim();
  var gPhone=document.getElementById("gPhone").value.trim();
  var gPfa=document.getElementById("gPfa").value.trim().toUpperCase();
  var gEmail=document.getElementById("gEmail").value.trim();
  if(!pfa||!amt||!gName||!gPhone||!gPfa){ alert("Fill all"); return; }
  if(isNotConnected()){ alert("SUCCESSFUL! Demo Loan Submitted"); showPage("loan"); return; }
  var payload = {}; payload.pfa = pfa; payload.type = type; payload.amount = amt; payload.gName = gName; payload.gPhone = gPhone; payload.gPfa = gPfa; payload.gEmail = gEmail; payload.applicant = currentUser.name;
  apiPost("submitLoan", payload).then(function(){ alert("SUCCESSFUL! Loan Submitted"); showPage("loan"); });
}
function checkLoanStatus(){
  var pfa=document.getElementById("lsPfa").value.trim().toUpperCase();
  if(!pfa){ alert("Enter PFA"); return; }
  if(isNotConnected()){ document.getElementById("loanStatusBox").innerHTML='<p>Demo Loan: PENDING</p>'; return; }
  api("getLoanStatus","pfa="+encodeURIComponent(pfa)).then(function(j){
    var l=j.data||[]; var h="";
    for(var i=0;i<l.length;i++){ h+='<div class="card" style="background:#FFFBEB"><b>'+esc(l[i].type)+'</b> - ₦'+Number(l[i].amount||0).toLocaleString()+'<br>Status: '+esc(l[i].status)+'<br>Stage: '+esc(l[i].stage)+'<br>Guarantor: '+esc(l[i].gName)+' ('+esc(l[i].gStatus)+')</div>'; }
    document.getElementById("loanStatusBox").innerHTML=h||"<p>No loan found.</p>";
  });
}
function doReset(){
  var oldP=document.getElementById("rpOld").value;
  var newP=document.getElementById("rpNew").value;
  if(!oldP||!newP){ alert("Fill old and new"); return; }
  if(isNotConnected()){ alert("SUCCESSFUL! Demo Password Reset"); return; }
  var payload = {}; payload.pfa = currentUser.pfa; payload.old = oldP; payload.newPass = newP;
  apiPost("resetPassword", payload).then(function(j){ if(j.status==="ok"){ alert("SUCCESSFUL! Password Reset"); } else { alert("Wrong Old Password"); } });
}
function loadGuarantor(){
  if(isNotConnected()){ document.getElementById("guarList").innerHTML='<p>Demo: No request.</p>'; return; }
  api("getGuarantorRequests","pfa="+encodeURIComponent(currentUser.pfa)).then(function(j){
    var l=j.data||[]; var h="";
    for(var i=0;i<l.length;i++){ h+='<div class="card">🤝 <b>'+esc(l[i].applicant)+'</b> requests you for '+esc(l[i].type)+' ₦'+Number(l[i].amount||0).toLocaleString()+'<br><button class="btnGreen" type="button" onclick="guarantorAction(\''+l[i].id+'\',\'ACCEPTED\')">✅ Accept</button> <button class="btnRed" type="button" onclick="guarantorAction(\''+l[i].id+'\',\'DECLINED\')">❌ Decline</button></div>'; }
    document.getElementById("guarList").innerHTML=h||"<p>No request.</p>";
  });
}
function guarantorAction(id, action){
  if(isNotConnected()){ alert("SUCCESSFUL! "+action); loadGuarantor(); return; }
  var payload = {};
  payload.id = id;
  payload.decision = action;
  apiPost("guarantorAction", payload).then(function(){ alert("SUCCESSFUL! "+action); loadGuarantor(); });
}
function loadApplications(){
  if(isNotConnected()){ document.getElementById("appList").innerHTML='<p>Demo: John Doe - Gold</p>'; return; }
  api("getApplications").then(function(j){
    var l=j.data||[]; var h="";
    for(var i=0;i<l.length;i++){ h+='<div class="card"><b>'+esc(l[i].name)+'</b> • '+esc(l[i].tier)+' • '+esc(l[i].phone)+'<br>'+esc(l[i].address)+'<br><button class="btnGreen" type="button" onclick="chairAction(\''+String(l[i].id)+'\',\'APPROVED\')">✅ Approve</button> <button class="btnRed" type="button" onclick="chairAction(\''+String(l[i].id)+'\',\'DECLINED\')">❌ Decline</button></div>'; }
    document.getElementById("appList").innerHTML=h||"<p>No applications.</p>";
  });
}
function chairAction(id, action){
  if(!confirm(action+" this?")) return;
  if(isNotConnected()){ alert("SUCCESSFUL! Demo "+action); loadApplications(); return; }
  var payload = {};
  payload.id = String(id);
  payload.decision = action;
  apiPost("chairAction", payload).then(function(){ alert("SUCCESSFUL! "+action+" - Go to Admin > Documentation"); loadApplications(); });
}
function loadLoans(stage,boxId,mode){
  if(isNotConnected()){ document.getElementById(boxId).innerHTML='<p>Demo Loan: PFA0001 - ₦50,000</p>'; return; }
  api("getLoans","stage="+encodeURIComponent(stage)).then(function(j){
    var l=j.data||[]; var h="";
    for(var i=0;i<l.length;i++){ h+='<div class="card"><b>'+esc(l[i].applicant)+' ('+esc(l[i].pfa)+')</b> - '+esc(l[i].type)+' ₦'+Number(l[i].amount||0).toLocaleString()+'<br><button class="btnGreen" type="button" onclick="loanApprove(\''+l[i].id+'\',\''+mode+'\')">✅ Approve</button> <button class="btnRed" type="button" onclick="loanDecline(\''+l[i].id+'\')">❌ Decline</button></div>'; }
    document.getElementById(boxId).innerHTML=h||"<p>No loans.</p>";
  });
}
function loanApprove(id,mode){
  if(isNotConnected()){ alert("SUCCESSFUL! Demo Approved"); return; }
  var payload = {}; payload.id = id; payload.mode = mode;
  apiPost("loanApprove", payload).then(function(){ alert("SUCCESSFUL! Approved"); showPage(currentPage); });
}
function loanDecline(id){
  if(!confirm("Decline?")) return;
  if(isNotConnected()){ alert("Declined"); return; }
  var payload = {}; payload.id = id;
  apiPost("loanDecline", payload).then(function(){ alert("SUCCESSFUL! Declined"); showPage(currentPage); });
}
function loadStatement(){
  if(isNotConnected()){ document.getElementById("stmtBox").innerHTML='<p>Demo Statement: Bank ₦220,000</p>'; return; }
  api("getStatement").then(function(j){
    var s=j.data||{};
    document.getElementById("stmtBox").innerHTML='<table><tr><th>ITEM</th><th>AMOUNT</th></tr><tr><td>Balance Brought Forward</td><td>₦'+Number(s.bbf||0).toLocaleString()+'</td></tr><tr><td>Total Paid In</td><td>₦'+Number(s.paid||0).toLocaleString()+'</td></tr><tr><td>Expenses</td><td>₦'+Number(s.exp||0).toLocaleString()+'</td></tr><tr><td>Loan</td><td>₦'+Number(s.loan||0).toLocaleString()+'</td></tr><tr><td>In Bank</td><td>₦'+Number(s.bank||0).toLocaleString()+'</td></tr></table>';
  });
}
function lookupMemberUpdate(){
  var pfa=document.getElementById("muPfa").value.trim().toUpperCase();
  if(!pfa){ alert("Enter PFA"); return; }
  document.getElementById("muBox").innerHTML='<div class="card"><b>Updating '+esc(pfa)+'</b><input id="muNote" placeholder="📝 Month e.g Jan 2026"><input id="muAmt" type="number" placeholder="💰 Amount 10000 / 25000 / 50000"><select id="muStatus"><option>PAID</option><option>UNPAID</option></select><button class="btnGold full" type="button" onclick="saveContribution(\''+esc(pfa)+'\')">💾 SAVE</button></div>';
}
function saveContribution(pfa){
  var note=document.getElementById("muNote").value;
  var amt=document.getElementById("muAmt").value;
  var status=document.getElementById("muStatus").value;
  if(!note||!amt){ alert("Fill note and amount"); return; }
  if(isNotConnected()){ alert("SUCCESSFUL! Demo Saved"); return; }
  var payload = {}; payload.pfa = pfa; payload.note = note; payload.amount = amt; payload.status = status;
  apiPost("saveContribution", payload).then(function(){ alert("SUCCESSFUL! Saved"); });
}
function saveStatement(){
  var bbf=document.getElementById("sBbf").value;
  var paid=document.getElementById("sPaid").value;
  var exp=document.getElementById("sExp").value;
  var loan=document.getElementById("sLoan").value;
  var bank=document.getElementById("sBank").value;
  if(!bbf||!paid||!bank){ alert("Fill all"); return; }
  if(isNotConnected()){ alert("SUCCESSFUL! Demo Saved"); return; }
  var payload = {}; payload.bbf = bbf; payload.paid = paid; payload.exp = exp; payload.loan = loan; payload.bank = bank;
  apiPost("saveStatement", payload).then(function(){ alert("SUCCESSFUL! Saved"); });
}
function saveLevy(){
  var pfa=document.getElementById("flPfa").value.trim().toUpperCase();
  var reason=document.getElementById("flReason").value;
  var amt=document.getElementById("flAmt").value;
  if(!pfa||!reason||!amt){ alert("Fill all"); return; }
  if(isNotConnected()){ alert("SUCCESSFUL! Demo Levy Saved"); return; }
  var payload = {}; payload.pfa = pfa; payload.reason = reason; payload.amount = amt; payload.status = "UNPAID";
  apiPost("saveLevy", payload).then(function(){ alert("SUCCESSFUL! Levy Saved"); });
}
function issueLogin(){
  var role=document.getElementById("ilRole").value;
  var pfa=document.getElementById("ilPfa").value.trim().toUpperCase();
  var name=document.getElementById("ilName").value.trim();
  var pass=document.getElementById("ilPass").value;
  if(!pfa||!name||!pass){ alert("Fill all"); return; }
  if(isNotConnected()){ alert("SUCCESSFUL! Demo Login Issued"); return; }
  var payload = {}; payload.role = role; payload.pfa = pfa; payload.name = name; payload.pass = pass;
  apiPost("issueLogin", payload).then(function(){ alert("SUCCESSFUL! Login Issued"); });
}
function loadDocumentation(){
  if(isNotConnected()){ document.getElementById("docList").innerHTML='<p>Demo Approved: John Doe</p>'; document.getElementById("activeList").innerHTML='<p>Demo Active: None</p>'; return; }
  api("getApprovedApplications").then(function(j){
    var l=j.data||[]; var h="";
    for(var i=0;i<l.length;i++){ h+='<div class="card"><b>'+esc(l[i].name)+'</b> • '+esc(l[i].phone)+' • '+esc(l[i].tier)+'<br><input id="newPfa_'+String(l[i].id)+'" placeholder="Enter PFA e.g PFA0001"><button class="btnGreen full" type="button" onclick="activateMember(\''+String(l[i].id)+'\')">✅ ACTIVATE</button></div>'; }
    document.getElementById("docList").innerHTML=h||"<p>No approved yet. Chairman must approve first.</p>";
  });
  api("getActiveMembers").then(function(j){
    var l=j.data||[]; var h="";
    for(var i=0;i<l.length;i++){ h+='<div class="card"><b>'+esc(l[i].name)+'</b> - '+esc(l[i].pfa)+' • '+esc(l[i].tier)+'<br><button class="btnRed" type="button" onclick="deactivateMember(\''+esc(l[i].pfa)+'\')">❌ DEACTIVATE</button></div>'; }
    document.getElementById("activeList").innerHTML=h||"<p>No active members.</p>";
  });
}
function activateMember(id){
  var input=document.getElementById("newPfa_"+String(id));
  var pfa=input?input.value.trim().toUpperCase():"";
  if(!pfa){ alert("Enter PFA e.g PFA0001"); return; }
  if(isNotConnected()){ alert("SUCCESSFUL! Demo Activated"); loadDocumentation(); return; }
  var payload = {}; payload.id = String(id); payload.pfa = pfa;
  apiPost("activateMember", payload).then(function(){ alert("SUCCESSFUL! Activated with "+pfa+" - Password admin123"); loadDocumentation(); });
}
function deactivateMember(pfa){
  if(!confirm("Deactivate "+pfa+"?")) return;
  if(isNotConnected()){ loadDocumentation(); return; }
  var payload = {}; payload.pfa = pfa;
  apiPost("deactivateMember", payload).then(function(){ alert("SUCCESSFUL! Deactivated"); loadDocumentation(); });
}
function saveContestant(){
  var name=document.getElementById("cName").value.trim();
  var office=document.getElementById("cOffice").value;
  var img=document.getElementById("cImg").value.trim();
  var file=document.getElementById("cFile").files[0];
  if(!name){ alert("Enter Name"); return; }
  if(file){ uploadFileGeneric(file,function(u){ finishContestant(name,office,u||img); }); } else { finishContestant(name,office,img); }
}
function finishContestant(name,office,img){
  if(!img){ alert("Upload Image or Paste URL"); return; }
  if(isNotConnected()){ alert("SUCCESSFUL! Demo Contestant Saved"); loadContestantsAdmin(); return; }
  var payload = {}; payload.name = name; payload.office = office; payload.img = img;
  apiPost("saveContestant", payload).then(function(){ alert("SUCCESSFUL! Saved"); loadContestantsAdmin(); });
}
function loadContestantsAdmin(){
  if(isNotConnected()){ document.getElementById("contestAdminList").innerHTML='<p>Demo: John - CHAIRMAN</p>'; return; }
  api("getContestants").then(function(j){
    var l=j.data||[]; var h="";
    for(var i=0;i<l.length;i++){ h+='<div class="card"><img src="'+esc(l[i].img)+'" style="width:60px;height:60px;object-fit:cover;border-radius:10px"> <b>'+esc(l[i].name)+'</b> - '+esc(l[i].office)+' - Votes: '+esc(l[i].votes)+'<br><button class="btnRed" type="button" onclick="deleteContestant(\''+l[i].id+'\')">🗑️ DELETE</button></div>'; }
    document.getElementById("contestAdminList").innerHTML=h;
  });
}
function deleteContestant(id){
  if(!confirm("Delete?")) return;
  if(isNotConnected()){ loadContestantsAdmin(); return; }
  var payload = {}; payload.id = id;
  apiPost("deleteContestant", payload).then(function(){ alert("SUCCESSFUL! Deleted"); loadContestantsAdmin(); });
}
function loadContestantsView(){
  if(isNotConnected()){ document.getElementById("contestView").innerHTML='<p>Demo: John Doe - CHAIRMAN</p>'; return; }
  api("getContestants").then(function(j){
    var l=j.data||[]; var h="";
    for(var i=0;i<l.length;i++){ h+='<div class="card"><img src="'+esc(l[i].img)+'" style="width:80px;height:80px;object-fit:cover;border-radius:12px"><br><b>'+esc(l[i].name)+'</b><br>'+esc(l[i].office)+'</div>'; }
    document.getElementById("contestView").innerHTML=h||"<p>No contestants.</p>";
  });
}
function loadCastVote(){
  if(isNotConnected()){ document.getElementById("castList").innerHTML='<p>Demo: John - CHAIRMAN</p>'; return; }
  api("getContestants").then(function(j){
    var l=j.data||[]; var h="";
    for(var i=0;i<l.length;i++){ h+='<div class="card"><b>'+esc(l[i].name)+'</b> - '+esc(l[i].office)+'<br><button class="btnGold" type="button" onclick="castVote(\''+l[i].id+'\',\''+esc(l[i].office)+'\')">✅ VOTE</button></div>'; }
    document.getElementById("castList").innerHTML=h||"<p>No contestants.</p>";
  });
}
function castVote(id,office){
  if(!confirm("Vote for "+office+"?")) return;
  if(isNotConnected()){ alert("SUCCESSFUL! Demo Vote Cast"); return; }
  var payload = {}; payload.id = id; payload.office = office; payload.pfa = currentUser.pfa;
  apiPost("castVote", payload).then(function(j){
    if(j.status==="already"){ alert("You already voted for "+office); return; }
    alert("SUCCESSFUL! Vote Cast");
  });
}
function loadResult(){
  if(isNotConnected()){ document.getElementById("resultList").innerHTML='<p>Demo: John - CHAIRMAN - 12 votes</p>'; return; }
  api("getContestants").then(function(j){
    var l=j.data||[]; var h='<table><tr><th>NAME</th><th>OFFICE</th><th>VOTES</th></tr>';
    for(var i=0;i<l.length;i++){ h+='<tr><td>'+esc(l[i].name)+'</td><td>'+esc(l[i].office)+'</td><td><b>'+esc(l[i].votes)+'</b></td></tr>'; }
    h+='</table>'; document.getElementById("resultList").innerHTML=h;
  });
}
window.addEventListener("load",function(){ goHome(); });