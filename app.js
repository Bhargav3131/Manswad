/* ════════════════════════════════════════════════════════════
   MANSWAD — app.js
   Cart, Animations, Navigation, Interactions
   ════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ─── CART STATE ─── */
  const cart = {};
  const PRODUCTS = {
    mathri: { name: 'Mathri', price: 149, img: 'mathri.png', weight: '250g' },
    kaju:   { name: 'Crispy Kaju', price: 99, img: 'kaju.png', weight: '200g' }
  };

  /* ─── DOM REFS ─── */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const navbar          = $('#navbar');
  const hamburger       = $('#hamburger');
  const mobileMenu      = $('#mobile-menu');
  const mobileOverlay   = $('#mobile-overlay');
  const cartBtn         = $('#cart-btn');
  const cartClose       = $('#cart-close');
  const cartDrawer      = $('#cart-drawer');
  const cartOverlay     = $('#cart-overlay');
  const cartCount       = $('#cart-count');
  const cartBody        = $('#cart-body');
  const cartEmpty       = $('#cart-empty');
  const cartItems       = $('#cart-items');
  const cartFooter      = $('#cart-footer');
  const cartTotal       = $('#cart-total-amount');
  const toast           = $('#toast');
  const contactForm     = $('#contact-form');
  const formStatus      = $('#form-status');
  const closeAnnounce   = $('#close-announcement');
  const announceBar     = $('#announcement-bar');
  const cartShopBtn     = $('#cart-shop-btn');

  let toastTimer = null;

  /* ═══════════════════════ ANNOUNCEMENT BAR ═══════════════════════ */
  if (closeAnnounce && announceBar) {
    closeAnnounce.addEventListener('click', () => {
      announceBar.style.height = announceBar.offsetHeight + 'px';
      announceBar.style.overflow = 'hidden';
      announceBar.style.transition = 'height 300ms ease, opacity 300ms ease';
      requestAnimationFrame(() => {
        announceBar.style.height = '0';
        announceBar.style.opacity = '0';
        announceBar.style.padding = '0';
      });
      announceBar.addEventListener('transitionend', () => announceBar.remove(), { once: true });
    });
  }

  /* ═══════════════════════ NAVBAR SCROLL ═══════════════════════ */
  const handleScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Active nav link based on section
    const sections = $$('section[id]');
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 100;
      if (window.scrollY >= top) current = sec.id;
    });
    $$('.nav-link').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ═══════════════════════ MOBILE MENU ═══════════════════════ */
  const openMobileMenu = () => {
    mobileMenu.classList.add('open');
    mobileOverlay.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const closeMobileMenu = () => {
    mobileMenu.classList.remove('open');
    mobileOverlay.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('open');
    isOpen ? closeMobileMenu() : openMobileMenu();
  });

  mobileOverlay.addEventListener('click', closeMobileMenu);

  $$('[data-close-menu]').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  // Smooth anchor scroll on mobile
  $$('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  /* ═══════════════════════ CART FUNCTIONS ═══════════════════════ */
  const updateCartCount = () => {
    const total = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
    cartCount.textContent = total;
    if (total > 0) {
      cartCount.classList.add('pop');
      cartCount.addEventListener('animationend', () => cartCount.classList.remove('pop'), { once: true });
    }
  };

  const updateCartTotal = () => {
    const total = Object.entries(cart).reduce((sum, [key, qty]) => {
      return sum + (PRODUCTS[key].price * qty);
    }, 0);
    cartTotal.textContent = '₹' + total;
    return total;
  };

  const renderCartItems = () => {
    const total = updateCartTotal();
    const isEmpty = Object.values(cart).every(qty => qty === 0);

    cartEmpty.style.display = isEmpty ? 'flex' : 'none';
    cartItems.style.display = isEmpty ? 'none' : 'flex';
    cartFooter.style.display = isEmpty ? 'none' : 'flex';

    cartItems.innerHTML = '';
    Object.entries(cart).forEach(([key, qty]) => {
      if (qty <= 0) return;
      const p = PRODUCTS[key];
      const item = document.createElement('div');
      item.className = 'cart-item';
      item.setAttribute('role', 'listitem');
      item.innerHTML = `
        <img src="${p.img}" alt="${p.name}" class="cart-item-img" loading="lazy" />
        <div class="cart-item-info">
          <div class="cart-item-name">${p.name}</div>
          <div class="cart-item-price">₹${p.price} × ${qty} = ₹${p.price * qty}</div>
        </div>
        <div class="cart-qty">
          <button class="qty-btn" data-action="dec" data-key="${key}" aria-label="Remove one ${p.name}">−</button>
          <span class="qty-count" aria-label="${qty} ${p.name}">${qty}</span>
          <button class="qty-btn" data-action="inc" data-key="${key}" aria-label="Add one more ${p.name}">+</button>
        </div>
      `;
      cartItems.appendChild(item);
    });

    // Qty button events
    $$('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.key;
        const action = btn.dataset.action;
        if (action === 'inc') {
          cart[key] = (cart[key] || 0) + 1;
        } else {
          cart[key] = Math.max(0, (cart[key] || 0) - 1);
        }
        updateCartCount();
        renderCartItems();
      });
    });
  };

  const openCart = () => {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    renderCartItems();
  };

  const closeCart = () => {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  cartBtn.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  if (cartShopBtn) {
    cartShopBtn.addEventListener('click', closeCart);
  }

  // Escape key closes cart or mobile menu
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (cartDrawer.classList.contains('open')) closeCart();
      if (mobileMenu.classList.contains('open')) closeMobileMenu();
    }
  });

  /* ═══════════════════════ ADD TO CART BUTTONS ═══════════════════════ */
  $$('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.product;
      const name = btn.dataset.name;
      if (!key || !PRODUCTS[key]) return;

      cart[key] = (cart[key] || 0) + 1;
      updateCartCount();
      showToast(`${name} added to cart! 🛒`);

      // Button feedback
      const originalText = btn.querySelector('span').textContent;
      btn.querySelector('span').textContent = '✓ Added!';
      btn.style.background = 'rgba(74,222,128,0.2)';
      btn.style.borderColor = '#4ade80';
      btn.style.color = '#4ade80';
      setTimeout(() => {
        btn.querySelector('span').textContent = originalText;
        btn.style.background = '';
        btn.style.borderColor = '';
        btn.style.color = '';
      }, 1200);
    });
  });

  /* ═══════════════════════ TOAST ═══════════════════════ */
  const showToast = (msg, duration = 3000) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), duration);
  };

  /* ═══════════════════════ CONTACT FORM ═══════════════════════ */
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const submitBtn = $('#form-submit-btn');
      const nameVal   = $('#contact-name').value.trim();
      const phoneVal  = $('#contact-phone').value.trim();

      // Basic validation
      if (!nameVal) {
        formStatus.textContent = 'Please enter your name.';
        formStatus.className = 'form-note error';
        $('#contact-name').focus();
        return;
      }
      if (!phoneVal) {
        formStatus.textContent = 'Please enter your phone number.';
        formStatus.className = 'form-note error';
        $('#contact-phone').focus();
        return;
      }

      // Simulate submission
      submitBtn.disabled = true;
      submitBtn.querySelector('.submit-text').textContent = 'Sending...';
      formStatus.textContent = '';
      formStatus.className = 'form-note';

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.querySelector('.submit-text').textContent = 'Send Message';
        formStatus.textContent = '✓ Message received! We\'ll get back to you soon via WhatsApp or Instagram.';
        formStatus.className = 'form-note success';
        contactForm.reset();
        setTimeout(() => {
          formStatus.textContent = '';
          formStatus.className = 'form-note';
        }, 6000);
      }, 1500);
    });
  }

  /* ═══════════════════════ SCROLL REVEAL ═══════════════════════ */
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -60px 0px'
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observe all data-reveal elements
  $$('[data-reveal]').forEach(el => revealObserver.observe(el));

  // Stagger why cards
  $$('.why-card').forEach((card, i) => {
    card.style.transitionDelay = `${i * 80}ms`;
    revealObserver.observe(card);
  });

  // Hero animations on load
  const initHeroAnimations = () => {
    const heroEls = $$('[data-reveal]');
    heroEls.forEach((el, i) => {
      if (el.closest('.hero')) {
        setTimeout(() => el.classList.add('visible'), i * 120 + 200);
      }
    });
  };

  // ═══ Smooth scroll for anchor links ═══
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ═══════════════════════ HERO PARALLAX ═══════════════════════ */
  const heroBg = document.querySelector('.hero-bg-img');
  if (heroBg) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrolled = window.scrollY;
          const heroHeight = document.querySelector('.hero').offsetHeight;
          if (scrolled < heroHeight) {
            heroBg.style.transform = `scale(1.05) translateY(${scrolled * 0.3}px)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ═══════════════════════ CURSOR GLOW (Desktop only) ═══════════════════════ */
  if (window.matchMedia('(pointer: fine)').matches) {
    const glow = document.createElement('div');
    glow.style.cssText = `
      position: fixed; top: 0; left: 0;
      width: 300px; height: 300px;
      background: radial-gradient(circle, rgba(201,151,28,0.06) 0%, transparent 70%);
      pointer-events: none; z-index: 9999;
      transform: translate(-150px, -150px);
      transition: transform 0.15s ease;
      will-change: transform;
    `;
    document.body.appendChild(glow);

    let raf;
    document.addEventListener('mousemove', (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        glow.style.transform = `translate(${e.clientX - 150}px, ${e.clientY - 150}px)`;
      });
    }, { passive: true });
  }

  /* ═══════════════════════ INIT ═══════════════════════ */
  window.addEventListener('load', () => {
    initHeroAnimations();

    // Product cards with stagger
    $$('.product-card').forEach((card, i) => {
      card.style.transitionDelay = `${i * 150}ms`;
      revealObserver.observe(card);
    });
  });

  /* ═══════════════════════ BACK TO TOP ═══════════════════════ */
  const backToTop = document.createElement('button');
  backToTop.setAttribute('aria-label', 'Back to top');
  backToTop.style.cssText = `
    position: fixed; bottom: 24px; right: 24px;
    width: 48px; height: 48px;
    background: var(--navy-mid);
    border: 1.5px solid var(--border-strong);
    border-radius: 50%;
    color: var(--gold-light);
    cursor: pointer;
    z-index: 200;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transform: translateY(16px);
    transition: opacity 250ms ease, transform 250ms ease, background 150ms;
    pointer-events: none;
    font-family: var(--font-body);
  `;
  backToTop.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>';
  document.body.appendChild(backToTop);

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTop.style.opacity = '1';
      backToTop.style.transform = 'translateY(0)';
      backToTop.style.pointerEvents = 'auto';
    } else {
      backToTop.style.opacity = '0';
      backToTop.style.transform = 'translateY(16px)';
      backToTop.style.pointerEvents = 'none';
    }
  }, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  backToTop.addEventListener('mouseenter', () => {
    backToTop.style.background = 'var(--gold)';
    backToTop.style.color = 'var(--black)';
  });
  backToTop.addEventListener('mouseleave', () => {
    backToTop.style.background = '';
    backToTop.style.color = '';
  });

})();
