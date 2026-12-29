// Gentle parallax: the hero photo scrolls a little slower than the page.
// Off for visitors who ask for reduced motion.
(function () {
  var photo = document.querySelector('.c-hero__photo');
  if (!photo || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hero = photo.parentElement;
  var SPEED = 0.25; // 0 = no effect, higher = more drift

  function update() {
    var y = Math.min(Math.max(window.scrollY, 0), hero.offsetTop + hero.offsetHeight);
    photo.style.transform = 'translate3d(0,' + (y * SPEED).toFixed(1) + 'px,0)';
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
