/* ==========================================================================
   BLENDER — DOMINA EL ENTORNO 3D
   Módulo compartido: navegación fluida, barra de lectura, animaciones y utilidades
   ========================================================================== */

(function () {
  'use strict';

  /**
   * Actualiza la barra de progreso de lectura y el botón de volver arriba.
   */
  function initScrollIndicators() {
    const progressBar = document.getElementById('read-progress-bar');
    const backToTopBtn = document.getElementById('back-to-top');

    function updateScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      if (progressBar) {
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (backToTopBtn) {
        if (scrollTop > 340) {
          backToTopBtn.classList.add('is-visible');
        } else {
          backToTopBtn.classList.remove('is-visible');
        }
      }
    }

    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    updateScroll();

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /**
   * Gestiona la transición suave al navegar entre las tres páginas HTML independientes.
   */
  function initPageTransitions() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const links = document.querySelectorAll('a[data-nav-page]');
    links.forEach(function (link) {
      link.addEventListener('click', function (event) {
        const href = link.getAttribute('href');
        if (!href || link.getAttribute('aria-current') === 'page') {
          return;
        }
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return;
        }
        event.preventDefault();
        document.body.classList.add('page-leaving');
        window.setTimeout(function () {
          window.location.href = href;
        }, 170);
      });
    });

    window.addEventListener('pageshow', function () {
      document.body.classList.remove('page-leaving');
    });
  }

  /**
   * Revela las secciones al entrar en el viewport sin ocultar controles críticos.
   */
  function initSectionReveal() {
    const sections = document.querySelectorAll('.reveal-section');
    if (!sections.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      sections.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-pending');
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    sections.forEach(function (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        el.classList.add('is-visible');
      } else {
        el.classList.add('is-pending');
        observer.observe(el);
      }
    });
  }

  /**
   * Configura respaldo visual limpio si una imagen fallara al cargar.
   */
  function initImageFallbacks() {
    const images = document.querySelectorAll('img[data-fallback]');
    images.forEach(function (img) {
      img.addEventListener('error', function () {
        img.style.display = 'none';
        const fallback = img.parentElement && img.parentElement.querySelector('.img-fallback-overlay');
        if (fallback) {
          fallback.classList.add('is-visible');
        }
      });
    });
  }

  /**
   * Pequeño helper global compartido para las tres páginas.
   */
  window.BlenderPlatform = {
    saveProgress: function (key, value) {
      try {
        localStorage.setItem('blender_edu_' + key, JSON.stringify(value));
      } catch (e) {
        // Ignorar si almacenamiento local no está disponible
      }
    },
    loadProgress: function (key, defaultValue) {
      try {
        const raw = localStorage.getItem('blender_edu_' + key);
        return raw ? JSON.parse(raw) : defaultValue;
      } catch (e) {
        return defaultValue;
      }
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    initScrollIndicators();
    initPageTransitions();
    initSectionReveal();
    initImageFallbacks();
  });
})();
