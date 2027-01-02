/**
 * Gaga Tech — Studio Portfolio Interactions
 * 1. Accessible mobile navigation drawer
 * 2. Scroll-spy active navigation indicator (zero repetitive scroll fade-in bloat)
 * 3. Real Interactive Website Preview Modal (loads actual deployed URL in iframe
 *    with timeout, frame-restriction handling, focus trap, Escape & Open Full Website)
 * 4. Real Formspree validation & AJAX submission with graceful fallback
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function closeMobileMenu() {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    mobileDrawer.hidden = true;
  }

  function openMobileMenu() {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close navigation menu');
    mobileDrawer.hidden = false;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      if (expanded) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeMobileMenu());
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) {
        closeMobileMenu();
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 860 && !mobileDrawer.hidden) {
        closeMobileMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Active Navigation Section Indicator
     ------------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll('.primary-nav a[href^="#"]');
  const trackedSections = Array.from(navLinks)
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && trackedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = '#' + entry.target.id;
            navLinks.forEach((link) => {
              if (link.getAttribute('href') === id) {
                link.setAttribute('aria-current', 'true');
              } else {
                link.removeAttribute('aria-current');
              }
            });
          }
        });
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: 0 }
    );
    trackedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     3. Real Interactive Website Preview Modal
        Loads the actual deployed external website inside a live iframe.
        Handles slow/restricted embeds gracefully without leaving visitors on
        a stuck loading screen.
     ------------------------------------------------------------------------ */
  const modal = document.getElementById('preview-modal');
  if (modal) {
    const modalTitle = document.getElementById('preview-modal-title');
    const modalUrl = document.getElementById('preview-modal-url');
    const modalOpenFull = document.getElementById('preview-modal-open');
    const modalFallbackLink = document.getElementById('preview-fallback-open');
    const modalFootLink = document.getElementById('preview-foot-open');
    const modalCloseBtn = document.getElementById('preview-modal-close');
    const loadingState = document.getElementById('preview-loading-state');
    const fallbackState = document.getElementById('preview-fallback-state');
    const stageContainer = document.getElementById('preview-stage-container');

    let activeIframe = null;
    let loadTimer = null;
    let lastTrigger = null;

    function destroyIframe() {
      if (loadTimer) {
        clearTimeout(loadTimer);
        loadTimer = null;
      }
      if (activeIframe) {
        activeIframe.src = 'about:blank';
        activeIframe.remove();
        activeIframe = null;
      }
    }

    function showFallbackState() {
      if (loadTimer) {
        clearTimeout(loadTimer);
        loadTimer = null;
      }
      if (loadingState) loadingState.hidden = true;
      if (activeIframe) activeIframe.hidden = true;
      if (fallbackState) fallbackState.hidden = false;
    }

    function openPreviewModal(triggerEl) {
      const url = triggerEl.getAttribute('data-preview-url');
      const name = triggerEl.getAttribute('data-preview-name') || 'Live Website Preview';
      if (!url) return;

      lastTrigger = triggerEl;
      destroyIframe();

      if (modalTitle) modalTitle.textContent = name;
      if (modalUrl) modalUrl.textContent = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
      [modalOpenFull, modalFallbackLink, modalFootLink].forEach((link) => {
        if (link) link.href = url;
      });

      if (fallbackState) fallbackState.hidden = true;
      if (loadingState) loadingState.hidden = false;

      modal.hidden = false;
      document.body.classList.add('modal-open');

      const iframe = document.createElement('iframe');
      iframe.className = 'preview-modal__iframe';
      iframe.title = name + ' — interactive live website preview';
      iframe.src = url;
      iframe.loading = 'eager';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.hidden = true;

      let settled = false;

      loadTimer = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          showFallbackState();
        }
      }, 7000);

      iframe.addEventListener('load', () => {
        if (settled) return;
        settled = true;
        if (loadTimer) {
          clearTimeout(loadTimer);
          loadTimer = null;
        }
        if (loadingState) loadingState.hidden = true;
        iframe.hidden = false;
      });

      iframe.addEventListener('error', () => {
        if (settled) return;
        settled = true;
        showFallbackState();
      });

      activeIframe = iframe;
      if (stageContainer) {
        stageContainer.appendChild(iframe);
      }

      if (modalCloseBtn) {
        modalCloseBtn.focus();
      }
    }

    function closePreviewModal() {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.classList.remove('modal-open');
      destroyIframe();
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
        lastTrigger = null;
      }
    }

    document.querySelectorAll('[data-preview-url]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openPreviewModal(btn);
      });
    });

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closePreviewModal);
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closePreviewModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (modal.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closePreviewModal();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = Array.from(
          modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter((el) => !el.closest('[hidden]'));
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Project Enquiry Form — Validation & Formspree Integration
     ------------------------------------------------------------------------ */
  const form = document.getElementById('project-enquiry-form');
  if (form) {
    const statusBox = document.getElementById('form-status');
    const submitBtn = form.querySelector('[data-submit-btn]');
    const submitLabel = form.querySelector('[data-submit-label]');

    const validators = {
      fullName(val) {
        if (!val.trim()) return 'Enter your name.';
        if (val.trim().length < 2) return 'Name is too short.';
        return '';
      },
      emailAddress(val) {
        if (!val.trim()) return 'Enter your email address.';
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim());
        return ok ? '' : 'Enter a valid email address (e.g. name@company.com).';
      },
      businessName(val) {
        if (!val.trim()) return 'Enter your business or project name.';
        return '';
      },
      serviceNeeded(val) {
        if (!val || val === '') return 'Select a service.';
        return '';
      },
      projectDescription(val) {
        if (!val.trim()) return 'Share a short summary of your project.';
        if (val.trim().length < 12) return 'Add a sentence or two about what you need.';
        return '';
      },
    };

    function setFieldError(input, message) {
      const errorEl = document.getElementById(input.id + '-error');
      if (message) {
        input.setAttribute('aria-invalid', 'true');
        if (errorEl) {
          errorEl.textContent = message;
          errorEl.hidden = false;
        }
      } else {
        input.removeAttribute('aria-invalid');
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.hidden = true;
        }
      }
    }

    function validateField(input) {
      const rule = validators[input.name];
      if (!rule) return true;
      const msg = rule(input.value);
      setFieldError(input, msg);
      return !msg;
    }

    Object.keys(validators).forEach((fieldName) => {
      const field = form.elements[fieldName];
      if (!field) return;
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') validateField(field);
      });
      field.addEventListener('change', () => {
        if (field.getAttribute('aria-invalid') === 'true') validateField(field);
      });
    });

    function showStatus(type, htmlMessage) {
      if (!statusBox) return;
      statusBox.className = 'form-status' + (type === 'error' ? ' form-status--error' : '');
      statusBox.innerHTML = htmlMessage;
      statusBox.hidden = false;
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (statusBox) statusBox.hidden = true;

      let firstInvalid = null;
      Object.keys(validators).forEach((fieldName) => {
        const field = form.elements[fieldName];
        if (field && !validateField(field) && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const gotcha = form.elements['_gotcha'];
      if (gotcha && gotcha.value) return;

      const endpoint = form.getAttribute('action');
      const formData = new FormData(form);

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Sending…';

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        });

        if (response.ok) {
          form.reset();
          Object.keys(validators).forEach((fieldName) => {
            const field = form.elements[fieldName];
            if (field) setFieldError(field, '');
          });
          showStatus(
            'success',
            '<strong>Enquiry received.</strong> I will review your details and reply by email. For urgent timelines, message me on <a href="https://wa.me/message/I3746GRKNGQQD1" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:650;">WhatsApp</a>.'
          );
        } else {
          let apiMessage = '';
          try {
            const payload = await response.json();
            if (payload && Array.isArray(payload.errors)) {
              apiMessage = payload.errors.map((err) => err.message).join(' ');
            }
          } catch (_) {
            // ignore
          }
          showStatus(
            'error',
            '<strong>Could not send right now.</strong> ' +
              (apiMessage ? apiMessage + ' ' : '') +
              'Please email <a href="mailto:iamgagatech@gmail.com" style="text-decoration:underline;font-weight:650;">iamgagatech@gmail.com</a> or message on <a href="https://wa.me/message/I3746GRKNGQQD1" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:650;">WhatsApp</a>.'
          );
        }
      } catch (_) {
        showStatus(
          'error',
          '<strong>Connection unavailable.</strong> Please message directly on <a href="https://wa.me/message/I3746GRKNGQQD1" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:650;">WhatsApp</a> or email <a href="mailto:iamgagatech@gmail.com" style="text-decoration:underline;font-weight:650;">iamgagatech@gmail.com</a>.'
        );
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = 'Send Enquiry';
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Dynamic Copyright Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
