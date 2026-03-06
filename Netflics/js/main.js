import { initCarousels } from './carousel.js';
import { initEpisodesCarousel } from './carouselEpisodes.js';
import { initHero } from './hero.js';
import { initSearchPage, initMoviePage, getPageFromUrl } from './app.js';


export function initModules() {

  const page = getPageFromUrl();

  if (page === "home") {
    initHero();
    initCarousels();
  }

  if (page === "search") {
    initSearchPage();
  }

  if (page === "movie") {
    initMoviePage();
    initCarousels();
    initEpisodesCarousel();
  }

}