const STORAGE_KEY = "past_life_timeline_state_v1";
const cards = Array.from(document.querySelectorAll(".event-card"));
const toastEl = document.getElementById("toast");
const saveBtn = document.getElementById("saveBtn");
const menuBtn = document.getElementById("menuBtn");
const dropdownMenu = document.getElementById("dropdownMenu");
const expandAllBtn = document.getElementById("expandAllBtn");
const collapseAllBtn = document.getElementById("collapseAllBtn");
const resetBtn = document.getElementById("resetBtn");

let toastTimer = null;

/**
 * 顯示底部輕量提示文字
 * @param {string} message - 要顯示的訊息
 */
function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastEl.classList.remove("is-visible");
    }, 1800);
}

/**
 * 觸發打勾圖示的彈跳動畫
 * @param {HTMLElement} card - 卡片元素
 */
function triggerCheckPop(card) {
    const checkIcon = card.querySelector(".card-check");
    if (!checkIcon) return;
    checkIcon.classList.remove("is-popping");
    // 強制瀏覽器重新計算樣式，確保連續點擊也能重複觸發動畫
    void checkIcon.offsetWidth;
    checkIcon.classList.add("is-popping");
}

/**
 * 設定單張卡片的展開／選取狀態
 * @param {HTMLElement} card - 卡片元素
 * @param {boolean} isActive - 是否為選取狀態
 * @param {boolean} withAnimation - 是否播放打勾彈跳動畫
 */
function setCardState(card, isActive, withAnimation = true) {
    card.classList.toggle("is-active", isActive);
    card.setAttribute("aria-expanded", String(isActive));
    if (withAnimation) {
        triggerCheckPop(card);
    }
}

/**
 * 切換卡片狀態（點擊或按 Enter/Space 時呼叫）
 * @param {HTMLElement} card - 卡片元素
 */
function toggleCard(card) {
    const nextState = !card.classList.contains("is-active");
    setCardState(card, nextState, true);
}

// 綁定卡片點擊與鍵盤事件
cards.forEach((card) => {
    card.addEventListener("click", () => toggleCard(card));
    card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleCard(card);
        }
    });
});

// Save 按鈕：將目前卡片狀態存入 localStorage
if (saveBtn) {
    saveBtn.addEventListener("click", () => {
        try {
            const state = {};
            cards.forEach((card) => {
                state[card.dataset.id] = card.classList.contains("is-active");
            });
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            showToast("狀態已暫存");
        } catch (err) {
            showToast("目前環境無法使用暫存功能");
        }
    });
}

// 載入先前暫存的狀態（如果有的話）
function loadSavedState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const state = JSON.parse(raw);
        cards.forEach((card) => {
            if (Object.prototype.hasOwnProperty.call(state, card.dataset.id)) {
                setCardState(card, Boolean(state[card.dataset.id]), false);
            }
        });
    } catch (err) {
        // 忽略讀取錯誤，維持預設狀態
    }
}

// 頂部展示用小圖示點擊提示
document.querySelectorAll("[data-toast]").forEach((btn) => {
    btn.addEventListener("click", () => {
        showToast(btn.dataset.toast);
    });
});

// 右上角選單開關（加上空值檢查，避免移除 dropdownMenu 時報錯）
function closeMenu() {
    if (!dropdownMenu || !menuBtn) return;
    dropdownMenu.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
}

if (menuBtn && dropdownMenu) {
    menuBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        const willOpen = !dropdownMenu.classList.contains("is-open");
        dropdownMenu.classList.toggle("is-open", willOpen);
        menuBtn.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("click", (event) => {
        if (!dropdownMenu.contains(event.target) && event.target !== menuBtn) {
            closeMenu();
        }
    });
}

// 選單動作：全部展開
if (expandAllBtn) {
    expandAllBtn.addEventListener("click", () => {
        cards.forEach((card) => setCardState(card, true, true));
        closeMenu();
        showToast("已全部展開");
    });
}

// 選單動作：全部收合
if (collapseAllBtn) {
    collapseAllBtn.addEventListener("click", () => {
        cards.forEach((card) => setCardState(card, false, false));
        closeMenu();
        showToast("已全部收合");
    });
}

// 選單動作：重設預設狀態（全部收合）
if (resetBtn) {
    resetBtn.addEventListener("click", () => {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (err) {
            // 忽略錯誤
        }
        cards.forEach((card) => {
            setCardState(card, false, false);
        });
        closeMenu();
        showToast("已重設為預設狀態");
    });
}

// 初始化讀取暫存狀態
loadSavedState();
