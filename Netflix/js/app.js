import { load } from './loader.js';
import { initModules } from './main.js';

/* =========================
   CARGA LAYOUT FIJO
========================= */

async function loadLayout() {
  await load('./components/header.html', 'header');
  const header = document.getElementById("header");
  await window.__reloadComponents(header);

  await load('./components/navbar.html', 'navbar');
  await load('./components/footer.html', 'footer');
}

/* =========================
   NAVEGACIÓN SPA
========================= */

async function navigate(path) {

  const [page] = path.split("?");

  await load(`./${page}.html`, 'app');

  // 🔥 esperar a que el DOM del app esté completo
  const app = document.getElementById("app");
  await window.__reloadComponents(app);

  requestAnimationFrame(() => {
    initModules();
  });

  history.pushState({}, '', `/${path}`);
}

/* =========================
   CLICK HANDLER GLOBAL
========================= */

document.addEventListener('click', async e => {
  const link = e.target.closest('[data-link]');
  if (!link) return;

  e.preventDefault();
  await navigate(link.dataset.link);
});

/* =========================
   BACK / FORWARD
========================= */

window.addEventListener('popstate', async () => {
  const page = getPageFromUrl();
  await load(`./${page}.html`, 'app');
  initModules();
});

/* =========================
   URL → PAGE
========================= */

export function getPageFromUrl() {

  const path = location.pathname;

  if (!path || path === '/' || path === '/index.html') {
    return 'home';
  }

  return path.replace('/', '').replace('.html', '');
}
/* =========================
        MENU TOGGLE
========================= */

function initMenuToggle() {
  const menuButton = document.querySelector(".menu-logo");
  const navbar = document.querySelector("nav");

  if (!menuButton || !navbar) return;

  menuButton.addEventListener("click", () => {
    navbar.classList.toggle("open");
  });
}

/* =========================
   SEARCH + FILTER (DELEGATED)
========================= */


function initSearchToggle() {

  document.addEventListener("click", async (e) => {

    const header = document.querySelector("header");
    const searchContainer = document.querySelector(".search");

    if (!header || !searchContainer) return;

    const wrapper = searchContainer.querySelector(".search-input-wrapper");
    const filter = searchContainer.querySelector(".filter-logo");

    /* =========================
       🔍 SEARCH CLICK
    ========================= */

    if (e.target.closest(".search-logo")) {

      // ABRIR
      if (!wrapper) {

        header.classList.add("search-open");

        const newWrapper = document.createElement("div");
        newWrapper.className = "search-input-wrapper";

        newWrapper.innerHTML = `
          <input type="search" placeholder="Search">
          <div data-component="../components/buttons/cross.logo.html" class="cross-logo"></div>
        `;

        const newFilterWrapper = document.createElement("div");
        newFilterWrapper.className = "filter-logo";
        newFilterWrapper.innerHTML = `
          <div data-component="../components/buttons/filter.logo.html"></div>
        `;

        searchContainer.prepend(newWrapper);
        searchContainer.appendChild(newFilterWrapper);

        await window.__reloadComponents(newWrapper);
        await window.__reloadComponents(newFilterWrapper);

        const input = newWrapper.querySelector("input");
        const cross = newWrapper.querySelector(".cross-logo");

        // Cruz oculta al inicio
        cross.style.display = "none";

        // INICIAMOS BUSQUEDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
        input.addEventListener("input", async () => {

          const value = input.value.trim();

          cross.style.display = value ? "flex" : "none";

          if (!value) return;

          await navigate(`search?q=${encodeURIComponent(value)}`);
        });

        input.focus();

      } else {

        // CERRAR
        header.classList.remove("search-open");
        document.body.classList.remove("filter-open");

        wrapper.classList.add("closing");
        filter?.classList.add("closing");

        setTimeout(() => {
          wrapper.remove();
          filter?.remove();
        }, 280);
        }

      return;
    }

    /* =========================
       ❌ CROSS CLICK
    ========================= */

    if (e.target.closest(".cross-logo")) {

      const input = wrapper?.querySelector("input");
      const cross = wrapper?.querySelector(".cross-logo");

      const currentPage = getPageFromUrl();

      // Si estamos en search → volver a home
      if (currentPage === "search") {
        await navigate("home");
      }

      if (input) {
        input.value = "";
        cross.style.display = "none";
        input.focus();
      }

      return;
    }

    /* =========================
       ⚙ FILTER CLICK
    ========================= */

    if (e.target.closest(".filter-logo")) {
      initFilterToggle();
      return;
    }

    /* =========================
       CLICK OUTSIDE
    ========================= 

    if (wrapper && !e.target.closest("header")) {

      header.classList.remove("search-open");
      document.body.classList.remove("filter-open");

      wrapper.classList.add("closing");
      filter?.classList.add("closing");

      setTimeout(() => {
        wrapper.remove();
        filter?.remove();
      }, 280);
    }*/

  });
}

