/* ==========================================================================
   LOGIC CHÍNH: KHOẢNG LẶNG • GÓC TÂM TƯ • BẢNG XẾP HẠNG • GÓC SẢN PHẨM
   ========================================================================== */

const STORAGE_KEYS = {
    PROFILE: "tttg_user_profile_v4",
    CONFESSIONS: "tttg_confessions_v4",
    REACTIONS: "tttg_reactions_v4"
};

let selectedMinutes = 15;
let remainingSeconds = 15 * 60;
let timerInterval = null;
let breathInterval = null;
let isRunning = false;
let isPreviewingMusic = false;
let isMuted = false;
let distractionCount = 0;
let selectedTrackId = MUSIC_TRACKS[0].id;
let currentPromptIdx = 0;

let selectedMood = CONFESSION_MOODS[0].id;
let isConfessPrivate = false;
let currentConfessFilter = "all";
let currentProductFilter = "all";

let remoteLeaderboard = [];
let remoteConfessions = [];

const isSupabaseEnabled = () => Boolean(SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey);

const navbar = document.getElementById("navbar");
const siteFooter = document.getElementById("site-footer");
const silenceIntro = document.getElementById("silence-intro");
const setupPanel = document.getElementById("setup-panel");
const focusBanner = document.getElementById("focus-banner");
const focusAudioBar = document.getElementById("focus-audio-bar");
const reflectionBox = document.getElementById("reflection-box");
const reflectionText = document.getElementById("reflection-text");
const distractionBadge = document.getElementById("distraction-badge");

const mascotWrap = document.getElementById("mascot-wrap");
const mascotSpeech = document.getElementById("mascot-speech");
const timerDisplay = document.getElementById("timer-display");
const breathGuide = document.getElementById("breath-guide");
const ringOuter = document.getElementById("ring-outer");
const ringInner = document.getElementById("ring-inner");

const customMinutesInput = document.getElementById("custom-minutes");
const musicGrid = document.getElementById("music-grid");
const previewMusicBtn = document.getElementById("preview-music-btn");
const volumeSlider = document.getElementById("volume-slider");
const volumePercent = document.getElementById("volume-percent");
const strictLockToggle = document.getElementById("strict-lock-toggle");
const playingTrackName = document.getElementById("playing-track-name");
const muteBtn = document.getElementById("mute-btn");
const startBtn = document.getElementById("start-btn");
const holdStopBtn = document.getElementById("hold-stop-btn");
const holdProgress = document.getElementById("hold-progress");

const distractionModal = document.getElementById("distraction-modal");
const distractionMsg = document.getElementById("distraction-msg");
const completeModal = document.getElementById("complete-modal");
const completeSummary = document.getElementById("complete-summary");
const completeReward = document.getElementById("complete-reward");

function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => el.classList.add("hidden"), 2600);
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

/* ==========================================================================
   1. HỒ SƠ NGƯỜI DÙNG (CHO BẢNG XẾP HẠNG)
   ========================================================================== */
function getUserProfile() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILE));
        if (saved && saved.id) return saved;
    } catch {}
    const profile = {
        id: "user-" + Math.random().toString(36).slice(2, 9),
        name: CUTE_ALIASES[Math.floor(Math.random() * CUTE_ALIASES.length)],
        avatar: CUTE_AVATARS[0],
        minutes: 0,
        sessions: 0,
        sprouts: 0
    };
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    return profile;
}

function saveUserProfile(profile) {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    renderProfileCard();
    renderLeaderboard();
}

function getRankTitle(minutes) {
    if (minutes >= 180) return "🌳 Khu Rừng Bình An";
    if (minutes >= 90) return "🌿 Cây Xanh Thấu Hiểu";
    if (minutes >= 30) return "🌱 Mầm Non An Yên";
    return "🌰 Hạt Giống Tĩnh Lặng";
}

