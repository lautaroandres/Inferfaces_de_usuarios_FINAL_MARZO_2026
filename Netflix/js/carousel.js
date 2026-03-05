export async function initCarousels() {

  const carousels = document.querySelectorAll('#app .carousel');
  if (!carousels.length) return;

  try {

    const res = await fetch('/data/movies.json');
    const data = await res.json();

    for (const carousel of carousels) {

      const episodesSeriesId = carousel.dataset.episodes;
      const category = carousel.dataset.category;

      const rowInner = carousel.querySelector('.row__inner');
      const titleElement = carousel.querySelector('.carousel__title');

      if (!rowInner) continue;

      /* =========================
         SET TITLE
      ========================= */

      if (titleElement) {

        if (episodesSeriesId) {
          titleElement.textContent = "Episodes";
        }

        else if (category) {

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

      }

      /* =========================
         BUILD ITEMS
      ========================= */

      let items = [];

      /* ---------- EPISODES ---------- */

      if (episodesSeriesId) {

        const series = data.find(m => m.id == episodesSeriesId);

        if (!series || !series.seasons) continue;

        series.seasons.forEach(season => {

          season.episodes.forEach(ep => {

            items.push({
              title: `${series.title} - S${season.seasonNumber}E${ep.episodeNumber}`,
              year: series.metadata.releaseYear,
              thumbnail: series.images.thumbnail,
              id: series.id
            });

          });

        });

      }

      /* ---------- MOVIES ---------- */

      else {

        const movies = category
          ? data.filter(movie =>
              movie.metadata?.genres?.some(
                g => g.toLowerCase() === category.toLowerCase()
              )
            )
          : data;

        items = movies.map(movie => ({
          title: movie.title,
          year: movie.metadata.releaseYear,
          thumbnail: movie.images.thumbnail,
          id: movie.id
        }));

      }

      rowInner.innerHTML = '';

      /* =========================
         CREATE TILES
      ========================= */

      items.forEach(item => {

        const tile = document.createElement('div');
        tile.className = 'tile';

        tile.innerHTML = `
          <div class="tile__inner">
            <div class="tile__media">

              <img 
                class="tile__img" 
                src="/assets/images/thumbnail/${item.thumbnail}" 
                alt="${item.title}"
              />

              <div class="tile__overlay">

                <div class="tile__info">
                  <span class="tile__title">${item.title}</span>
                  <span class="tile__year">${item.year}</span>
                </div>

                <div class="tile__play">
                  <div data-component="../components/buttons/play.html"></div>
                </div>

                <div class="tile__more-info">
                  <div 
                    data-component="../components/buttons/info.html"
                    class="poster-info-button"
                    data-id="${item.id}">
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