async function searchMovies(query) {
  try {
    const response = await fetch('/data/movies.json');

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const movies = await response.json();

    const normalizedQuery = query.toLowerCase();

    const matches = movies.filter(movie =>
      movie.title.toLowerCase().includes(normalizedQuery)
    );

    // 🔥 Devolvemos los objetos completos
    return matches;

  } catch (error) {
    console.error("Error searching movies:", error);
    return [];
  }
}

async function initFilterPanel() {

  const categories = [
    "Action",
    "Comedy",
    "Drama",
    "Science Fiction",
    "Thriller"
  ];

  const types = [
    "Movie",
    "TV Show",
    "Documentary"
  ];

  const categoryContainer = document.getElementById("filter-category");
  const typeContainer = document.getElementById("filter-type");

  if (!categoryContainer || !typeContainer) return;

  categoryContainer.innerHTML = "";
  typeContainer.innerHTML = "";

  function createFilterItem(text) {
    return `
      <div class="filter-item" data-value="${text}">
        <h3>${text}</h3>
        <div class="filter-cross"
             data-component="../components/buttons/cross.logo.html"></div>
      </div>
    `;
  }

  categories.forEach(cat => {
    categoryContainer.insertAdjacentHTML(
      "beforeend",
      createFilterItem(cat)
    );
  });

  types.forEach(type => {
    typeContainer.insertAdjacentHTML(
      "beforeend",
      createFilterItem(type)
    );
  });

  await window.__reloadComponents(categoryContainer);
  await window.__reloadComponents(typeContainer);
}

function initFilterToggle() {
  document.body.classList.toggle("filter-open");
}

function initFilterLogic() {

  const categoryContainer = document.getElementById("filter-category");
  const typeContainer = document.getElementById("filter-type");

  const searchBtn = document.getElementById("filter-search");
  const cleanBtn = document.getElementById("filter-clean");

  const yearInputs = document.querySelectorAll(".year-item input");
  const durationInputs = document.querySelectorAll(".duration-item input");

  if (!categoryContainer || !typeContainer) return;

  let filters = {
    category: [],
    type: [],
    yearSince: "",
    yearUntil: "",
    durationMin: "",
    durationMax: ""
  };

  /* =========================
     CATEGORY + TYPE SELECT
  ========================= */

  function setupSelectable(container, key) {

    container.addEventListener("click", e => {

      const item = e.target.closest(".filter-item");

      if (!item || !container.contains(item)) return;

      const value = item.dataset.value;

      item.classList.toggle("active");

      if (filters[key].includes(value)) {
        filters[key] = filters[key].filter(v => v !== value);
      } else {
        filters[key].push(value);
      }

    });

  }

  setupSelectable(categoryContainer, "category");
  setupSelectable(typeContainer, "type");

  /* =========================
     SEARCH BUTTON
  ========================= */

  searchBtn?.addEventListener("click", async () => {

    filters.yearSince = yearInputs[0].value;
    filters.yearUntil = yearInputs[1].value;

    filters.durationMin = durationInputs[0].value;
    filters.durationMax = durationInputs[1].value;

    console.log("Filters applied:", filters);

    try {

      const res = await fetch('./data/movies.json');
      const movies = await res.json();

      const filtered = movies.filter(movie => {

        /* CATEGORY */
        if (filters.category.length &&
            !filters.category.includes(movie.category)) {
          return false;
        }

        /* TYPE */
        if (filters.type.length &&
            !filters.type.includes(movie.type)) {
          return false;
        }

        /* YEAR RANGE */
        if (filters.yearSince &&
            movie.releaseYear < Number(filters.yearSince)) {
          return false;
        }

        if (filters.yearUntil &&
            movie.releaseYear > Number(filters.yearUntil)) {
          return false;
        }

        /* DURATION RANGE */
        if (filters.durationMin &&
            movie.duration < Number(filters.durationMin)) {
          return false;
        }

        if (filters.durationMax &&
            movie.duration > Number(filters.durationMax)) {
          return false;
        }

        return true;

      });

      renderSearchResults(filtered);

    } catch (err) {

      console.error("Movies fetch error:", err);

    }

  });

  /* =========================
     CLEAN BUTTON
  ========================= */

  cleanBtn?.addEventListener("click", () => {

    filters = {
      category: [],
      type: [],
      yearSince: "",
      yearUntil: "",
      durationMin: "",
      durationMax: ""
    };

    document.querySelectorAll(".filter-item.active")
      .forEach(el => el.classList.remove("active"));

    yearInputs.forEach(input => input.value = "");
    durationInputs.forEach(input => input.value = "");

    document.body.classList.remove("filter-open");

    /* opcional: reset resultados */
    executeSearch(filters);

  });

}

