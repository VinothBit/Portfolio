'use strict';

document.addEventListener('DOMContentLoaded', () => {
  /* ========================================================================
     SIDEBAR CONTACTS TOGGLE (MOBILE / TABLET)
     ======================================================================== */
  const sidebar = document.querySelector('[data-sidebar]');
  const sidebarBtn = document.querySelector('[data-sidebar-btn]');

  if (sidebar && sidebarBtn) {
    sidebarBtn.addEventListener('click', () => {
      const isOpen = sidebar.classList.toggle('active');
      sidebarBtn.setAttribute('aria-expanded', String(isOpen));
      const label = sidebarBtn.querySelector('span');
      if (label) {
        label.textContent = isOpen ? 'Hide Contacts' : 'Show Contacts';
      }
    });
  }

  /* ========================================================================
     RESPONSIVE MOBILE NAVIGATION DRAWER
     ======================================================================== */
  const navToggle = document.querySelector('[data-nav-toggle]');
  const mobileDrawer = document.querySelector('[data-mobile-drawer]');
  const drawerClose = document.querySelector('[data-drawer-close]');
  const drawerBackdrop = document.querySelector('[data-drawer-backdrop]');

  const setDrawerState = (open) => {
    if (!mobileDrawer || !drawerBackdrop) return;
    mobileDrawer.classList.toggle('active', open);
    drawerBackdrop.classList.toggle('active', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', String(open));
    }
  };

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const isOpen = !mobileDrawer.classList.contains('active');
      setDrawerState(isOpen);
    });
  }

  if (drawerClose) {
    drawerClose.addEventListener('click', () => setDrawerState(false));
  }

  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', () => setDrawerState(false));
  }

  /* ========================================================================
     PROFILE IMAGE MODAL
     ======================================================================== */
  const modal = document.getElementById('imageModal');
  const modalImg = document.getElementById('modalImage');
  const profileImg = document.querySelector('[data-profile-img]');
  const closeBtn = document.querySelector('.close-btn');

  const closeModal = () => {
    if (modal) modal.classList.remove('open');
  };

  if (profileImg && modal && modalImg) {
    profileImg.addEventListener('click', () => {
      modalImg.src = profileImg.src;
      modalImg.alt = profileImg.alt || 'Profile Image';
      modal.classList.add('open');
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  if (modal) {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeModal();
      setDrawerState(false);
    }
  });

  /* ========================================================================
     PORTFOLIO PROJECT FILTERING
     ======================================================================== */
  const select = document.querySelector('[data-select]');
  const selectItems = document.querySelectorAll('[data-select-item]');
  const selectValue = document.querySelector('[data-select-value]');
  const filterBtns = document.querySelectorAll('[data-filter-btn]');
  const filterItems = document.querySelectorAll('[data-filter-item]');
  const projectCount = document.querySelector('[data-project-count]');

  const filterProjectItems = (selectedValue) => {
    const normalized = selectedValue.trim().toLowerCase();
    let visibleCount = 0;

    filterItems.forEach((item) => {
      const categories = (item.dataset.category || '')
        .toLowerCase()
        .split(',')
        .map((c) => c.trim());
      const matches = normalized === 'all' || categories.includes(normalized);
      item.classList.toggle('active', matches);
      if (matches) visibleCount += 1;
    });

    if (projectCount) {
      projectCount.textContent = `${visibleCount} project${visibleCount === 1 ? '' : 's'} shown`;
    }
  };

  if (select) {
    select.addEventListener('click', () => {
      select.classList.toggle('active');
    });
  }

  selectItems.forEach((item) => {
    item.addEventListener('click', () => {
      const value = item.innerText.trim();
      if (selectValue) selectValue.innerText = value;
      if (select) select.classList.remove('active');
      filterProjectItems(value);

      filterBtns.forEach((btn) => {
        btn.classList.toggle('active', btn.innerText.trim().toLowerCase() === value.toLowerCase());
      });
    });
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.innerText.trim();
      filterProjectItems(value);

      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      if (selectValue) selectValue.innerText = value;
    });
  });

  /* ========================================================================
     TOAST & COPY-TO-CLIPBOARD
     ======================================================================== */
  const toastEl = document.querySelector('[data-toast]');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2400);
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy');
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied: ${text}`);
      } catch {
        showToast(`Email: ${text}`);
      }
    });
  });

  /* ========================================================================
     CONTACT FORM VALIDATION & LIVE EMAIL SUBMISSION (FORMSUBMIT)
     ======================================================================== */
  const form = document.querySelector('[data-form]');
  const formInputs = document.querySelectorAll('[data-form-input]');
  const formBtn = document.querySelector('[data-form-btn]');
  const formStatus = document.querySelector('[data-form-status]');

  if (form && formBtn) {
    const formBtnText = formBtn.querySelector('span');
    const syncValidity = () => {
      if (form.checkValidity()) {
        formBtn.removeAttribute('disabled');
      } else {
        formBtn.setAttribute('disabled', '');
      }
    };

    formInputs.forEach((input) => {
      input.addEventListener('input', syncValidity);
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.checkValidity()) return;

      const honey = form.querySelector('[name="_honey"]')?.value;
      if (honey) return;

      const name = form.querySelector('[name="fullname"]')?.value.trim() || 'Visitor';
      const email = form.querySelector('[name="email"]')?.value.trim() || '';
      const message = form.querySelector('[name="message"]')?.value.trim() || '';

      formBtn.setAttribute('disabled', '');
      if (formBtnText) formBtnText.textContent = 'Sending...';
      if (formStatus) {
        formStatus.style.color = 'var(--accent-secondary)';
        formStatus.textContent = '> Sending message...';
      }

      try {
        const response = await fetch('https://formsubmit.co/ajax/vinothduraiyan@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name,
            email,
            message,
            _subject: `Portfolio Inquiry from ${name}`,
            _replyto: email,
            _template: 'table',
          }),
        });

        const result = await response.json();
        const ok = response.ok && (result.success === true || result.success === 'true');

        if (!ok) {
          throw new Error(result.message || 'Unable to send message right now.');
        }

        if (formStatus) {
          formStatus.style.color = 'var(--accent-primary)';
          formStatus.textContent = '> Message sent! Check your inbox or wait for a reply.';
        }
        showToast('Message sent successfully!');
        form.reset();
      } catch (err) {
        if (formStatus) {
          formStatus.style.color = 'var(--accent-rose)';
          formStatus.textContent =
            window.location.protocol === 'file:'
              ? '> Live email delivery works on the hosted https:// site (not file://).'
              : `> ${err.message || 'Failed to send. Please email vinothduraiyan@gmail.com directly.'}`;
        }
        showToast('Failed to send message');
      } finally {
        if (formBtnText) formBtnText.textContent = 'Send Message';
        syncValidity();
      }
    });
  }

  /* ========================================================================
     SCROLL REVEAL & ANIMATED SKILL BARS
     ======================================================================== */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const skillFills = document.querySelectorAll('[data-skill-fill]');

  const animateSkillFill = (el) => {
    const target = el.getAttribute('data-skill-fill');
    if (target) {
      el.style.width = `${target}%`;
    }
  };

  document.documentElement.classList.add('js-reveal');

  const revealElement = (el) => {
    el.classList.add('revealed');
    el.querySelectorAll('[data-skill-fill]').forEach(animateSkillFill);
    if (el.hasAttribute('data-skill-fill')) {
      animateSkillFill(el);
    }
  };

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealElement(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px 40px 0px' }
    );

    revealEls.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.05) {
        el.style.transitionDelay = `${Math.min(idx * 35, 160)}ms`;
        revealElement(el);
      } else {
        el.style.transitionDelay = `${Math.min(idx * 45, 200)}ms`;
        revealObserver.observe(el);
      }
    });

    skillFills.forEach((fill) => {
      const rect = fill.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.05) {
        animateSkillFill(fill);
      } else {
        revealObserver.observe(fill);
      }
    });

    // Safety fallback so nothing ever stays hidden
    setTimeout(() => {
      revealEls.forEach(revealElement);
      skillFills.forEach(animateSkillFill);
    }, 900);
  } else {
    revealEls.forEach(revealElement);
    skillFills.forEach(animateSkillFill);
  }
});