function renderProfileCard() {
    const p = getUserProfile();
    document.getElementById("profile-avatar-btn").textContent = p.avatar;
    document.getElementById("profile-name-input").value = p.name;
    document.getElementById("user-rank-title").textContent = getRankTitle(p.minutes);
    document.getElementById("stat-minutes").textContent = p.minutes;
    document.getElementById("stat-sessions").textContent = p.sessions;
    document.getElementById("stat-sprouts").textContent = p.sprouts;
}

function cycleProfileAvatar() {
    const p = getUserProfile();
    const idx = (CUTE_AVATARS.indexOf(p.avatar) + 1) % CUTE_AVATARS.length;
    p.avatar = CUTE_AVATARS[idx];
    saveUserProfile(p);
    syncProfileToSupabase(p);
}

function saveProfileName() {
    const input = document.getElementById("profile-name-input");
    const name = input.value.trim();
    if (!name) {
        showToast("Hãy nhập một biệt danh dễ thương nhé!");
        return;
    }
    const p = getUserProfile();
    p.name = name;
    saveUserProfile(p);
    syncProfileToSupabase(p);
    showToast("Đã lưu biệt danh của cậu rồi nè 🌿");
}

/* ==========================================================================
   2. ĐIỀU HƯỚNG TAB CHÍNH
   ========================================================================== */
