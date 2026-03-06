export async function initHero() {

  const hero = document.querySelector('#app .hero');
  if (!hero) return;

  const slidesContainer = hero.querySelector(".slides");
  const title = hero.querySelector(".title");
  const counter = hero.querySelector(".counter");

  let index = 0;
  let total = 0;
  let autoplay;

  try {

    const res = await fetch('/data/movies.json');
    const data = await res.json();

    const featured = data.filter(movie => movie);

    slidesContainer.innerHTML = '';

    featured.forEach(movie => {

      const slide = document.createElement("div");
      slide.classList.add("slide");
      slide.dataset.title = movie.title;

      slide.innerHTML = `
        <img src="./assets/images/backdrop/${movie.images.backdrop}" alt="${movie.title}">
      `;

      slidesContainer.appendChild(slide);
    });

    const slideElements = hero.querySelectorAll(".slide");
    total = slideElements.length;

    if (!total) return;

    function updateSlide() {
      slidesContainer.style.transform = `translateX(-${index * 100}%)`;
      title.textContent = slideElements[index].dataset.title;
      counter.textContent = `${index + 1} / ${total}`;
    }

    function nextSlide() {
      index = (index + 1) % total;
      updateSlide();
    }

    function prevSlide() {
      index = (index - 1 + total) % total;
      updateSlide();
    }

    /* 🔥 reload arrows component */
    await window.__reloadComponents(hero);

    const nextBtn = hero.querySelector("#arrowRight");
    const prevBtn = hero.querySelector("#arrowLeft");

    if (nextBtn && prevBtn) {
      nextBtn.addEventListener("click", nextSlide);
      prevBtn.addEventListener("click", prevSlide);
    }

    /* =========================
      MOBILE TAP NAVIGATION
    ========================= */

    function isMobile() {
      return window.matchMedia("(max-width: 640px)").matches;
    }

    hero.addEventListener("click", (e) => {

      if (!isMobile()) return;

      const rect = hero.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const middle = rect.width / 2;

      if (clickX < middle) {
        prevSlide();
      } else {
        nextSlide();
      }

    });

    function startAutoplay() {
      autoplay = setInterval(nextSlide, 5000);
    }

    hero.addEventListener("mouseenter", () => clearInterval(autoplay));
    hero.addEventListener("mouseleave", startAutoplay);

    updateSlide();
    startAutoplay();

  } catch (err) {
    console.error("Hero error:", err);
  }
}