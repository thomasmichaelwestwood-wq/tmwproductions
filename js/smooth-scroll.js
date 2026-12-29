// Gentle glide for mouse wheel and trackpad scrolling (Lenis, js/vendor/lenis).
// Touch screens keep their own native scrolling, which is already smooth.
// Visitors who ask for reduced motion get normal scrolling.
(function () {
  if (!window.Lenis) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  new window.Lenis({
    autoRaf: true,
    lerp: 0.1,                 // lower = longer glide
    anchors: { offset: -80 },  // in-page links stop below the fixed nav
    // Leave the wheel alone while the menu has locked the page
    virtualScroll: function () { return document.body.style.overflow !== 'hidden'; }
  });
})();