function switchMainTab(sectionId) {
    if (isRunning) {
        showToast("Đang trong Khoảng Lặng, hãy ở lại cùng Bé Mầm nhé 🌱");
        return;
    }
    document.querySelectorAll(".main-section").forEach(s => s.classList.remove("active"));
    document.getElementById(sectionId).classList.add("active");
    document.querySelectorAll(".nav-btn").forEach(b => {
        b.classList.toggle("active", b.dataset.tab === sectionId);
    });
    if (sectionId !== "silence-section" && isPreviewingMusic) {
        stopMusicPreview();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ==========================================================================
   3. MỤC 1 — CHẾ ĐỘ KHOẢNG LẶNG + BÉ MẦM
   ========================================================================== */
function setMascotState(state, message) {
    mascotWrap.setAttribute("data-state", state);
    if (message) mascotSpeech.textContent = message;
}

function formatClock(totalSec) {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (h > 0) return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function updateClockDisplay() {
    timerDisplay.textContent = formatClock(remainingSeconds);
}

function selectPresetTime(minutes, btnEl) {
    if (isRunning) return;
    selectedMinutes = minutes;
    remainingSeconds = minutes * 60;
    customMinutesInput.value = minutes;
    updateClockDisplay();
    document.querySelectorAll(".preset-times .chip-btn").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
}

customMinutesInput.addEventListener("input", () => {
    if (isRunning) return;
    let val = parseInt(customMinutesInput.value, 10);
    if (isNaN(val) || val < 1) val = 1;
    if (val > 180) val = 180;
    selectedMinutes = val;
    remainingSeconds = val * 60;
    updateClockDisplay();
    document.querySelectorAll(".preset-times .chip-btn").forEach(b => b.classList.remove("active"));
});

function renderMusicOptions() {
    musicGrid.innerHTML = MUSIC_TRACKS.map(track => `
        <button type="button" class="music-card ${track.id === selectedTrackId ? "selected" : ""}" onclick="selectMusicTrack('${track.id}')">
            <span class="music-icon">${track.icon}</span>
            <span class="music-info">
                <strong>${track.title}</strong>
                <span>${track.subtitle}</span>
            </span>
        </button>
    `).join("");
}

function getSelectedTrack() {
    return MUSIC_TRACKS.find(t => t.id === selectedTrackId) || MUSIC_TRACKS[0];
}

function selectMusicTrack(id) {
    selectedTrackId = id;
    renderMusicOptions();
    if (isPreviewingMusic) window.relaxAudio.play(getSelectedTrack());
}

function togglePreviewMusic() {
    if (isPreviewingMusic) {
        stopMusicPreview();
    } else {
        isPreviewingMusic = true;
        previewMusicBtn.textContent = "⏹ Dừng nghe thử";
        window.relaxAudio.setVolume(volumeSlider.value / 100);
        window.relaxAudio.play(getSelectedTrack());
    }
}

function stopMusicPreview() {
    isPreviewingMusic = false;
    previewMusicBtn.textContent = "🔊 Nghe thử";
    window.relaxAudio.stop();
}

volumeSlider.addEventListener("input", () => {
    const val = volumeSlider.value;
    volumePercent.textContent = `${val}%`;
    window.relaxAudio.setVolume(val / 100);
});

function startSilenceSession() {
    if (isRunning) return;
    let mins = parseInt(customMinutesInput.value, 10);
    if (isNaN(mins) || mins < 1) mins = 1;
    if (mins > 180) mins = 180;
    selectedMinutes = mins;
    remainingSeconds = mins * 60;

    isRunning = true;
    isPreviewingMusic = false;
    isMuted = false;
    distractionCount = 0;
    distractionBadge.textContent = "Xao nhãng: 0";
    muteBtn.textContent = "🔊 Tắt tiếng";

    document.body.classList.add("focus-mode");
    navbar.classList.add("hidden-nav");
    siteFooter.classList.add("hidden");
    silenceIntro.classList.add("hidden");
    setupPanel.classList.add("hidden");
    startBtn.classList.add("hidden");

    focusBanner.classList.remove("hidden");
    focusAudioBar.classList.remove("hidden");
    reflectionBox.classList.remove("hidden");
    holdStopBtn.classList.remove("hidden");
    ringOuter.classList.add("active");
    ringInner.classList.add("active");

    setMascotState("focus", "Thả lỏng vai và hít thở nhẹ nhàng cùng Bé Mầm nhé 🎧🌿");
    currentPromptIdx = Math.floor(Math.random() * REFLECTION_PROMPTS.length);
    reflectionText.textContent = REFLECTION_PROMPTS[currentPromptIdx];

    const track = getSelectedTrack();
    playingTrackName.textContent = `${track.icon} ${track.title}`;
    window.relaxAudio.setVolume(volumeSlider.value / 100);
    window.relaxAudio.play(track);

    if (strictLockToggle.checked) enterFullscreen();

    let inhaling = true;
    breathGuide.textContent = "Hít vào thật sâu...";
    breathInterval = setInterval(() => {
        inhaling = !inhaling;
        breathGuide.textContent = inhaling ? "Hít vào thật sâu..." : "Thở ra chậm rãi...";
    }, 4000);

    updateClockDisplay();
    timerInterval = setInterval(() => {
        remainingSeconds--;
        updateClockDisplay();
        if (remainingSeconds <= 0) finishSilenceSession(true);
    }, 1000);
}

function finishSilenceSession(completedNormally) {
    clearInterval(timerInterval);
    clearInterval(breathInterval);
    isRunning = false;

    window.relaxAudio.stop();
    exitFullscreen();

    document.body.classList.remove("focus-mode");
    navbar.classList.remove("hidden-nav");
    siteFooter.classList.remove("hidden");
    silenceIntro.classList.remove("hidden");
    setupPanel.classList.remove("hidden");
    startBtn.classList.remove("hidden");

    focusBanner.classList.add("hidden");
    focusAudioBar.classList.add("hidden");
    reflectionBox.classList.add("hidden");
    holdStopBtn.classList.add("hidden");
    distractionModal.classList.add("hidden");
    ringOuter.classList.remove("active");
    ringInner.classList.remove("active");

    breathGuide.textContent = "Sẵn sàng tĩnh tâm";
    remainingSeconds = selectedMinutes * 60;
    updateClockDisplay();

    if (completedNormally) {
        window.relaxAudio.playChime();
        const sproutsEarned = Math.max(1, Math.ceil(selectedMinutes / 5));
        const p = getUserProfile();
        p.minutes += selectedMinutes;
        p.sessions += 1;
        p.sprouts += sproutsEarned;
        saveUserProfile(p);
        syncProfileToSupabase(p);

        setMascotState("celebrate", "Giỏi quá đi! Cậu vừa ươm thêm mầm xanh cho tâm trí rồi đó ✨🌱");
        completeSummary.textContent = distractionCount === 0
            ? `Cậu đã hoàn thành trọn vẹn ${selectedMinutes} phút khoảng lặng không hề xao nhãng!`
            : `Cậu đã hoàn thành ${selectedMinutes} phút khoảng lặng (có ${distractionCount} lần lỡ xao nhãng). Mọi nỗ lực lắng nghe bản thân đều đáng quý!`;
        completeReward.textContent = `+${selectedMinutes} phút tĩnh lặng • +${sproutsEarned} Mầm Xanh 🌱`;
        completeModal.classList.remove("hidden");
    } else {
        setMascotState("idle", "Không sao đâu nè, khi nào sẵn sàng tụi mình thử lại nha 🌿");
    }
}

function toggleMuteDuringFocus() {
    isMuted = !isMuted;
    window.relaxAudio.setVolume(isMuted ? 0 : volumeSlider.value / 100);
    muteBtn.textContent = isMuted ? "🔇 Bật tiếng" : "🔊 Tắt tiếng";
}

function nextReflectionPrompt() {
    currentPromptIdx = (currentPromptIdx + 1) % REFLECTION_PROMPTS.length;
    reflectionText.textContent = REFLECTION_PROMPTS[currentPromptIdx];
}

// Giữ nút 3 giây để dừng sớm
let holdTimer = null;
let holdStart = 0;
const HOLD_MS = 3000;

function startHoldStop(e) {
    e.preventDefault();
    holdStart = Date.now();
    holdTimer = setInterval(() => {
        const elapsed = Date.now() - holdStart;
        holdProgress.style.width = `${Math.min(100, (elapsed / HOLD_MS) * 100)}%`;
        if (elapsed >= HOLD_MS) {
            cancelHoldStop();
            finishSilenceSession(false);
        }
    }, 30);
}
function cancelHoldStop() {
    clearInterval(holdTimer);
    holdTimer = null;
    holdProgress.style.width = "0%";
}
holdStopBtn.addEventListener("mousedown", startHoldStop);
holdStopBtn.addEventListener("touchstart", startHoldStop, { passive: false });
["mouseup", "mouseleave", "touchend", "touchcancel"].forEach(ev => holdStopBtn.addEventListener(ev, cancelHoldStop));

function enterFullscreen() {
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
}
function exitFullscreen() {
    if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
    }
}
function triggerDistraction(reason) {
    if (!isRunning || !strictLockToggle.checked) return;
    distractionCount++;
    distractionBadge.textContent = `Xao nhãng: ${distractionCount}`;
    distractionMsg.textContent = reason;
    setMascotState("distracted", "Hứ! Cậu vừa lén nhìn đi chỗ khác đúng không? 🥺");
    distractionModal.classList.remove("hidden");
    window.relaxAudio.pause();
}
function returnToSanctuary() {
    distractionModal.classList.add("hidden");
    if (isRunning) {
        if (strictLockToggle.checked) enterFullscreen();
        setMascotState("focus", "Chào mừng cậu quay lại! Hít thở nhẹ cùng Bé Mầm nhé 🌿");
        window.relaxAudio.resume();
    }
}

document.addEventListener("visibilitychange", () => {
    if (document.hidden && isRunning && strictLockToggle.checked) {
        triggerDistraction("Cậu vừa chuyển sang tab hoặc ứng dụng khác! Đừng để tiếng ồn kéo đi mất nhé, quay lại Khoảng Lặng nào.");
    }
});
document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && isRunning && strictLockToggle.checked) {
        triggerDistraction("Cậu vừa thoát chế độ toàn màn hình. Bấm nút bên dưới để quay lại không gian tĩnh lặng trọn vẹn nhé!");
    }
});
window.addEventListener("beforeunload", e => {
    if (isRunning && strictLockToggle.checked) {
        e.preventDefault();
        e.returnValue = "Cậu đang trong chế độ Khoảng Lặng. Chắc chắn muốn rời đi chứ?";
    }
});

