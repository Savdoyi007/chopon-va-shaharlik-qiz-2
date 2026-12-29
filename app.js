const dramas = [
  { id: 9, title: "Cho‘pon va shaharlik qiz 2", category: "O‘zbek kinolar", rating: 9.1, year: 2026, episodes: 2, image: "https://i.ytimg.com/vi/hAkL9oPCKQY/hqdefault.jpg", youtubeId: "hAkL9oPCKQY" },
  { id: 10, title: "ROOZE - TOP 5 Remix Music 2025 (Deep House) Vol.3", category: "Muzika", image: "https://i.ytimg.com/vi/jTWtPDXwNJ0/hqdefault.jpg", youtubeId: "jTWtPDXwNJ0" },
  { id: 11, title: "asl wayne- top 5 music #aslwayne @ASLWAYNE #music", category: "Muzika", image: "https://i.ytimg.com/vi/MllUu7qmyNw/hqdefault.jpg", youtubeId: "MllUu7qmyNw" },
  { id: 12, title: "Naemshiklar komediya (o‘zbek tilida)", category: "O‘zbek kinolar", image: "https://i.ytimg.com/vi/My-KNLNUlu4/hqdefault.jpg", youtubeId: "My-KNLNUlu4" }
];

const categories = ["Hammasi", "O‘zbek kinolar", "Muzika"];
let selectedCategory = "Hammasi";
let favorites = new Set(JSON.parse(localStorage.getItem("dorama-favorites") || "[]"));

const grid = document.querySelector("#dramaGrid");
const categoriesElement = document.querySelector("#categories");
const searchPanel = document.querySelector("#searchPanel");
const searchInput = document.querySelector("#searchInput");
const playerDialog = document.querySelector("#playerDialog");
const video = document.querySelector("#video");

function setHero(drama) {
  document.querySelector("#heroImage").src = drama.image;
  document.querySelector("#heroTitle").textContent = drama.title;
  document.querySelector("#heroMeta").textContent = `${drama.year} • ${drama.category} • ${drama.episodes} qism`;
  document.querySelector("#heroFavorite").classList.toggle("active", favorites.has(drama.id));
  document.querySelector("#heroWatch").onclick = () => openPlayer(drama);
  document.querySelector("#heroFavorite").onclick = () => toggleFavorite(drama.id);
}

function renderCategories() {
  categoriesElement.innerHTML = categories.map(category =>
    `<button class="category-chip ${category === selectedCategory ? "active" : ""}" data-category="${category}">${category}</button>`
  ).join("");
}

function renderDramas(list = dramas) {
  if (!list.length) {
    grid.innerHTML = `<div class="empty-state"><strong>Hech narsa topilmadi</strong><br />Boshqa nom yoki kategoriya bilan urinib ko‘ring.</div>`;
    return;
  }

  grid.innerHTML = list.map(drama => `
    <article class="drama-card" data-id="${drama.id}">
      <div class="poster-wrap">
        <img src="${drama.image}" alt="${drama.title}" loading="lazy" />
        <span class="card-badge">${drama.category === "Muzika" ? "♫ MUSIKA" : drama.rating ? `★ ${drama.rating}` : "O‘ZBEK KINO"}</span>
        <button class="card-play" aria-label="${drama.title}${drama.category === "Muzika" ? "ni tinglash" : "ni tomosha qilish"}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
        </button>
      </div>
      <h3>${drama.title}</h3>
      <p>${drama.category}${drama.year ? ` • ${drama.year}` : ""}</p>
    </article>
  `).join("");
}

function filterDramas() {
  const query = searchInput.value.trim().toLowerCase();
  let list = selectedCategory === "Hammasi" ? dramas : dramas.filter(drama => drama.category === selectedCategory);
  if (query) list = list.filter(drama => `${drama.title} ${drama.category}`.toLowerCase().includes(query));
  renderDramas(list);
}

function toggleFavorite(id) {
  favorites.has(id) ? favorites.delete(id) : favorites.add(id);
  localStorage.setItem("dorama-favorites", JSON.stringify([...favorites]));
  const currentHero = dramas.find(drama => drama.id === id);
  if (currentHero) document.querySelector("#heroFavorite").classList.toggle("active", favorites.has(id));
  if (document.querySelector("#catalogTitle").textContent === "Sevimlilar") showFavorites();
}

function showFavorites() {
  document.querySelector("#catalogTitle").textContent = "Sevimlilar";
  renderDramas(dramas.filter(drama => favorites.has(drama.id)));
}

function openPlayer(drama) {
  document.querySelector("#playerTitle").textContent = drama.title;
  document.querySelector("#playerMeta").textContent = drama.category === "Muzika"
    ? "Muzika • YouTube"
    : [drama.year, drama.category, drama.episodes ? `${drama.episodes} qism` : ""].filter(Boolean).join(" • ");
  if (drama.youtubeId) {
    video.src = `https://www.youtube.com/embed/${drama.youtubeId}?autoplay=1&rel=0`;
  } else {
    video.src = "https://www.youtube.com/embed/aqz-KE-bpKQ?autoplay=1&rel=0";
  }
  playerDialog.showModal();
}

categoriesElement.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  selectedCategory = button.dataset.category;
  document.querySelector("#catalogTitle").textContent = selectedCategory === "Hammasi" ? "Mashhur dramalar" : selectedCategory;
  renderCategories();
  filterDramas();
});

grid.addEventListener("click", event => {
  const card = event.target.closest(".drama-card");
  if (!card) return;
  const drama = dramas.find(item => item.id === Number(card.dataset.id));
  openPlayer(drama);
});

document.querySelector("#searchToggle").addEventListener("click", () => {
  searchPanel.hidden = !searchPanel.hidden;
  if (!searchPanel.hidden) searchInput.focus();
});

searchInput.addEventListener("input", () => {
  document.querySelector("#catalogTitle").textContent = "Qidiruv natijalari";
  filterDramas();
});

document.querySelector("#playerClose").addEventListener("click", () => {
  video.src = "";
  playerDialog.close();
});

playerDialog.addEventListener("click", event => {
  if (event.target === playerDialog) {
    video.src = "";
    playerDialog.close();
  }
});

document.querySelectorAll("[data-view]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    const view = button.dataset.view;
    if (view === "favorites") showFavorites();
    if (view === "categories") {
      document.querySelector("#catalogTitle").textContent = "Barcha kategoriyalar";
      categoriesElement.scrollIntoView({ behavior: "smooth", block: "center" });
      renderDramas(dramas);
    }
    if (view === "home") {
      selectedCategory = "Hammasi";
      searchInput.value = "";
      document.querySelector("#catalogTitle").textContent = "Mashhur dramalar";
      renderCategories();
      renderDramas(dramas);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
});

document.querySelector("[data-action='home']").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

setHero(dramas[0]);
renderCategories();
renderDramas();
document.querySelector("#catalogTitle").textContent = "Mashhur dramalar";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
