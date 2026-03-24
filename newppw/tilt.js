/* ── PLATFORM CARDS 3D TILT ─────────────────────────────────────────────── */
(function(){
  function initTilt(){
    document.querySelectorAll('.pc').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width  - 0.5;  // -0.5 to 0.5
        const y = (e.clientY - r.top)  / r.height - 0.5;
        const rotX = (-y * 10).toFixed(2);
        const rotY = ( x * 10).toFixed(2);
        card.style.transform = `scale(1.045) translateY(-6px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }
  // Run on page switch too
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => setTimeout(initTilt, 400));
  });
  setTimeout(initTilt, 500);
})();