function goToLeaderboardAfterComplete() {
    completeModal.classList.add("hidden");
    switchMainTab("leaderboard-section");
}
function goToConfessAfterComplete() {
    completeModal.classList.add("hidden");
    switchMainTab("confess-section");
    document.getElementById("confess-text").focus();
}

/* ==========================================================================
   4. MỤC 2 — GÓC TÂM TƯ KHÔNG PHÁN XÉT
   ========================================================================== */
function renderMoodSelector() {
    const wrap = document.getElementById("mood-selector");
    wrap.innerHTML = CONFESSION_MOODS.map(m => `
        <button type="button" class="mood-chip ${m.id === selectedMood ? "active" : ""}" style="background:${m.color}" onclick="selectConfessMood('${m.id}')">
            ${m.label}
        </button>
    `).join("");
}

function selectConfessMood(id) {
    selectedMood = id;
    renderMoodSelector();
}

function randomizeConfessIdentity() {
    const alias = CUTE_ALIASES[Math.floor(Math.random() * CUTE_ALIASES.length)];
    const ava = CUTE_AVATARS[Math.floor(Math.random() * CUTE_AVATARS.length)];
    document.getElementById("confess-alias").value = alias;
    document.getElementById("confess-avatar").textContent = ava;
}

function setConfessPrivacy(isPriv) {
    isConfessPrivate = isPriv;
    document.getElementById("scope-public-btn").classList.toggle("active", !isPriv);
    document.getElementById("scope-private-btn").classList.toggle("active", isPriv);
}

