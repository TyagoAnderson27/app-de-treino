'use strict';
// Abertura (preloader): fica no mínimo 3,6 s e some quando tudo carregou.
(() => {
  const ab = document.getElementById('abertura'); const t0 = performance.now();
  const frases = ['Preparando seu treino…', 'Aquecendo os músculos…', 'Separando os halteres…'];
  let f = 0; const fr = ab.querySelector('.frase'); const iv = setInterval(() => { f = (f + 1) % frases.length; fr.textContent = frases[f]; }, 900);
  const some = () => setTimeout(() => { ab.classList.add('sai'); clearInterval(iv); setTimeout(() => ab.remove(), 550); }, Math.max(0, 3600 - (performance.now() - t0)));
  if (document.readyState === 'complete') some(); else addEventListener('load', some, { once: true });
  setTimeout(some, 8000); // garante que nunca fica preso
})();
