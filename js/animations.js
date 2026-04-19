/* ============================================
   FloodGuard Presentation — Animation Triggers
   Intersection Observer + animation utilities
   ============================================ */

(function () {
  'use strict';

  /* --- Counter Animation --- */
  function animateCounters() {
    const counters = document.querySelectorAll('.slide.active [data-count]');
    counters.forEach((counter) => {
      const target = parseInt(counter.getAttribute('data-count'), 10);
      const suffix = counter.getAttribute('data-suffix') || '';
      const prefix = counter.getAttribute('data-prefix') || '';
      const duration = 1500;
      const start = performance.now();

      function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        counter.textContent = prefix + current + suffix;
        if (progress < 1) {
          requestAnimationFrame(update);
        }
      }
      requestAnimationFrame(update);
    });
  }

  /* --- Typewriter Effect --- */
  function typewriterEffect(element) {
    const text = element.getAttribute('data-typewriter');
    if (!text) return;
    element.textContent = '';
    element.style.visibility = 'visible';
    let i = 0;
    const speed = 40;

    function type() {
      if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
        setTimeout(type, speed);
      }
    }
    type();
  }

  /* --- Progress Bar Animation --- */
  function animateProgressBars() {
    const bars = document.querySelectorAll('.slide.active .progress-fill-anim');
    bars.forEach((bar) => {
      const width = bar.getAttribute('data-width');
      setTimeout(() => {
        bar.style.width = width;
      }, 300);
    });
  }

  /* --- Observe active slide changes for counters/special animations --- */
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((m) => {
      if (m.type === 'attributes' && m.attributeName === 'class') {
        const el = m.target;
        if (el.classList.contains('slide') && el.classList.contains('active')) {
          // Trigger special animations
          setTimeout(() => {
            animateCounters();
            animateProgressBars();
            // Typewriter
            const tw = el.querySelectorAll('[data-typewriter]');
            tw.forEach((t) => typewriterEffect(t));
          }, 400);
        }
      }
    });
  });

  function init() {
    // Observe all slides for class changes
    const slides = document.querySelectorAll('.slide');
    slides.forEach((slide) => {
      observer.observe(slide, { attributes: true });
    });

    // Initial trigger for first slide
    setTimeout(() => {
      animateCounters();
      animateProgressBars();
    }, 800);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