const confessTextarea = document.getElementById("confess-text");
confessTextarea.addEventListener("input", () => {
    document.getElementById("confess-char-count").textContent = confessTextarea.value.length;
});

function getLocalConfessions() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.CONFESSIONS) || "[]");
    } catch { return []; }
}

function getReactionsMap() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.REACTIONS) || "{}");
    } catch { return {}; }
}

function submitConfession() {
    const text = confessTextarea.value.trim();
    if (!text) {
        showToast("Hãy viết vài dòng tâm sự trước khi gửi nhé 💌");
        return;
    }
    const alias = document.getElementById("confess-alias").value.trim() || "Đám Mây Nhỏ";
    const avatar = document.getElementById("confess-avatar").textContent || "☁️";
    const nowStr = new Date().toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });

    const entry = {
        id: "c-" + Date.now(),
        alias,
        avatar,
        mood: selectedMood,
        text,
        time: nowStr,
        hugs: 1,
        listens: 1,
        warmths: 0,
        isPrivate: isConfessPrivate
    };

    const list = getLocalConfessions();
    list.unshift(entry);
    localStorage.setItem(STORAGE_KEYS.CONFESSIONS, JSON.stringify(list));

    if (!isConfessPrivate) {
        pushConfessionToSupabase(entry);
    }

    confessTextarea.value = "";
    document.getElementById("confess-char-count").textContent = "0";

    const comfort = BE_MAM_COMFORTS[Math.floor(Math.random() * BE_MAM_COMFORTS.length)];
    document.getElementById("comfort-reply-text").textContent = comfort;
    document.getElementById("comfort-reply").classList.remove("hidden");

    renderConfessions();
    showToast(isConfessPrivate ? "Đã cất giữ an toàn trong góc riêng của cậu 🔒" : "Đã gửi tâm tư lên Vườn Lắng Nghe 🌿");
}

function filterConfessions(filterId, btnEl) {
    currentConfessFilter = filterId;
    document.querySelectorAll("#confess-filter-bar .filter-btn").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    renderConfessions();
}

function getAllConfessionsMerged() {
    const localList = getLocalConfessions();
    const seen = new Set(localList.map(i => i.id));
    const merged = [...localList];
    const sourcePublic = remoteConfessions.length > 0 ? remoteConfessions : SEED_CONFESSIONS;
    sourcePublic.forEach(item => {
        if (!seen.has(item.id)) {
            merged.push(item);
            seen.add(item.id);
        }
    });
    return merged;
}

