let selectedFile = null;
let chats = JSON.parse(localStorage.getItem("chats")) || [];
let currentChatId = null;


/* ================= INIT ================= */
document.addEventListener("DOMContentLoaded", function () {

    renderChatList();

    const fileInput = document.getElementById("fileInput");

    if (fileInput) {
        fileInput.addEventListener("change", function () {

            let file = this.files[0];
            if (!file) return;

            selectedFile = file;

            document.getElementById("preview").innerHTML =
                `<div class="preview-box">
                    <img src="${URL.createObjectURL(file)}">
                </div>`;

            document.getElementById("msg").focus();
        });
    }

    const input = document.getElementById("msg");
    if (input) {
        input.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();
                window.sendMessage();
            }
        });
    }
});


/* ================= FILE ================= */
function openFile() {
    document.getElementById("fileInput").click();
}


/* ================= SEND ================= */
window.sendMessage = function () {

    const input = document.getElementById("msg");
    const box = document.getElementById("chatBox");

    if (!input || !box) return;

    const msg = input.value.trim();

    if (msg === "" && !selectedFile) return;

    if (!currentChatId) {
        createFreshChat();
    }

    let chat = chats.find(c => c.id === currentChatId);
    if (!chat) return;

    /* TEXT */
    if (msg !== "") {
        box.innerHTML += `<div class="user">${msg}</div>`;
        chat.messages.push({ type: "user", text: msg });
    }

    /* IMAGE (USER RIGHT SIDE FIX) */
    if (selectedFile) {

        let imgUrl = URL.createObjectURL(selectedFile);

        box.innerHTML += `
        <div class="user">
            <img src="${imgUrl}" class="chat-img">
        </div>
        `;

        chat.messages.push({ type: "user-image", text: imgUrl });

        selectedFile = null;
        document.getElementById("preview").innerHTML = "";
        document.getElementById("fileInput").value = "";
    }

    input.value = "";

        /* ================= AI REPLY ================= */
    setTimeout(() => {

        if (!currentChatId) return;

        let chat = chats.find(c => c.id === currentChatId);
        if (!chat) return;

        const box = document.getElementById("chatBox");

        let aiReply = "AI: " + msg;

        box.innerHTML += `<div class="ai">${aiReply}</div>`;

        chat.messages.push({ type: "ai", text: aiReply });

        saveChats();
        renderChatList();

    }, 500);
};


/* ================= NEW CHAT ================= */
function startNewChat() {
    currentChatId = null;
    document.getElementById("chatBox").innerHTML = "";
    document.getElementById("msg").value = "";
    document.getElementById("preview").innerHTML = "";
    selectedFile = null;
}


/* ================= CREATE CHAT ================= */
function createFreshChat() {

    let chat = {
        id: Date.now(),
        title: "New Chat",
        messages: [],
        pinned: false,
        archived: false
    };

    chats.unshift(chat);

    currentChatId = chat.id;

    saveChats();
    renderChatList();
}


/* ================= SAVE ================= */
function saveChats() {
    localStorage.setItem("chats", JSON.stringify(chats));
    localStorage.setItem("currentChatId", currentChatId);
}


/* ================= RENDER ================= */
function renderChatList() {

    let list = document.getElementById("chatList");
    if (!list) return;

    list.innerHTML = "";

    // 🔥 PIN SORT (TOP)
    let sortedChats = [...chats].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

    sortedChats.forEach(chat => {

        // 🔥 ARCHIVED HIDE
        if (chat.archived) return;

        let div = document.createElement("div");
        div.className = "chat-item";

        div.innerHTML = `
            <span class="chat-title" onclick="openChat(${chat.id})">
                ${chat.title}
            </span>

            <div class="menu-wrapper">

                <span class="dots" onclick="toggleMenu(event, ${chat.id})">
                    ⋮
                </span>

                <div class="dropdown" id="menu-${chat.id}">

                    <div class="dropdown-header">
                        <span>Menu</span>
                        <span class="close-x" onclick="closeMenu(event, ${chat.id})">✖</span>
                    </div>

                    <button onclick="shareChat(event, ${chat.id})">🔗 Share</button>

                    <button onclick="archiveChat(event, ${chat.id})">📦 Archive</button>

                    <button onclick="pinChat(event, ${chat.id})">📌 Pin</button>

                    <hr>

                    <button onclick="renameChat(event, ${chat.id})">✏️ Rename</button>

                    <button onclick="deleteChat(event, ${chat.id})">🗑️ Delete</button>

                </div>
            </div>
        `;

        list.appendChild(div);
    });
}


