// ===== قايمة الموبايل =====
const menuBtn = document.querySelector('.menu_btn');
const navMenu = document.querySelector('.nav_menu');

const setMenu = (isOpen) => {
  navMenu.classList.toggle('open', isOpen);
  menuBtn.setAttribute('aria-expanded', String(isOpen));
};

menuBtn.addEventListener('click', () => setMenu(!navMenu.classList.contains('open')));

// تقفل لما تدوس على لينك أو Escape
navMenu.addEventListener('click', (e) => {
  if (e.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !navMenu.classList.contains('open')) return;
  setMenu(false);
  menuBtn.focus();
});

const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== السلايدر =====
const slider = document.querySelector('.slider_section');
const slides = slider.querySelectorAll('.slide');
const dotsBox = slider.querySelector('.slider_dots');
let current = 0;

const dots = Array.from(slides, (_, i) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', `السلايد ${i + 1} من ${slides.length}`);
  dot.addEventListener('click', () => showSlide(i));
  dotsBox.appendChild(dot);
  return dot;
});

const showSlide = (index) => {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
  dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === current)));
};

showSlide(0);
slider.querySelector('.slider_next').addEventListener('click', () => showSlide(current + 1));
slider.querySelector('.slider_prev').addEventListener('click', () => showSlide(current - 1));

// الأسهم من الكيبورد (الصفحة من اليمين للشمال، فالسهم الشمال = اللي بعده)
slider.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') showSlide(current + 1);
  if (e.key === 'ArrowRight') showSlide(current - 1);
});

// السحب بالصباع على الموبايل
const view = slider.querySelector('.slider_view');
let touchX = null;

view.addEventListener('touchstart', (e) => {
  touchX = e.touches[0].clientX;
}, { passive: true });

view.addEventListener('touchend', (e) => {
  if (touchX === null) return;
  const diff = e.changedTouches[0].clientX - touchX;
  if (Math.abs(diff) > 50) showSlide(current + (diff > 0 ? 1 : -1));
  touchX = null;
});

// ===== عد الأرقام لما السكشن يظهر =====
const statsBox = document.querySelector('.stats_section');

const countUp = (el) => {
  const target = Number(el.dataset.count);
  const show = (n) => ('comma' in el.dataset ? n.toLocaleString('en-US') : String(n));
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min(Math.max((now - start) / 1200, 0), 1);
    if (el.textContent === show(target) && progress > 0.5) return;
    el.textContent = show(Math.round(target * progress));
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  // لو التاب مستخبي الحركة بتقف، فبنثبّت الرقم النهائي
  setTimeout(() => { el.textContent = show(target); }, 1400);
};

if (!noMotion && 'IntersectionObserver' in window) {
  const statsWatcher = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    statsBox.querySelectorAll('[data-count]').forEach(countUp);
    statsWatcher.disconnect();
  }, { threshold: 0.4 });
  statsWatcher.observe(statsBox);
}

// ===== فورم التواصل (عرض بس، مفيش إرسال) =====
const form = document.querySelector('.contact_form');
const formMsg = form.querySelector('.form_msg');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const fields = Array.from(form.querySelectorAll('[required]'));

  fields.forEach((field) => {
    const bad = !field.value.trim() || !field.checkValidity();
    field.setAttribute('aria-invalid', String(bad));
  });

  const firstBad = fields.find((field) => field.getAttribute('aria-invalid') === 'true');

  formMsg.classList.toggle('error', Boolean(firstBad));

  if (firstBad) {
    formMsg.textContent = 'من فضلك اكتب الاسم، وبريد إلكتروني صحيح، والرسالة.';
    firstBad.focus();
    return;
  }

  formMsg.textContent = 'ده موقع عرض، فالرسالة ما اتبعتتش.';
  form.reset();
});

// الخانة ترجع عادية أول ما تتصلح
form.addEventListener('input', (e) => {
  if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity() && e.target.value.trim()) {
    e.target.setAttribute('aria-invalid', 'false');
  }
});

// ===== اللينكات اللي ملهاش صفحة (موقع عرض) =====
const toast = document.querySelector('.demo_toast');
let toastTimer;

document.addEventListener('click', (e) => {
  if (!e.target.closest('a[href="#"]')) return;
  e.preventDefault();
  toast.textContent = 'ده موقع عرض، فالصفحة دي مش موجودة.';
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
});
