/* ============================================
   FloodGuard Presentation — Slide Engine
   Navigation, keyboard controls, state management
   ============================================ */

(function () {
  'use strict';

  const state = {
    currentSlide: 0,
    totalSlides: 0,
    isAnimating: false,
    visitedSlides: new Set([0]),
    uiVisible: true,
    sidebarOpen: false,
  };

  // DOM references (populated on init)
  let slides = [];
  let progressFill = null;
  let counterText = null;
  let prevBtn = null;
  let nextBtn = null;
  let sidebarItems = [];
  let keyboardHint = null;

  /* --- Initialize --- */
  function init() {
    slides = document.querySelectorAll('.slide');
    state.totalSlides = slides.length;
    progressFill = document.querySelector('.progress-bar__fill');
    counterText = document.querySelector('.slide-counter__text');
    prevBtn = document.getElementById('btn-prev');
    nextBtn = document.getElementById('btn-next');
    sidebarItems = document.querySelectorAll('.sidebar__item');
    keyboardHint = document.querySelector('.keyboard-hint');

    // Set first slide active
    goToSlide(0, false);

    // Bind events
    bindEvents();

    // Show keyboard hint briefly
    showKeyboardHint();
  }

  /* --- Bind Events --- */
  function bindEvents() {
    // Keyboard navigation
    document.addEventListener('keydown', handleKeydown);

    // Prev / Next buttons
    if (prevBtn) prevBtn.addEventListener('click', goPrev);
    if (nextBtn) nextBtn.addEventListener('click', goNext);

    // Sidebar items
    sidebarItems.forEach((item, index) => {
      item.addEventListener('click', () => {
        goToSlide(index);
        closeSidebar();
      });
    });

    // Sidebar toggle
    const sidebarToggle = document.getElementById('sidebar-toggle');
    if (sidebarToggle) sidebarToggle.addEventListener('click', toggleSidebar);

    // Sidebar overlay
    const overlay = document.querySelector('.sidebar-overlay');
    if (overlay) overlay.addEventListener('click', closeSidebar);

    // Eye toggle
    const eyeToggle = document.getElementById('eye-toggle');
    if (eyeToggle) eyeToggle.addEventListener('click', toggleUI);

    // Touch swipe
    let touchStartX = 0;
    let touchEndX = 0;
    document.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    document.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 60) {
        if (diff > 0) goNext();
        else goPrev();
      }
    }, { passive: true });
  }

  /* --- Keyboard Handler --- */
  function handleKeydown(e) {
    // Don't intercept if user is typing in an input
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case ' ':
        e.preventDefault();
        goNext();
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        e.preventDefault();
        goPrev();
        break;
      case 'Home':
        e.preventDefault();
        goToSlide(0);
        break;
      case 'End':
        e.preventDefault();
        goToSlide(state.totalSlides - 1);
        break;
      case 'Escape':
        closeSidebar();
        break;
      case 'f':
      case 'F':
        toggleFullscreen();
        break;
      case 'h':
      case 'H':
        toggleUI();
        break;
      case 's':
      case 'S':
        toggleSidebar();
        break;
    }
  }

  /* --- Navigation --- */
  function goNext() {
    if (state.currentSlide < state.totalSlides - 1) {
      goToSlide(state.currentSlide + 1);
    }
  }

  function goPrev() {
    if (state.currentSlide > 0) {
      goToSlide(state.currentSlide - 1);
    }
  }

  function goToSlide(index, animate = true) {
    if (index < 0 || index >= state.totalSlides) return;
    if (state.isAnimating && animate) return;

    const prevIndex = state.currentSlide;
    const direction = index > prevIndex ? 'forward' : 'backward';

    if (animate && prevIndex !== index) {
      state.isAnimating = true;

      // Remove active from previous slide
      slides[prevIndex].classList.remove('active');
      slides[prevIndex].classList.add(direction === 'forward' ? 'exit-left' : 'exit-right');

      // Reset animations on previous slide
      resetSlideAnimations(prevIndex);

      // Set new slide
      slides[index].classList.remove('exit-left', 'exit-right');
      slides[index].style.transform = direction === 'forward' ? 'translateX(60px)' : 'translateX(-60px)';
      slides[index].style.opacity = '0';

      // Force reflow
      void slides[index].offsetWidth;

      slides[index].classList.add('active');
      slides[index].style.transform = '';
      slides[index].style.opacity = '';

      setTimeout(() => {
        slides[prevIndex].classList.remove('exit-left', 'exit-right');
        state.isAnimating = false;
      }, 600);
    } else {
      // No animation (initial load)
      slides.forEach((s, i) => {
        s.classList.remove('active', 'exit-left', 'exit-right');
        if (i === index) s.classList.add('active');
      });
    }

    state.currentSlide = index;
    state.visitedSlides.add(index);

    // Trigger animations on new slide
    setTimeout(() => {
      triggerSlideAnimations(index);
    }, animate ? 300 : 100);

    updateUI();
  }

  /* --- Update UI Elements --- */
  function updateUI() {
    // Progress bar
    const progress = ((state.currentSlide + 1) / state.totalSlides) * 100;
    if (progressFill) progressFill.style.width = progress + '%';

    // Counter
    if (counterText) {
      counterText.textContent = `${state.currentSlide + 1} / ${state.totalSlides}`;
    }

    // Buttons
    if (prevBtn) prevBtn.disabled = state.currentSlide === 0;
    if (nextBtn) nextBtn.disabled = state.currentSlide === state.totalSlides - 1;

    // Sidebar items
    sidebarItems.forEach((item, i) => {
      item.classList.toggle('active', i === state.currentSlide);
      item.classList.toggle('visited', state.visitedSlides.has(i) && i !== state.currentSlide);
    });
  }

  /* --- Trigger Animations on Slide --- */
  function triggerSlideAnimations(index) {
    const slide = slides[index];
    if (!slide) return;
    const animElements = slide.querySelectorAll('[class*="anim-"]');
    animElements.forEach((el) => {
      el.classList.add('visible');
    });
  }

  /* --- Reset Animations on Slide --- */
  function resetSlideAnimations(index) {
    const slide = slides[index];
    if (!slide) return;
    const animElements = slide.querySelectorAll('[class*="anim-"]');
    animElements.forEach((el) => {
      el.classList.remove('visible');
    });
  }

  /* --- Sidebar --- */
  function toggleSidebar() {
    state.sidebarOpen ? closeSidebar() : openSidebar();
  }

  function openSidebar() {
    state.sidebarOpen = true;
    const sidebar = document.querySelector('.sidebar');
    const toggle = document.getElementById('sidebar-toggle');
    const overlay = document.querySelector('.sidebar-overlay');
    if (sidebar) sidebar.classList.add('open');
    if (toggle) toggle.classList.add('shifted');
    if (overlay) overlay.classList.add('active');
  }

  function closeSidebar() {
    state.sidebarOpen = false;
    const sidebar = document.querySelector('.sidebar');
    const toggle = document.getElementById('sidebar-toggle');
    const overlay = document.querySelector('.sidebar-overlay');
    if (sidebar) sidebar.classList.remove('open');
    if (toggle) toggle.classList.remove('shifted');
    if (overlay) overlay.classList.remove('active');
  }

  /* --- Toggle UI Visibility --- */
  function toggleUI() {
    state.uiVisible = !state.uiVisible;
    const body = document.body;
    const eyeBtn = document.getElementById('eye-toggle');

    if (state.uiVisible) {
      body.classList.remove('ui-hidden');
      if (eyeBtn) {
        eyeBtn.classList.remove('hidden-mode');
        eyeBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
      }
    } else {
      body.classList.add('ui-hidden');
      closeSidebar();
      if (eyeBtn) {
        eyeBtn.classList.add('hidden-mode');
        eyeBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
      }
    }
  }

  /* --- Fullscreen --- */
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen();
    }
  }

  /* --- Keyboard Hint --- */
  function showKeyboardHint() {
    if (keyboardHint) {
      setTimeout(() => keyboardHint.classList.add('show'), 1500);
      setTimeout(() => keyboardHint.classList.remove('show'), 6000);
    }
  }

  // Expose for external use
  window.FloodGuard = { goToSlide, goNext, goPrev, state };

  // Init on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