/* ================= OPEN CHAT ================= */
function openChat(id) {

    let chat = chats.find(c => c.id === id);
    if (!chat) return;

    currentChatId = id;
    saveChats();

    let box = document.getElementById("chatBox");
    box.innerHTML = "";

    chat.messages.forEach(m => {

        if (m.type === "user-image") {
            box.innerHTML += `
            <div class="user">
                <img src="${m.text}" class="chat-img">
            </div>`;
        } else {
            box.innerHTML += `<div class="${m.type}">${m.text}</div>`;
        }
    });
}


/* ================= MENU ================= */
function toggleMenu(e, id) {
    e.stopPropagation();

    document.querySelectorAll(".dropdown").forEach(d => {
        d.style.display = "none";
    });

    let menu = document.getElementById("menu-" + id);
    if (!menu) return;

    // toggle (IMPORTANT FIX)
    if (menu.style.display === "block") {
        menu.style.display = "none";
    } else {
        menu.style.display = "block";
    }
}

function closeMenu(e, id){
    e.stopPropagation();
    let menu = document.getElementById("menu-" + id);
    if (menu) menu.style.display = "none";
}


/* ================= SIDEBAR ================= */
function toggleSidebar() {
    let sb = document.getElementById("sidebar");
    let menu = document.getElementById("menuBtn");

    if (!sb || !menu) return;

    sb.classList.toggle("open");
    menu.style.display = sb.classList.contains("open") ? "none" : "block";
}

function closeSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("menuBtn").style.display = "block";
}


/* ================= HISTORY ================= */
function toggleHistory() {
    let wrapper = document.getElementById("chatHistoryWrapper");
    let arrow = document.getElementById("historyArrow");

    if (!wrapper || !arrow) return;

    if (wrapper.style.display === "none") {
        wrapper.style.display = "block";
        arrow.innerText = "▾";
    } else {
        wrapper.style.display = "none";
        arrow.innerText = "▸";
    }
}


/* ================= SETTINGS ================= */
function toggleSettingsMenu() {
    let m = document.getElementById("settingsMenu");
    if (!m) return;

    m.style.display = (m.style.display === "flex") ? "none" : "flex";
}

function shareChat(e, id){
    e.stopPropagation();
    alert("Share chat: " + id);
}

function archiveChat(e, id){
    e.stopPropagation();

    let chat = chats.find(c => c.id === id);
    if (!chat) return;

    chat.archived = true;
    saveChats();
    renderChatList();
}

function pinChat(e, id){
    e.stopPropagation();

    let chat = chats.find(c => c.id === id);
    if (!chat) return;

    chat.pinned = !chat.pinned;
    saveChats();
    renderChatList();
}

function renameChat(e, id){
    e.stopPropagation();

    let chat = chats.find(c => c.id === id);
    if (!chat) return;

    let newName = prompt("Rename chat:", chat.title);
    if (!newName) return;

    chat.title = newName;
    saveChats();
    renderChatList();
}

function deleteChat(e, id){
    e.stopPropagation();

    chats = chats.filter(c => c.id !== id);
    saveChats();
    renderChatList();
}

/* ===================== */
/* SETTINGS MENU FIX */
/* ===================== */

function toggleSettingsMenu() {
    let menu = document.getElementById("settingsMenu");
    if (!menu) return;

    menu.style.display = (menu.style.display === "block") ? "none" : "block";
}

/* DARK MODE */
function toggleTheme() {
    document.body.classList.toggle("lightMode");

    // optional save
    if (document.body.classList.contains("lightMode")) {
        localStorage.setItem("theme", "light");
    } else {
        localStorage.setItem("theme", "dark");
    }
}

