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

// fórmulas destacadas mais largas que a coluna: se a redução passaria de 15%, quebra a cadeia de igualdades
// em linhas alinhadas pelo "=" (como o align do LaTeX); depois reduz até 72% para caber; se ainda não couber, rola (CSS)
(() => {
 const NS = 'http://www.w3.org/1998/Math/MathML', mk = t => document.createElementNS(NS, t);
 const raiz = m => { const s = m.firstElementChild && m.firstElementChild.localName === 'semantics' ? m.firstElementChild : m;
  const r = s.firstElementChild; return r && r.localName === 'mrow' ? r : null; };
 const quebra = m => {
  const r = raiz(m); if (!r) return false;
  const kids = [...r.children], cortes = kids.map((k, i) => k.localName === 'mo' && /^[=≤≥<>≈]$/.test(k.textContent.trim()) && i > 0 ? i : -1).filter(i => i > 0);
  if (cortes.length < 2) return false;
  m._orig = r.cloneNode(true);
  const tab = mk('mtable'); tab.setAttribute('class', 'quebrada');
  const partes = []; let ini = 0; for (const i of cortes) { partes.push(kids.slice(ini, i)); ini = i; } partes.push(kids.slice(ini));
  for (let k = 1; k < partes.length; k++) {
   const tr = mk('mtr'), a = mk('mtd'), b = mk('mtd'), ra = mk('mrow'), rb = mk('mrow');
   if (k === 1) ra.append(...partes[0]); rb.append(...partes[k]); a.append(ra); b.append(rb); tr.append(a, b); tab.append(tr);
  }
  r.replaceChildren(tab); return true;
 };
 const restaura = m => { if (m._orig) { const r = raiz(m); r.replaceWith(m._orig); m._orig = null; } };
 const excesso = m => { const livre = m.parentElement.clientWidth; return livre ? m.getBoundingClientRect().width / livre : 1; };
 const ajusta = () => {
  for (const m of document.querySelectorAll('main math[display=block]')) {
   m.style.fontSize = ''; restaura(m);
   let x = excesso(m); if (x <= 1.003) continue;
   if (x > 1 / 0.85 && quebra(m)) x = excesso(m);
   if (x > 1.003) m.style.fontSize = `calc(1.13em * ${Math.max(0.72, 0.975 / x).toFixed(3)})`;
  }
 };
 let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(ajusta, 150); });
 if (document.readyState === 'complete') ajusta(); else addEventListener('load', ajusta);
 if (document.fonts) document.fonts.ready.then(ajusta);
})();