export async function initSearchPage() {

  const params = new URLSearchParams(window.location.search);
  const query = params.get("q");

  if (!query) return;

  console.log("Buscando:", query);

  const posters = await searchMovies(query);

  renderSearchResults(posters);
}

function renderSearchResults(movies) {

  const container = document.getElementById("search-results");
  if (!container) return;

  container.innerHTML = "";

  if (!movies.length) {
    container.innerHTML = "<p>No results found</p>";
    return;
  }

  movies.forEach(movie => {

    const poster = document.createElement("div");
    poster.className = "poster-container";

    poster.innerHTML = `
      <div data-component="../components/buttons/play.html" 
          class="poster-play-button"
          data-id="${movie.id}"></div>

      <div class="poster-info">
        <div class="poster-info-text">
          <h2>${movie.title}</h2>
          <h3>${movie.releaseYear}</h3>
        </div>
      </div>

      <div 
        data-component="../components/buttons/info.html"
        class="poster-info-button"
        data-id="${movie.id}">
      </div>

      <img 
        src="/assets/images/poster/${movie.images.poster}" 
        alt="${movie.title}"
        class="search-poster"
      >
    `;

    container.appendChild(poster);
  });

  // 🔥 IMPORTANTE: recargar los data-component
  window.__reloadComponents(container);
}

document.addEventListener("click", async (e) => {

  const play = e.target.closest(".poster-play-button");
  const info = e.target.closest(".poster-info-button");

  if (play) {
    const id = play.dataset.id;
    console.log("Play movie", id);
    return;
  }

  if (info) {
    const id = info.dataset.id;

    await navigate(`movie?id=${id}`);

    return;
  }

});


export async function initMoviePage() {

  const params = new URLSearchParams(location.search);
  const id = params.get("id");

  if (!id) return;

  const res = await fetch('/data/movies.json');
  const movies = await res.json();

  const movie = movies.find(m => m.id == id);

  console.log("Película encontrada:", movie);

  if (!movie) return;

  /* =========================
     BASIC INFO
  ========================= */

  document.getElementById("movie-title").textContent = movie.title;
  document.getElementById("movie-year").textContent =
    movie.metadata?.releaseYear || "";

  document.getElementById("movie-description").textContent =
    movie.synopsis || "";

  /* =========================
     TYPE LOGIC
  ========================= */

  const durationEl = document.getElementById("movie-duration");
  const seasonsEl = document.getElementById("movie-seasons");

  if (movie.type === "movie") {

    /* =========================
       MOVIE → FORMAT MINUTES TO HH:MM:SS
    ========================= */

    const minutes = movie.metadata?.durationMinutes || 0;

    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    const formatted = `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:00`;

    durationEl.textContent = formatted;

    if (seasonsEl) seasonsEl.textContent = "";

    document.getElementById("carousel-episodes").textContent =
    `
    <div 
      data-component="./components/carousel.html"
      data-category="Science Fiction">
    </div>
    `;

  }

  if (movie.type === "series") {

    const seasons = movie.seasons || [];

    const totalSeasons = seasons.length;

    let totalEpisodes = 0;

    seasons.forEach(season => {
      totalEpisodes += season.episodes?.length || 0;
    });

    seasonsEl.textContent =
      `${totalSeasons} Season${totalSeasons !== 1 ? "s" : ""}`;

    if (totalEpisodes > 10) {
      seasonsEl.textContent += ` (+10 Episodes)`;
    } else {
      seasonsEl.textContent += ` (${totalEpisodes} Episodes)`;
    }

    durationEl.textContent = "";

    const container = document.getElementById("carousel-episodes");

    container.innerHTML = `
      <div 
        data-component="../components/carousel.html"
        data-episodes="${movie.id}">
      </div>
    `;

    await window.__reloadComponents(container);
  }

  /* =========================
     BACKDROP IMAGE
  ========================= */

  const backdrop = document.querySelector(".movie-backdrop");

  if (backdrop) {
    backdrop.style.backgroundImage =
      `url(../assets/images/thumbnail/${movie.images.thumbnail})`;
  }

}

/* =========================
   INIT APP
========================= */
async function init() {

  await loadLayout();

  await window.__reloadComponents(document);

  initMenuToggle();
  initSearchToggle();

  const page = getPageFromUrl();
  await load(`./${page}.html`, 'app');

  // 🔥 AHORA sí existen los elementos
  await initFilterPanel();
  initFilterLogic();

  initModules();
}

init();