/* LOGOUT */
function logout() {
    localStorage.removeItem("loggedIn");
    localStorage.removeItem("currentChatId");

    // force redirect + no back issue
    window.location.href = "/login";
}

/* HELP */
function showHelp() {
    alert("Help coming soon 🚀");
}

/* auto load theme */
document.addEventListener("DOMContentLoaded", () => {
    let theme = localStorage.getItem("theme");

    if (theme === "light") {
        document.body.classList.add("lightMode");
    }
});

function loginSuccess() {
    localStorage.setItem("loggedIn", "true");

    // proper route use karo
    window.location.href = "/app";
}

document.addEventListener("DOMContentLoaded", function () {
    fetch("/app")
    .then(res => {
        if (res.redirected) {
            window.location.href = "/login";
        }
    });
});

function toggleProfileMenu() {
    let menu = document.getElementById("profileMenu");

    if (!menu) return;

    if (menu.style.display === "flex") {
        menu.style.display = "none";
    } else {
        menu.style.display = "flex";
    }
}

let recognition;
let isRecording = false;

function startVoice() {

    const indicator = document.getElementById("voiceIndicator");

    if (!indicator) {
        console.log("Voice UI missing");
        return;
    }

    // Speech API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Browser mic support nahi hai");
        return;
    }

    recognition = new SpeechRecognition();
    recognition.lang = "en-US";

    recognition.start();

    isRecording = true;
    indicator.classList.remove("voice-hidden");
    indicator.classList.add("voice-active");

    recognition.onresult = function(event) {

        let text = event.results[0][0].transcript;

        document.getElementById("msg").value = text;
    };

    recognition.onerror = function() {
        stopVoice();
    };

    recognition.onend = function() {
        stopVoice();
    };
}

function stopVoice() {
    isRecording = false;

    const indicator = document.getElementById("voiceIndicator");

    if (indicator) {
        indicator.classList.add("voice-hidden");
        indicator.classList.remove("voice-active");
    }
}

function openSubscription(){
    alert("Subscription feature coming soon 🚀");
}

function uploadDP(file){
    let reader = new FileReader();

    reader.onload = function(){
        profile.dp = reader.result;
        localStorage.setItem("profile", JSON.stringify(profile));
    }

    reader.readAsDataURL(file);
}

function hideAllPages(){

    document.querySelectorAll(".page").forEach(p=>{
        p.classList.remove("active");
    });
}

/* PROFILE */
window.openProfile = function(){

    hideAllPages();

    document.getElementById("chatBox").style.display = "none";

    document.getElementById("profilePage").style.display = "flex";

    loadProfileUI();
};

window.addAccount = function(){

    hideAllPages();

    document.getElementById("chatBox").style.display = "none";

    document.getElementById("accountPage").style.display = "flex";

    loadAccounts();
};

window.openPersonalization = function(){

    hideAllPages();

    document.getElementById("chatBox").style.display = "none";

    document.getElementById("personalPage").style.display = "flex";

    loadProfileUI();
};

/* CLOSE */
function closePages(){

    let p1 = document.getElementById("profilePage");
    let p2 = document.getElementById("accountPage");
    let p3 = document.getElementById("personalPage");

    if(p1){
        p1.style.display = "none";
        p1.classList.add("hidden");
    }

    if(p2){
        p2.style.display = "none";
        p2.classList.add("hidden");
    }

    if(p3){
        p3.style.display = "none";
        p3.classList.add("hidden");
    }

    let chat = document.getElementById("chatBox");
    if(chat){
        chat.style.display = "block";
    }
}

