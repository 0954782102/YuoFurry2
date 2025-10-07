// script.js — логіка інтерфейсу YouFurry

// УВАГА: Не вставляй публічно реальний YouTube API ключ у код клієнта!
// Для реальних даних використовуй проксі-сервер (Node.js або PHP)
const YOUTUBE_API_KEY = "AIzaSyBVqXcayVNDN63l4WpH2HOrTfAqzh3DTXo"; // тільки для локального тесту

document.addEventListener("DOMContentLoaded", () => {
  // ---------- ЕЛЕМЕНТИ ----------
  const overlay = document.getElementById("modal-overlay");
  const consentModal = document.getElementById("consentModal");
  const warningModal = document.getElementById("warningModal");
  const authModal = document.getElementById("authModal");
  const videosContainer = document.getElementById("videos");
  const sideSuggestions = document.getElementById("side-suggestions");

  const consentAccept = document.getElementById("consentAccept");
  const consentDecline = document.getElementById("consentDecline");
  const warningClose = document.getElementById("warningClose");
  const authLater = document.getElementById("authLater");

  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.getElementById("searchBtn");

  // ---------- ПЕРШИЙ ЗАПУСК ----------
  const seenOnboard = localStorage.getItem("youfurry_onboard_v1");
  if (!seenOnboard) {
    showModal(consentModal);
  } else {
    loadSampleVideos();
  }

  // ---------- МОДАЛКИ ----------
  consentAccept.addEventListener("click", () => {
    hideModal(consentModal);
    setTimeout(() => showModal(warningModal), 250);
  });
  consentDecline.addEventListener("click", () => {
    hideModal(consentModal);
    localStorage.setItem("youfurry_onboard_v1", "declined");
    loadSampleVideos(true);
  });
  warningClose.addEventListener("click", () => {
    hideModal(warningModal);
    setTimeout(() => showModal(authModal), 250);
  });
  document.getElementById("btn-register").addEventListener("click", demoRegister);
  document.getElementById("btn-login").addEventListener("click", demoRegister);
  authLater.addEventListener("click", () => {
    localStorage.setItem("youfurry_onboard_v1", "accepted");
    hideModal(authModal);
    hideModal(overlay);
    loadSampleVideos();
  });

  function demoRegister() {
    const name = prompt("Демонстрація входу: введіть ім’я");
    if (name) {
      localStorage.setItem("youfurry_user", name);
      localStorage.setItem("youfurry_onboard_v1", "accepted");
      hideModal(authModal);
      hideModal(overlay);
      loadSampleVideos();
      showToast(`Вітаємо, ${name}!`);
    }
  }

  // ---------- ПОШУК ----------
  searchBtn.addEventListener("click", () => doSearch(searchInput.value.trim()));
  searchInput.addEventListener("keydown", e => {
    if (e.key === "Enter") doSearch(searchInput.value.trim());
  });
  document.getElementById("btn-refresh").addEventListener("click", () => loadSampleVideos(true));

  // ---------- ВЕРХНІ КНОПКИ ----------
  const navButtons = document.querySelectorAll('.top-actions .icon-btn');
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const where = btn.dataset.where;
      navButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      handleNavigation(where);
    });
  });

  function handleNavigation(section) {
    videosContainer.innerHTML = "";
    switch (section) {
      case "home":
        showToast("Головна — рекомендації");
        loadSampleVideos();
        break;
      case "explore":
        showToast("Дослідження нових відео");
        renderVideos(generateMockVideos(9).map(v => ({...v, title: "🔥 " + v.title})));
        break;
      case "subscriptions":
        showToast("Підписки");
        videosContainer.innerHTML = `<div class="card"><div class="thumb">Поки що ви не маєте підписок 🙃</div></div>`;
        break;
      case "library":
        showToast("Бібліотека");
        videosContainer.innerHTML = `<div class="card"><div class="thumb">Ваша бібліотека поки порожня 📚</div></div>`;
        break;
      default:
        showToast("Невідома секція");
    }
  }

  // ---------- МОДАЛИ ----------
  function showModal(modal) {
    overlay.classList.remove("hidden");
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }
  function hideModal(modal) {
    modal.classList.add("hidden");
    const anyOpen = ![consentModal, warningModal, authModal].every(m => m.classList.contains("hidden"));
    if (!anyOpen) {
      overlay.classList.add("hidden");
      document.body.style.overflow = "";
    }
  }

  // ---------- ВІДЕО ----------
  function loadSampleVideos(forceRefresh = false) {
    videosContainer.innerHTML = "";
    sideSuggestions.innerHTML = "";
    const demo = generateMockVideos(12);
    renderVideos(demo);
    renderSideSuggestions(demo.slice(0, 5));
    if (forceRefresh) showToast("Оновлено рекомендації");
  }

  function generateMockVideos(n) {
    const topics = ["Музика", "Технології", "Геймінг", "Подорожі", "Рецепти", "DIY", "Комедія", "Освіта"];
    const out = [];
    for (let i = 1; i <= n; i++) {
      out.push({
        id: "vid" + i,
        title: `${topics[i % topics.length]} — Класне відео #${i}`,
        author: `Канал ${String.fromCharCode(65 + (i % 26))}`,
        views: Math.floor(Math.random() * 9000) + 1000,
        duration: `${Math.floor(Math.random() * 20) + 1}:` + (Math.random() * 60 | 0).toString().padStart(2, "0"),
      });
    }
    return out;
  }

  function renderVideos(list) {
    list.forEach(v => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <div class="thumb" data-id="${v.id}">
          <div style="text-align:center">
            <div style="font-size:13px;color:rgba(255,255,255,0.85)">${v.duration}</div>
            <div style="margin-top:8px">${v.title}</div>
          </div>
        </div>
        <div class="meta">
          <div class="avatar"></div>
          <div>
            <div class="title">${v.title}</div>
            <div class="sub">${v.author} • ${v.views.toLocaleString()} переглядів</div>
          </div>
        </div>
      `;
      videosContainer.appendChild(card);
      card.querySelector(".thumb").addEventListener("click", () => openVideoPlayer(v));
    });
  }

  function renderSideSuggestions(list) {
    list.forEach(v => {
      const li = document.createElement("li");
      li.textContent = `${v.title} — ${v.author}`;
      sideSuggestions.appendChild(li);
    });
  }

  // ---------- ПОШУК ----------
  function doSearch(query) {
    if (!query) return showToast("Введіть запит для пошуку");
    const all = generateMockVideos(30);
    const filtered = all.filter(v => v.title.toLowerCase().includes(query.toLowerCase()));
    videosContainer.innerHTML = "";
    if (filtered.length === 0) {
      videosContainer.innerHTML = `<div class="card"><div class="thumb">Нічого не знайдено 😢</div></div>`;
    } else {
      renderVideos(filtered.slice(0, 24));
    }
    showToast(`Результати пошуку: ${filtered.length}`);
  }

  // ---------- КАТЕГОРІЇ ----------
  const categoryButtons = document.querySelectorAll('.category-btn');
  categoryButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      categoryButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const category = btn.dataset.category || btn.textContent.trim();
      handleCategory(category);
    });
  });

  function handleCategory(category) {
    videosContainer.innerHTML = "";
    showToast(`Завантаження: ${category}`);
    let list = generateMockVideos(12);
    switch (category.toLowerCase()) {
      case "рекомендації":
        list = generateMockVideos(12);
        break;
      case "тренди":
        list = generateMockVideos(10).map(v => ({ ...v, title: "🔥 " + v.title }));
        break;
      case "музика":
        list = generateMockVideos(8).map(v => ({ ...v, title: "🎵 " + v.title }));
        break;
      case "нове":
        list = generateMockVideos(10).map(v => ({ ...v, title: "🆕 " + v.title }));
        break;
      case "ігри":
        list = generateMockVideos(9).map(v => ({ ...v, title: "🎮 " + v.title }));
        break;
      default:
        list = generateMockVideos(6);
    }
    renderVideos(list);
  }

  // ---------- ДОДАТКОВІ ФУНКЦІЇ ----------
  function openVideoPlayer(video) {
    alert(`(Демо) Відтворення: ${video.title}\nАвтор: ${video.author}`);
  }

  function showToast(msg, timeout = 2200) {
    const t = document.createElement("div");
    t.textContent = msg;
    Object.assign(t.style, {
      position: "fixed",
      right: "18px",
      bottom: "86px",
      zIndex: 80,
      background: "rgba(0,0,0,0.6)",
      padding: "10px 14px",
      borderRadius: "10px",
      color: "white",
      fontWeight: "600",
      backdropFilter: "blur(2px)",
      transition: "opacity .3s"
    });
    document.body.appendChild(t);
    setTimeout(() => t.style.opacity = "0", timeout - 300);
    setTimeout(() => t.remove(), timeout);
  }

  // Якщо onboarding уже пройдений — завантажити одразу
  if (localStorage.getItem("youfurry_onboard_v1")) {
    loadSampleVideos();
  }
});
