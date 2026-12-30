const links = [...document.querySelectorAll('aside nav a')], chapters = [...document.querySelectorAll('article')];
function selectChapter() {
 if (!chapters.length) return;
 let current = chapters[0];
 for (const c of chapters) if (c.getBoundingClientRect().top <= 100) current=c;
 for (const link of links) {
  if (link.getAttribute('href') === '#'+current.id) {
   link.setAttribute('aria-current','location');
   const grupo = link.closest('details');
   if (grupo) grupo.open = true;   // abre o submenu Exercícios ao chegar nele
  } else link.removeAttribute('aria-current');
 }
}
addEventListener('scroll',selectChapter,{passive:true});
addEventListener('load',selectChapter);
