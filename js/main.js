/**
 * 24 Hr Life Foundation — Interactive Frontend Script
 * Navigation, Translations, Dynamic Donation Calculator, Modal Lightbox, Filter & Forms
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky Header & Back to top
  const header = document.querySelector('.site-header');
  const backToTop = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      if (scrollY > 20) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }
    if (backToTop) {
      if (scrollY > 320) {
        backToTop.classList.add('is-visible');
      } else {
        backToTop.classList.remove('is-visible');
      }
    }
  }, { passive: true });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 2. Mobile Navigation Drawer
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mainNav.classList.contains('open')) {
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (mainNav.classList.contains('open') && !mainNav.contains(e.target) && !menuToggle.contains(e.target)) {
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 3. Highlight Current Navigation Item
  const currentPath = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  document.querySelectorAll('[data-nav]').forEach(link => {
    const target = link.dataset.nav;
    if (target === currentPath || (currentPath === 'index' && target === 'home')) {
      link.classList.add('active');
    }
  });

  // 4. Multilingual Translation Engine
  const langSelect = document.getElementById('languageSelect');
  const originalTextNodes = new WeakMap();
  let textNodesCaptured = false;

  function setLanguage(code) {
    const dict = window.translations?.[code];
    if (!dict) return;

    document.documentElement.lang = code;

    // Attribute-based replacement
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.dataset.i18nPlaceholder;
      if (dict[key] !== undefined) el.setAttribute('placeholder', dict[key]);
    });

    // Deep text node replacement for fallback static texts
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!textNodesCaptured) {
        originalTextNodes.set(node, node.nodeValue);
      }
      if (node.parentElement?.closest('[data-i18n]')) continue;
      const original = originalTextNodes.get(node) || node.nodeValue;
      const value = (original || '').trim();
      if (!value) continue;

      const translated = dict.texts?.[value];
      if (translated !== undefined) {
        node.nodeValue = node.nodeValue.replace(value, translated);
      } else if (code === 'en') {
        node.nodeValue = original;
      }
    }
    textNodesCaptured = true;

    // Placeholders
    document.querySelectorAll('[placeholder]').forEach(el => {
      const orig = el.dataset.originalPlaceholder || el.getAttribute('placeholder');
      if (!el.dataset.originalPlaceholder) el.dataset.originalPlaceholder = orig;
      if (dict.placeholders?.[el.dataset.originalPlaceholder] !== undefined) {
        el.setAttribute('placeholder', dict.placeholders[el.dataset.originalPlaceholder]);
      } else if (code === 'en') {
        el.setAttribute('placeholder', el.dataset.originalPlaceholder);
      }
    });

    localStorage.setItem('foundation-language', code);
  }

  if (langSelect) {
    const savedLang = localStorage.getItem('foundation-language') || 'en';
    langSelect.value = savedLang;
    setLanguage(savedLang);
    langSelect.addEventListener('change', () => setLanguage(langSelect.value));
  }

  // 5. Dynamic Footer Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 6. Interactive Donation Enquiry Calculator
  const amountButtons = [...document.querySelectorAll('.amount-option')];
  const customInput = document.getElementById('customAmount');
  const selectedLabel = document.getElementById('selectedAmount');
  const donationLink = document.getElementById('donationEnquiry');
  const impactDesc = document.getElementById('impactDescription');

  const impactMap = [
    { threshold: 500, text: 'Can help provide notebooks, stationery and learning aids for student support.' },
    { threshold: 1000, text: 'Can assist in organizing preventive health checkup supplies & community awareness.' },
    { threshold: 2500, text: 'Can support neighborhood tree plantation drives, saplings and conservation efforts.' },
    { threshold: 5000, text: 'Can sponsor skill training supplies for women empowerment and livelihood workshops.' },
    { threshold: Infinity, text: 'Can support comprehensive grassroots programs across education, health and relief.' }
  ];

  function getImpactText(val) {
    for (const item of impactMap) {
      if (val <= item.threshold) return item.text;
    }
    return impactMap[impactMap.length - 1].text;
  }

  let chosenAmount = 1000;

  function updateDonation(val) {
    chosenAmount = val;
    const formatted = '₹' + Number(val || 0).toLocaleString('en-IN');
    if (selectedLabel) selectedLabel.textContent = formatted;

    amountButtons.forEach(btn => {
      btn.classList.toggle('is-selected', Number(btn.dataset.amount) === Number(val) && (!customInput || !customInput.value));
    });

    if (impactDesc) {
      impactDesc.textContent = getImpactText(val);
    }

    if (donationLink) {
      const msg = `Hello, I would like to enquire about contributing ${formatted} to 24 Hr Life Foundation. Please share the verified official process and details.`;
      donationLink.href = 'https://wa.me/918275474087?text=' + encodeURIComponent(msg);
    }
  }

  amountButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (customInput) customInput.value = '';
      updateDonation(Number(btn.dataset.amount));
    });
  });

  if (customInput) {
    customInput.addEventListener('input', () => {
      const val = Math.max(0, Number(customInput.value || 0));
      amountButtons.forEach(b => b.classList.remove('is-selected'));
      updateDonation(val);
    });
  }

  if (amountButtons.length) {
    updateDonation(chosenAmount);
  }

  // 7. Initiative Category Filter (Projects page)
  const filterTabs = document.querySelectorAll('.filter-tab');
  const projectCards = document.querySelectorAll('.initiative-card');

  if (filterTabs.length && projectCards.length) {
    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        filterTabs.forEach(t => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        const filter = tab.dataset.filter;

        projectCards.forEach(card => {
          if (filter === 'all' || card.dataset.category === filter) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // 8. Work Details Lightbox Dialog (Our Work page)
  const workDetails = {
    education: {
      title: 'Education',
      eyebrow: 'LEARNING & OPPORTUNITY',
      image: 'assets/education.jpg',
      description: 'We encourage learning, student participation and access to educational resources through community-led initiatives, guidance and partnerships with schools and educators.'
    },
    health: {
      title: 'Health',
      eyebrow: 'WELL-BEING & AWARENESS',
      image: 'assets/health.jpg',
      description: 'We promote health awareness and preventive education by supporting responsible outreach and collaboration with qualified healthcare professionals.'
    },
    environment: {
      title: 'Environment',
      eyebrow: 'CARE FOR OUR SHARED HOME',
      image: 'assets/environment.jpg',
      description: 'We encourage practical environmental responsibility through tree plantation, cleanliness, conservation awareness and local community participation.'
    },
    social: {
      title: 'Social Work',
      eyebrow: 'COMMUNITY & DIGNITY',
      image: 'assets/social-work.jpg',
      description: 'We support inclusive community participation and work towards responsible local assistance initiatives based on identified needs.'
    }
  };

  const workDialog = document.getElementById('workDialog');
  if (workDialog) {
    document.querySelectorAll('[data-work]').forEach(card => {
      card.addEventListener('click', () => {
        const item = workDetails[card.dataset.work];
        if (!item) return;

        const img = document.getElementById('workDialogImage');
        if (img) {
          img.src = item.image;
          img.alt = item.title + ' initiative';
        }
        const eyebrow = document.getElementById('workDialogEyebrow');
        if (eyebrow) eyebrow.textContent = item.eyebrow;

        const title = document.getElementById('workDialogTitle');
        if (title) title.textContent = item.title;

        const desc = document.getElementById('workDialogDescription');
        if (desc) desc.textContent = item.description;

        workDialog.showModal();
      });
    });

    const closeBtn = workDialog.querySelector('.work-dialog__close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => workDialog.close());
    }

    workDialog.addEventListener('click', e => {
      if (e.target === workDialog) workDialog.close();
    });
  }

  // 9. Volunteer Form Submission -> WhatsApp
  const volunteerForm = document.getElementById('volunteerForm');
  if (volunteerForm) {
    volunteerForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!volunteerForm.reportValidity()) return;

      const name = document.getElementById('volName').value.trim();
      const phone = document.getElementById('volPhone').value.trim();
      const area = document.getElementById('volArea').value;
      const message = document.getElementById('volMessage').value.trim();

      const text = `Namaste 24 Hr Life Foundation 🙏\n\nI would like to volunteer with your organisation.\n\nName: ${name}\nMobile: ${phone}\nArea of Interest: ${area}\nAbout Me: ${message || 'Not provided'}\n\nPlease let me know the next steps. Thank you!`;

      window.open('https://wa.me/918275474087?text=' + encodeURIComponent(text), '_blank', 'noopener');
      const status = document.getElementById('volunteerStatus');
      if (status) status.textContent = '✓ WhatsApp is opening. Please review and send your message.';
    });
  }

  // 10. Contact Form Submission -> WhatsApp
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!contactForm.reportValidity()) return;

      const name = document.getElementById('contactName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const topic = document.getElementById('contactTopic').value;
      const message = document.getElementById('contactMessage').value.trim();

      const text = `Namaste 24 Hr Life Foundation 🙏\n\nI would like to make an enquiry.\n\nName: ${name}\nEmail: ${email || 'Not provided'}\nTopic: ${topic}\n\nMessage:\n${message}\n\nPlease get back to me at your earliest convenience. Thank you!`;

      window.open('https://wa.me/918275474087?text=' + encodeURIComponent(text), '_blank', 'noopener');
      const status = document.getElementById('contactStatus');
      if (status) status.textContent = '✓ WhatsApp is opening. Please review and send your message.';
    });
  }
});