function loadProfileUI(){

    let saved = JSON.parse(localStorage.getItem("profile")) || {};

    let name = saved.name || "Guest User";
    let username = saved.username || name.toLowerCase().replace(/\s/g, "") + Math.floor(Math.random()*1000);

    let dp = saved.dp || "https://i.pravatar.cc/150?img=" + Math.floor(Math.random()*10);

    document.getElementById("profileName").innerText = name;
    document.getElementById("profileUsername").innerText = "@" + username;
    document.getElementById("profileDP").src = dp;

    // 🔥 NEW (important)
    let preview = document.getElementById("currentDP");
    if(preview) preview.src = dp;

    // 🔥 DP preview auto create (agar exist nahi hai)
let dpImg = document.getElementById("currentDP");

if (!dpImg) {
    let img = document.createElement("img");
    img.id = "currentDP";
    img.className = "dpPreview";

    // Profile Picture text ke niche insert kare
    let text = document.querySelector("#personalPage p");
    if (text) {
        text.insertAdjacentElement("afterend", img);
    }
}

// 🔥 DP set karo
document.getElementById("currentDP").src = dp;

    let n = document.getElementById("newName");
    let u = document.getElementById("newUsername");

    if(n) n.value = name;
    if(u) u.value = username;
}

let accounts = JSON.parse(localStorage.getItem("accounts")) || [];

function saveAccount(){

    let email = document.getElementById("accEmail").value;
    let pass = document.getElementById("accPassword").value;

    if(!email) return;

    accounts.push({email, pass});
    localStorage.setItem("accounts", JSON.stringify(accounts));

    loadAccounts();
}

function loadAccounts(){

    let list = document.getElementById("accountList");
    list.innerHTML = "";

    accounts.forEach(a=>{
        list.innerHTML += `<p>📧 ${a.email}</p>`;
    });
}

function saveProfile(){

    let name = document.getElementById("newName").value;
    let username = document.getElementById("newUsername").value;

    let profile = JSON.parse(localStorage.getItem("profile")) || {};

    if(name) profile.name = name;
    if(username) profile.username = username;

    localStorage.setItem("profile", JSON.stringify(profile));

    alert("Profile Saved ✅");

    loadProfileUI();
}

function chooseDP(){

    let input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = function(e){

        let file = e.target.files[0];
        if(!file) return;

        let reader = new FileReader();

        reader.onload = function(){
    let profile = JSON.parse(localStorage.getItem("profile")) || {};
    profile.dp = reader.result;

    localStorage.setItem("profile", JSON.stringify(profile));

    // 🔥 instant update
    let dpImg = document.getElementById("currentDP");
if (dpImg) dpImg.src = reader.result;

    loadProfileUI();
};

        reader.readAsDataURL(file);
    };

    input.click();
}

function suggestDP(){

    let box = document.getElementById("dpSuggest");

    // 👉 toggle (same button open/close)
    if(box.innerHTML !== ""){
        box.innerHTML = "";   // close
        return;
    }

    let suggestions = [
        "https://i.pravatar.cc/150?img=11",
        "https://i.pravatar.cc/150?img=12",
        "https://i.pravatar.cc/150?img=13",
        "https://i.pravatar.cc/150?img=14"
    ];

    box.innerHTML = "";

    suggestions.forEach(url=>{
        box.innerHTML += `
        <img src="${url}" 
        onclick="selectDP('${url}')" 
        style="width:60px;margin:6px;border-radius:50%;cursor:pointer">
        `;
    });
}

function selectDP(url){

    let profile = JSON.parse(localStorage.getItem("profile")) || {};
    profile.dp = url;

    localStorage.setItem("profile", JSON.stringify(profile));

    // 🔥 instant preview update
   let dpImg = document.getElementById("currentDP");
if (dpImg) dpImg.src = url;

    loadProfileUI();
}

function googleLogin(){
    alert("Google login coming soon");
}

function appleLogin(){
    alert("Apple login coming soon");
}

function facebookLogin(){
    alert("Facebook login coming soon");
}

window.onload = function(){

    // ❌ hidden remove (conflict tha)
    
    // ✅ sab pages properly hide
    document.getElementById("profilePage").style.display = "none";
    document.getElementById("accountPage").style.display = "none";
    document.getElementById("personalPage").style.display = "none";

    // ✅ chat visible
    let chatBox = document.getElementById("chatBox");
    if(chatBox){
        chatBox.style.display = "block";
    }

};

window.openProfile = openProfile;
window.addAccount = addAccount;
window.openPersonalization = openPersonalization;