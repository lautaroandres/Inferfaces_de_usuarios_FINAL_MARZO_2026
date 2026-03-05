export async function initCarousels() {

  const carousels = document.querySelectorAll('#app .carousel');
  if (!carousels.length) return;

  try {

    const res = await fetch('/data/movies.json');
    const data = await res.json();

    for (const carousel of carousels) {

      const category = carousel.dataset.category;
      const rowInner = carousel.querySelector('.row__inner');
      const titleElement = carousel.querySelector('.carousel__title');

      if (!rowInner) continue;

      /* =========================
         SET TITLE FROM CATEGORY
      ========================= */
      if (titleElement && category) {

        const words = [
          'Top Movies',
          'Trending',
          'Popular',
          'Top in your Country',
          'For You'
        ];

        const randomWord = words[Math.floor(Math.random() * words.length)];

        titleElement.textContent = randomWord;
      }

      /* =========================
         FILTER MOVIES BY CATEGORY
      ========================= */

      const movies = category
        ? data.filter(movie =>
            movie.genres?.some(
              g => g.toLowerCase() === category.toLowerCase()
            )
          )
        : data;

      rowInner.innerHTML = '';

      /* =========================
         CREATE TILES
      ========================= */

      movies.forEach(movie => {

        const tile = document.createElement('div');
        tile.className = 'tile';

        tile.innerHTML = `
          <div class="tile__inner">
            <div class="tile__media">
              <img 
                class="tile__img" 
                src="/assets/images/thumbnail/${movie.images.thumbnail}" 
                alt="${movie.title}"
              />
              <div class="tile__overlay">
                <div class="tile__info">
                  <span class="tile__title">${movie.title}</span>
                  <span class="tile__year">${movie.releaseYear}</span>
                </div>

                <div class="tile__play">
                  <div data-component="../components/buttons/play.html"></div>
                </div>

              <div class="tile__more-info">
                <div 
                  data-component="../components/buttons/info.html"
                  class="poster-info-button"
                  data-id="${movie.id}">
                </div>
              </div>
              </div>
            </div>
          </div>
        `;

        rowInner.appendChild(tile);
      });

      /* =========================
         RELOAD COMPONENTS
      ========================= */

      await window.__reloadComponents(carousel);

      /* =========================
         ARROWS FUNCTIONALITY
      ========================= */

      const row = carousel.querySelector('.row');
      const arrowLeft = carousel.querySelector('#arrowLeft');
      const arrowRight = carousel.querySelector('#arrowRight');

      if (row && arrowLeft && arrowRight) {

        const scrollAmount = 300;

        arrowRight.addEventListener('click', () => {
          row.scrollBy({
            left: scrollAmount,
            behavior: 'smooth'
          });
        });

        arrowLeft.addEventListener('click', () => {
          row.scrollBy({
            left: -scrollAmount,
            behavior: 'smooth'
          });
        });

      }

    }

  } catch (error) {
    console.error('Movies fetch error:', error);
  }

}