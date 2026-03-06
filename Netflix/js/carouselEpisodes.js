export async function initEpisodesCarousel() {

  const carousels = document.querySelectorAll(".carousel-episodes");
  if (!carousels.length) return;

  const res = await fetch("/data/movies.json");
  const data = await res.json();

  for (const carousel of carousels) {

    const seriesId = carousel.dataset.seriesId;
    if (!seriesId) continue;

    const series = data.find(m => m.id == seriesId);
    if (!series || !series.seasons) continue;

    const rowInner = carousel.querySelector(".row__inner");
    if (!rowInner) continue;

    rowInner.innerHTML = "";

    series.seasons.forEach(season => {

      season.episodes.forEach(ep => {

        const tile = document.createElement("div");
        tile.className = "tile";

        tile.innerHTML = `
          <div class="tile__inner">
            <div class="tile__media">

              <img 
                class="tile__img"
                src="/assets/images/thumbnail/${series.images.thumbnail}"
                alt="${series.title}"
              />

              <div class="tile__overlay">

                <div class="tile__info">
                  <span class="tile__title">
                    S${season.seasonNumber}E${ep.episodeNumber} - ${ep.episodeTitle}
                  </span>
                </div>

                <div class="tile__play">
                  <div data-component="../components/buttons/play.html"></div>
                </div>

              </div>

            </div>
          </div>
        `;

        rowInner.appendChild(tile);

      });

    });

    await window.__reloadComponents(carousel);

    const row = carousel.querySelector(".row");
    const left = carousel.querySelector("#arrowLeft");
    const right = carousel.querySelector("#arrowRight");

    const scroll = 300;

    right?.addEventListener("click", () => {
      row.scrollBy({ left: scroll, behavior: "smooth" });
    });

    left?.addEventListener("click", () => {
      row.scrollBy({ left: -scroll, behavior: "smooth" });
    });

  }

}


export async function generateHTML(value) {

  const res = await fetch('/data/movies.json');
  const data = await res.json();

  const movie = data.find(m => m.id == value);
  if (!movie) return "";

  return `
    <section class="carousel-episodes" data-series-id="${movie.id}">

      <div class="carousel__header">
        <h1 class="carousel__title">Episodes</h1>

        <div data-component="../components/buttons/arrows.controllers.html"></div>
      </div>

      <div class="row">
        <div class="row__inner"></div>
      </div>

    </section>
  `;
}