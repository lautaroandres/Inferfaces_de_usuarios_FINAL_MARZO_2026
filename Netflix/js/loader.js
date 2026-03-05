export async function load(path, targetId = "app") {
  const res = await fetch(path);
  const html = await res.text();

  const target = document.getElementById(targetId);
  target.innerHTML = html;

  await loadComponents(target);
}

async function loadComponents(root) {
  const elements = root.querySelectorAll("[data-component]");

  for (const el of elements) {
    const path = el.dataset.component;

    const res = await fetch(path);
    const html = await res.text();

    el.innerHTML = html;

    // Pasar data attributes al componente cargado
    if (el.dataset.category) {
      const section = el.querySelector('.carousel');
      if (section) {
        section.dataset.category = el.dataset.category;
      }
    }

    //RECURSIVO — carga componentes dentro del componente
    await loadComponents(el);
  }
}
window.__reloadComponents = loadComponents;