function reactConfession(id, type) {
    const reactions = getReactionsMap();
    const key = `${id}_${type}`;
    const already = Boolean(reactions[key]);
    reactions[key] = !already;
    localStorage.setItem(STORAGE_KEYS.REACTIONS, JSON.stringify(reactions));

    const localList = getLocalConfessions();
    const idx = localList.findIndex(c => c.id === id);
    if (idx !== -1) {
        localList[idx][type] = Math.max(0, (localList[idx][type] || 0) + (already ? -1 : 1));
        localStorage.setItem(STORAGE_KEYS.CONFESSIONS, JSON.stringify(localList));
    }

    renderConfessions();
    if (!already) {
        const messages = {
            hugs: "Đã gửi một cái ôm ấm áp 🫂",
            listens: "Cảm ơn cậu đã lắng nghe không phán xét 🌿",
            warmths: "Đã gửi thêm năng lượng dịu lành ✨"
        };
        showToast(messages[type]);
    }
}

function renderConfessions() {
    const wall = document.getElementById("confess-wall");
    const reactions = getReactionsMap();
    let list = getAllConfessionsMerged();

    if (currentConfessFilter === "mine-private") {
        list = list.filter(c => c.isPrivate);
    } else if (currentConfessFilter === "all") {
        list = list.filter(c => !c.isPrivate);
    } else {
        list = list.filter(c => !c.isPrivate && c.mood === currentConfessFilter);
    }

    if (list.length === 0) {
        wall.innerHTML = `<p style="grid-column:1/-1; text-align:center; color:var(--text-muted); padding:28px 0;">Chưa có tâm tư nào ở mục này. Cậu có thể là người đầu tiên sẻ chia nhé 🌱</p>`;
        return;
    }

    wall.innerHTML = list.map(c => {
        const moodObj = CONFESSION_MOODS.find(m => m.id === c.mood) || CONFESSION_MOODS[0];
        const isLocal = getLocalConfessions().some(lc => lc.id === c.id);
        const hDelta = !isLocal && reactions[`${c.id}_hugs`] ? 1 : 0;
        const lDelta = !isLocal && reactions[`${c.id}_listens`] ? 1 : 0;
        const wDelta = !isLocal && reactions[`${c.id}_warmths`] ? 1 : 0;

        return `
            <article class="confess-card">
                <div class="confess-card-head">
                    <div class="confess-author">
                        <span class="confess-author-ava">${escapeHtml(c.avatar || "☁️")}</span>
                        <div>
                            <strong>${escapeHtml(c.alias)}</strong>
                            <small>${escapeHtml(c.time)}</small>
                            ${c.isPrivate ? '<span class="private-tag">🔒 Chỉ mình cậu thấy</span>' : ''}
                        </div>
                    </div>
                    <span class="mood-badge" style="background:${moodObj.color}">${moodObj.label}</span>
                </div>
                <div class="confess-body">${escapeHtml(c.text)}</div>
                <div class="empathy-bar">
                    <button type="button" class="empathy-btn ${reactions[`${c.id}_hugs`] ? "reacted" : ""}" onclick="reactConfession('${c.id}', 'hugs')">
                        🫂 Ôm cậu (${(c.hugs || 0) + hDelta})
                    </button>
                    <button type="button" class="empathy-btn ${reactions[`${c.id}_listens`] ? "reacted" : ""}" onclick="reactConfession('${c.id}', 'listens')">
                        🌿 Mình nghe đây (${(c.listens || 0) + lDelta})
                    </button>
                    <button type="button" class="empathy-btn ${reactions[`${c.id}_warmths`] ? "reacted" : ""}" onclick="reactConfession('${c.id}', 'warmths')">
                        ✨ Thương lắm (${(c.warmths || 0) + wDelta})
                    </button>
                </div>
            </article>
        `;
    }).join("");
}

/* ==========================================================================
   5. MỤC 3 — BẢNG XẾP HẠNG
   ========================================================================== */
function getMergedLeaderboard() {
    const me = getUserProfile();
    const base = remoteLeaderboard.length > 0 ? [...remoteLeaderboard] : [...SEED_LEADERBOARD];
    const existingIdx = base.findIndex(u => u.id === me.id);
    const meRow = { ...me, isMe: true };
    if (existingIdx !== -1) base[existingIdx] = meRow;
    else base.push(meRow);

    base.sort((a, b) => (b.minutes - a.minutes) || (b.sessions - a.sessions));
    return base;
}

