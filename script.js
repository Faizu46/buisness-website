/**
 * Shri Raghavendra Exports — Interactive Front-End Logic
 * Static, dependency-free vanilla JS.
 * Features:
 *   - Accessible mobile navigation (aria-expanded, Escape, outside click)
 *   - Sticky header state & subtle scroll parallax (respects reduced motion)
 *   - IntersectionObserver scroll reveals (with immediate fallback)
 *   - Native <dialog> PDF certificate preview modal
 *   - Product prefill from URL query param (?product=...)
 *   - Asynchronous Web3Forms submission with verified status feedback,
 *     client-side validation, spam cooldown, and user-initiated WhatsApp / email fallbacks
 */

document.addEventListener('DOMContentLoaded', () => {
  const WHATSAPP_NUMBER = '919886437109';
  const CONTACT_EMAIL = 'sales@ragroexports.com';
  const COOLDOWN_MS = 20000;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------------------
  // 1. Sticky Header Elevation
  // ---------------------------------------------------------------------------
  const header = document.querySelector('.site-header');
  if (header) {
    const syncHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  // ---------------------------------------------------------------------------
  // 2. Accessible Mobile Navigation Drawer
  // ---------------------------------------------------------------------------
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mainNav = document.getElementById('main-nav');

  const closeMenu = () => {
    if (!menuBtn || !mainNav) return;
    mainNav.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open navigation menu');
  };

  if (menuBtn && mainNav) {
    menuBtn.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      menuBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mainNav.classList.contains('is-open')) {
        closeMenu();
        menuBtn.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        mainNav.classList.contains('is-open') &&
        !mainNav.contains(event.target) &&
        !menuBtn.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 3. Scroll Reveal Animations (Progressive Enhancement — Safe Fallback)
  // ---------------------------------------------------------------------------
  const revealSelector = '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-clip, .matrix-wrap';
  const revealEls = document.querySelectorAll(revealSelector);

  const revealVisibleAboveFold = () => {
    const triggerY = (window.innerHeight || 800) * 1.15;
    revealEls.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < triggerY) {
        el.classList.add('is-visible');
      }
    });
  };

  if (revealEls.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      // Activate CSS hiding only now that JS observer is confirmed ready
      document.documentElement.classList.add('js-motion');

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.02, rootMargin: '0px 0px 40px 0px' }
      );
      revealEls.forEach((el) => observer.observe(el));

      // Immediately reveal anything visible on load or jumped past via #hash
      requestAnimationFrame(revealVisibleAboveFold);
      window.addEventListener('hashchange', () => setTimeout(revealVisibleAboveFold, 60));
      // Absolute safety net so no element can ever remain stuck hidden
      setTimeout(() => {
        revealVisibleAboveFold();
      }, 600);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Unified Scroll-Linked Motion Engine (Progress Bar, Parallax, Drift, Spy)
  // ---------------------------------------------------------------------------
  const progressBar = document.querySelector('.scroll-progress__bar');
  const parallaxImgs = document.querySelectorAll('[data-parallax]');
  const heroFrame = document.querySelector('.hero__accent-border');
  const navSectionLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const observedSections = navSectionLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  let motionTicking = false;
  const runScrollMotion = () => {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const viewportH = window.innerHeight || 800;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - viewportH);

    // a) Top champagne-gold reading progress bar
    if (progressBar) {
      const ratio = Math.max(0, Math.min(1, scrollY / maxScroll));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    // b) Image parallax + hero gold accent counter-parallax
    if (!prefersReducedMotion) {
      parallaxImgs.forEach((img) => {
        const container = img.parentElement;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        if (rect.bottom < -160 || rect.top > viewportH + 160) return;
        const progress = (rect.top + rect.height / 2 - viewportH / 2) / viewportH;
        const speed = Number(img.dataset.parallax) || 26;
        const offset = Math.max(-speed, Math.min(speed, progress * -speed));
        img.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
      });

      if (heroFrame) {
        const frameOffset = Math.max(-28, Math.min(28, scrollY * 0.08));
        heroFrame.style.setProperty('--frame-y', `${frameOffset.toFixed(1)}px`);
      }
    }

    // d) Safety reveal for fast anchor jumps
    if (!prefersReducedMotion && revealEls.length > 0) {
      revealVisibleAboveFold();
    }

    // e) Active section spy in header navigation
    if (observedSections.length > 0) {
      let currentId = '';
      const probeY = scrollY + 140;
      observedSections.forEach((sec) => {
        if (sec.offsetTop <= probeY) currentId = sec.id;
      });
      navSectionLinks.forEach((link) => {
        const target = link.getAttribute('href').slice(1);
        if (target && target === currentId) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    motionTicking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!motionTicking) {
        motionTicking = true;
        window.requestAnimationFrame(runScrollMotion);
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', runScrollMotion, { passive: true });
  runScrollMotion();

  // ---------------------------------------------------------------------------
  // 5. Native Accessible PDF Preview Modal
  // ---------------------------------------------------------------------------
  const pdfDialog = document.getElementById('pdf-preview-dialog');
  const pdfTitle = document.getElementById('pdf-preview-title');
  const pdfMeta = document.getElementById('pdf-preview-meta');
  const pdfFrame = document.getElementById('pdf-preview-frame');
  const pdfOpenTab = document.getElementById('pdf-open-tab');
  const pdfDownload = document.getElementById('pdf-download-link');
  const pdfCloseBtn = document.getElementById('pdf-close-btn');
  let lastTriggerBtn = null;

  const openPdfPreview = (trigger) => {
    if (!pdfDialog || typeof pdfDialog.showModal !== 'function') {
      // Fallback: open directly in new tab if <dialog> unsupported
      window.open(trigger.dataset.pdfSrc, '_blank', 'noopener,noreferrer');
      return;
    }

    const src = trigger.dataset.pdfSrc || '';
    const title = trigger.dataset.pdfTitle || 'Compliance Certificate';
    const meta = trigger.dataset.pdfMeta || '';

    lastTriggerBtn = trigger;
    pdfTitle.textContent = title;
    pdfMeta.textContent = meta;
    pdfFrame.src = `${src}#view=FitH`;
    pdfOpenTab.href = src;
    pdfDownload.href = src;
    pdfDownload.setAttribute('download', src.split('/').pop() || 'certificate.pdf');

    pdfDialog.showModal();
  };

  document.querySelectorAll('[data-pdf-src]').forEach((btn) => {
    btn.addEventListener('click', () => openPdfPreview(btn));
  });

  if (pdfDialog) {
    const resetDialog = () => {
      pdfFrame.src = 'about:blank';
      if (lastTriggerBtn) {
        lastTriggerBtn.focus();
        lastTriggerBtn = null;
      }
    };

    if (pdfCloseBtn) {
      pdfCloseBtn.addEventListener('click', () => pdfDialog.close());
    }

    pdfDialog.addEventListener('click', (event) => {
      const rect = pdfDialog.getBoundingClientRect();
      const clickedOutside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;
      if (clickedOutside) pdfDialog.close();
    });

    pdfDialog.addEventListener('close', resetDialog);
  }

  // ---------------------------------------------------------------------------
  // 6. Product Selection Prefill (from Product Pages / Cards)
  // ---------------------------------------------------------------------------
  const productSelect = document.getElementById('product');
  const setProductFromParam = (val) => {
    if (!productSelect || !val) return;
    const match = Array.from(productSelect.options).find(
      (opt) => opt.value.toLowerCase() === val.toLowerCase()
    );
    if (match) productSelect.value = match.value;
  };

  const urlParams = new URLSearchParams(window.location.search);
  setProductFromParam(urlParams.get('product'));

  document.querySelectorAll('[data-select-product]').forEach((link) => {
    link.addEventListener('click', () => {
      setProductFromParam(link.dataset.selectProduct);
    });
  });

  // ---------------------------------------------------------------------------
  // 7. Robust B2B Inquiry Form (Web3Forms + Direct WhatsApp/Email Fallbacks)
  // ---------------------------------------------------------------------------
  const inquiryForm = document.getElementById('bulk-inquiry-form');
  if (!inquiryForm) return;

  const submitBtn = document.getElementById('submit-inquiry-btn');
  const statusBox = document.getElementById('form-status');
  const whatsappDirectBtn = document.getElementById('whatsapp-draft-btn');
  let lastSubmitAt = 0;

  const readValues = () => {
    const get = (id) => {
      const el = document.getElementById(id);
      return el ? el.value.trim() : '';
    };
    return {
      name: get('name'),
      company: get('company'),
      email: get('email'),
      country: get('country'),
      product: get('product'),
      quantity: get('quantity'),
      packaging: get('packaging'),
      incoterm: get('incoterm'),
      requirement: get('requirement')
    };
  };

  const buildInquiryText = (v) => {
    const lines = [
      'Hello Shri Raghavendra Exports,',
      '',
      'I would like to submit a bulk spice inquiry:',
      `• Contact Name: ${v.name || '—'}`,
      `• Company: ${v.company || '—'}`,
      `• Business Email: ${v.email || '—'}`,
      `• Destination Country: ${v.country || '—'}`,
      `• Product: ${v.product || '—'}`,
      `• Estimated Quantity: ${v.quantity || 'To be confirmed'}`,
      `• Packaging: ${v.packaging || 'To be discussed'}`,
      `• Preferred Incoterm: ${v.incoterm || 'To be discussed'}`
    ];
    if (v.requirement) {
      lines.push(`• Additional Notes: ${v.requirement}`);
    }
    return lines.join('\n');
  };

  const buildWhatsAppUrl = (v) =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildInquiryText(v))}`;

  const buildMailtoUrl = (v) => {
    const subject = `Bulk Inquiry: ${v.product || 'Spices'} - ${v.company || v.name || 'Buyer'}`;
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildInquiryText(v))}`;
  };

  const clearFieldError = (field) => {
    field.removeAttribute('aria-invalid');
    const errEl = document.getElementById(`${field.id}-error`);
    if (errEl) errEl.textContent = '';
  };

  const setFieldError = (field, message) => {
    field.setAttribute('aria-invalid', 'true');
    const errEl = document.getElementById(`${field.id}-error`);
    if (errEl) errEl.textContent = message;
  };

  const validateForm = () => {
    const requiredIds = ['name', 'company', 'email', 'country', 'product', 'quantity', 'incoterm'];
    let firstInvalid = null;

    requiredIds.forEach((id) => {
      const field = document.getElementById(id);
      if (!field) return;
      clearFieldError(field);
      const val = field.value.trim();

      if (!val) {
        setFieldError(field, 'This field is required.');
        if (!firstInvalid) firstInvalid = field;
        return;
      }

      if (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
        setFieldError(field, 'Please enter a valid business email address.');
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  };

  inquiryForm.querySelectorAll('input, select, textarea').forEach((field) => {
    field.addEventListener('input', () => clearFieldError(field));
    field.addEventListener('change', () => clearFieldError(field));
  });

  const renderStatus = (type, heading, detail, actions = []) => {
    statusBox.className = `form-status is-visible form-status--${type}`;
    statusBox.innerHTML = '';

    const strong = document.createElement('strong');
    strong.textContent = heading;
    statusBox.appendChild(strong);

    const p = document.createElement('p');
    p.style.marginTop = '0.3rem';
    p.style.color = 'inherit';
    p.textContent = detail;
    statusBox.appendChild(p);

    if (actions.length > 0) {
      const actionWrap = document.createElement('div');
      actionWrap.className = 'form-status__actions';
      actions.forEach(({ label, href, styleClass }) => {
        const a = document.createElement('a');
        a.href = href;
        a.textContent = label;
        a.className = `btn btn--sm ${styleClass}`;
        if (href.startsWith('https://')) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        actionWrap.appendChild(a);
      });
      statusBox.appendChild(actionWrap);
    }
  };

  const setLoading = (isLoading) => {
    if (!submitBtn) return;
    submitBtn.disabled = isLoading;
    if (isLoading) {
      submitBtn.dataset.originalLabel = submitBtn.textContent;
      submitBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>Sending Inquiry...</span>';
    } else {
      submitBtn.textContent = submitBtn.dataset.originalLabel || 'Send Inquiry via Email';
    }
  };

  if (whatsappDirectBtn) {
    whatsappDirectBtn.addEventListener('click', () => {
      const values = readValues();
      const url = buildWhatsAppUrl(values);
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  inquiryForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    // Honeypot check — silently ignore automated bot submissions
    const botCheck = inquiryForm.querySelector('[name="botcheck"]');
    if (botCheck && botCheck.checked) return;

    if (!validateForm()) {
      renderStatus('error', 'Please review the highlighted fields.', 'Complete all required details before submitting.');
      return;
    }

    const now = Date.now();
    if (now - lastSubmitAt < COOLDOWN_MS) {
      const waitSec = Math.ceil((COOLDOWN_MS - (now - lastSubmitAt)) / 1000);
      renderStatus(
        'info',
        'Please wait before sending another inquiry.',
        `To prevent duplicate submissions, you can resend in ${waitSec} seconds or reach us directly on WhatsApp.`,
        [{ label: 'Open WhatsApp Draft', href: buildWhatsAppUrl(readValues()), styleClass: 'btn--outline' }]
      );
      return;
    }

    const values = readValues();
    const formData = new FormData(inquiryForm);
    // Construct a clear readable email subject and message summary for the recipient
    formData.set(
      'subject',
      `Bulk Inquiry: ${values.product} (${values.quantity}) — ${values.company}`
    );
    formData.set('message', buildInquiryText(values));

    setLoading(true);
    renderStatus('info', 'Submitting your inquiry...', 'Please wait for confirmation from our email service.');

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          Accept: 'application/json'
        },
        body: formData,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      let result = null;
      try {
        result = await response.json();
      } catch {
        result = null;
      }

      if (response.ok && result && result.success === true) {
        lastSubmitAt = Date.now();
        renderStatus(
          'success',
          'Inquiry received — thank you.',
          'Your quotation request was confirmed and sent to sales@ragroexports.com. If you would also like a faster reply on WhatsApp, click below with your inquiry pre-filled.',
          [
            {
              label: 'Also Send on WhatsApp',
              href: buildWhatsAppUrl(values),
              styleClass: 'btn--primary'
            }
          ]
        );
        inquiryForm.reset();
      } else {
        const apiMessage =
          result && typeof result.message === 'string'
            ? result.message
            : `Server returned status ${response.status}.`;
        renderStatus(
          'error',
          'We could not confirm email delivery.',
          `${apiMessage} Your form entries have been kept so you can retry or send this inquiry directly via WhatsApp or email.`,
          [
            {
              label: 'Send via WhatsApp',
              href: buildWhatsAppUrl(values),
              styleClass: 'btn--primary'
            },
            {
              label: 'Send via Email App',
              href: buildMailtoUrl(values),
              styleClass: 'btn--outline'
            }
          ]
        );
      }
    } catch (err) {
      const isTimeout = err && err.name === 'AbortError';
      renderStatus(
        'error',
        isTimeout ? 'Email request timed out.' : 'Network error — inquiry not sent.',
        'Your form entries are safe and have not been cleared. Please check your connection to retry, or send your inquiry directly via WhatsApp or your email app.',
        [
          {
            label: 'Send via WhatsApp',
            href: buildWhatsAppUrl(values),
            styleClass: 'btn--primary'
          },
          {
            label: 'Send via Email App',
            href: buildMailtoUrl(values),
            styleClass: 'btn--outline'
          }
        ]
      );
    } finally {
      setLoading(false);
    }
  });
});
