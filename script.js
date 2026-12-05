// Year in the footer.
document.getElementById('y').textContent = new Date().getFullYear();

// Reveal sections as they scroll into view. Without IntersectionObserver
// everything is shown at once so no content is ever hidden.
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('in'));
}

// Light up the eight stages of the loop in order, once, when it appears.
const loop = document.querySelector('.loop');
if (loop && 'IntersectionObserver' in window) {
  const io2 = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    io2.disconnect();
    [...loop.children].forEach((s, i) => setTimeout(() => s.classList.add('on'), 250 * i));
  }, { threshold: 0.4 });
  io2.observe(loop);
}