function renderLeaderboard() {
    const list = getMergedLeaderboard();
    const top3 = list.slice(0, 3);
    const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);

    const crowns = { 0: "👑 Hạng 1", 1: "🥈 Hạng 2", 2: "🥉 Hạng 3" };
    document.getElementById("podium-wrap").innerHTML = podiumOrder.map(user => {
        const realIdx = list.indexOf(user);
        return `
            <div class="podium-card rank-${realIdx + 1}">
                <div class="podium-crown">${crowns[realIdx]}</div>
                <div class="podium-ava">${escapeHtml(user.avatar || "🌱")}</div>
                <strong>${escapeHtml(user.name)} ${user.isMe ? "(Cậu)" : ""}</strong>
                <div class="podium-mins">${user.minutes} phút</div>
                <div class="podium-sub">${user.sessions} phiên • ${user.sprouts} mầm 🌱</div>
            </div>
        `;
    }).join("");

    document.getElementById("leaderboard-rows").innerHTML = list.map((user, idx) => `
        <div class="lb-row ${user.isMe ? "is-me" : ""}">
            <div class="lb-left">
                <span class="lb-rank">#${idx + 1}</span>
                <span class="lb-ava">${escapeHtml(user.avatar || "🌱")}</span>
                <div class="lb-name">
                    <strong>${escapeHtml(user.name)} ${user.isMe ? "(Cậu đó ✨)" : ""}</strong>
                    <small>${getRankTitle(user.minutes)}</small>
                </div>
            </div>
            <div class="lb-score">
                <strong>${user.minutes} phút</strong>
                <small>${user.sessions} phiên • ${user.sprouts} 🌱</small>
            </div>
        </div>
    `).join("");

    document.getElementById("sync-status-badge").textContent = isSupabaseEnabled()
        ? "☁️ Đồng bộ trực tuyến"
        : "💾 Lưu trên thiết bị";
}

/* ==========================================================================
   6. MỤC 4 — GÓC SẢN PHẨM KHÔNG GIỚI HẠN
   ========================================================================== */
function filterProducts(cat, btnEl) {
    currentProductFilter = cat;
    document.querySelectorAll("#products-section .filter-btn").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    renderProducts();
}

function renderProducts() {
    const grid = document.getElementById("products-grid");
    const items = currentProductFilter === "all"
        ? PROJECT_ITEMS
        : PROJECT_ITEMS.filter(i => i.category === currentProductFilter);

    if (items.length === 0) {
        grid.innerHTML = `<p style="grid-column:1/-1; text-align:center; color:var(--text-muted); padding:24px 0;">Chưa có sản phẩm trong mục này.</p>`;
        return;
    }

    grid.innerHTML = items.map(item => {
        if (item.category === "video") {
            return `
                <article class="product-card">
                    <div class="card-media video-media">
                        <iframe src="https://www.youtube.com/embed/${item.youtubeId}" title="${escapeHtml(item.title)}" allowfullscreen loading="lazy"></iframe>
                    </div>
                    <div class="card-body">
                        <span class="card-badge">${item.badge}</span>
                        <h3>${item.title}</h3>
                        <p>${item.excerpt}</p>
                    </div>
                </article>
            `;
        }
        if (item.category === "post") {
            return `
                <article class="product-card">
                    <div class="card-media post-emoji-cover" style="background:${item.colorTheme || '#EAF4EC'}" onclick="openArticle('${item.id}')">
                        <span>${item.coverEmoji || '📝'}</span>
                    </div>
                    <div class="card-body">
                        <span class="card-badge">${item.badge}</span>
                        <h3>${item.title}</h3>
                        <p>${item.excerpt}</p>
                        <button type="button" class="card-action" onclick="openArticle('${item.id}')">Đọc bài viết →</button>
                    </div>
                </article>
            `;
        }
        return `
            <article class="product-card">
                <div class="card-media" onclick="openLightbox('${item.id}')">
                    <img src="${item.image}" alt="${escapeHtml(item.title)}" loading="lazy">
                </div>
                <div class="card-body">
                    <span class="card-badge">${item.badge}</span>
                    <h3>${item.title}</h3>
                    <p>${item.excerpt}</p>
                    <button type="button" class="card-action" onclick="openLightbox('${item.id}')">Xem rõ ấn phẩm 🔍</button>
                </div>
            </article>
        `;
    }).join("");
}

function openArticle(id) {
    const item = PROJECT_ITEMS.find(i => i.id === id);
    if (!item) return;
    document.getElementById("article-badge").textContent = item.badge;
    document.getElementById("article-title").textContent = item.title;
    document.getElementById("article-date").textContent = item.date || "";
    document.getElementById("article-body").innerHTML = item.content;
    document.getElementById("article-modal").classList.remove("hidden");
}

function openLightbox(id) {
    const item = PROJECT_ITEMS.find(i => i.id === id);
    if (!item) return;
    document.getElementById("lightbox-badge").textContent = item.badge;
    document.getElementById("lightbox-title").textContent = item.title;
    document.getElementById("lightbox-img").src = item.image;
    document.getElementById("lightbox-desc").textContent = item.excerpt;
    const dl = document.getElementById("lightbox-download");
    if (item.downloadUrl) {
        dl.href = item.downloadUrl;
        dl.classList.remove("hidden");
    } else {
        dl.classList.add("hidden");
    }
    document.getElementById("lightbox-modal").classList.remove("hidden");
}

function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
}
function closeModalOnBackdrop(e, id) {
    if (e.target.id === id) closeModal(id);
}

/* ==========================================================================
   7. ĐỒNG BỘ SUPABASE TÙY CHỌN (CHỈ CHẠY KHI BẠN ĐIỀN KEY TRONG data.js)
   ========================================================================== */
async function loadFromSupabase() {
    if (!isSupabaseEnabled()) return;
    const headers = {
        apikey: SUPABASE_CONFIG.anonKey,
        Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`
    };
    try {
        const [lbRes, cfRes] = await Promise.all([
            fetch(`${SUPABASE_CONFIG.url}/rest/v1/leaderboard?select=*&order=minutes.desc&limit=50`, { headers }),
            fetch(`${SUPABASE_CONFIG.url}/rest/v1/confessions?select=*&order=created_at.desc&limit=50`, { headers })
        ]);
        if (lbRes.ok) {
            remoteLeaderboard = await lbRes.json();
            renderLeaderboard();
        }
        if (cfRes.ok) {
            remoteConfessions = await cfRes.json();
            renderConfessions();
        }
    } catch (e) {
        console.warn("Supabase sync skipped:", e);
    }
}

async function syncProfileToSupabase(profile) {
    if (!isSupabaseEnabled()) return;
    try {
        await fetch(`${SUPABASE_CONFIG.url}/rest/v1/leaderboard`, {
            method: "POST",
            headers: {
                apikey: SUPABASE_CONFIG.anonKey,
                Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
                "Content-Type": "application/json",
                Prefer: "resolution=merge-duplicates"
            },
            body: JSON.stringify({
                id: profile.id,
                name: profile.name,
                avatar: profile.avatar,
                minutes: profile.minutes,
                sessions: profile.sessions,
                sprouts: profile.sprouts
            })
        });
    } catch {}
}

async function pushConfessionToSupabase(entry) {
    if (!isSupabaseEnabled()) return;
    try {
        await fetch(`${SUPABASE_CONFIG.url}/rest/v1/confessions`, {
            method: "POST",
            headers: {
                apikey: SUPABASE_CONFIG.anonKey,
                Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: entry.id,
                alias: entry.alias,
                avatar: entry.avatar,
                mood: entry.mood,
                text: entry.text,
                time: entry.time,
                hugs: entry.hugs,
                listens: entry.listens,
                warmths: entry.warmths
            })
        });
    } catch {}
}

// KHỞI CHẠY BAN ĐẦU
renderMusicOptions();
updateClockDisplay();
renderMoodSelector();
renderConfessions();
renderProfileCard();
renderLeaderboard();
renderProducts();
loadFromSupabase();
