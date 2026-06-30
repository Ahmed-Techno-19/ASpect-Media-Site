// ============================================
// ASpect Media - Main JavaScript
// Reads data from JSON and renders the site
// ============================================

let currentLang = localStorage.getItem('aspect-lang') || 'ar';
let siteData = null;

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', async () => {
  await loadData();
  initLanguage();
  renderSite();
  initNavbar();
  initAnimations();
  initForms();
});

// ============================================
// LOAD DATA FROM JSON
// ============================================
async function loadData() {
  try {
    const response = await fetch('data/site-data.json');
    siteData = await response.json();
  } catch (error) {
    console.error('Error loading site data:', error);
  }
}

// ============================================
// LANGUAGE SYSTEM
// ============================================
function initLanguage() {
  document.body.setAttribute('dir', currentLang === 'ar' ? 'rtl' : 'ltr');
  document.documentElement.lang = currentLang;
}

function toggleLanguage() {
  currentLang = currentLang === 'ar' ? 'en' : 'ar';
  localStorage.setItem('aspect-lang', currentLang);
  initLanguage();
  renderSite();
}

function t(key) {
  if (!siteData) return key;
  const keys = key.split('.');
  let value = siteData;
  for (const k of keys) {
    if (value && value[k] !== undefined) {
      value = value[k];
    } else {
      return key;
    }
  }
  if (typeof value === 'object' && value[currentLang] !== undefined) {
    return value[currentLang];
  }
  return value || key;
}

// ============================================
// RENDER SITE
// ============================================
function renderSite() {
  if (!siteData) return;

  renderNav();
  renderHero();
  renderAbout();
  renderServices();
  renderContact();
  renderApply();
  renderFooter();
  renderStats();
}

// ============================================
// NAVBAR
// ============================================
function renderNav() {
  const navLinks = document.querySelector('.nav-links');
  if (!navLinks) return;

  navLinks.innerHTML = `
    <li><a href="#home" class="${currentLang === 'ar' ? 'active' : ''}">${t('nav.home')}</a></li>
    <li><a href="#services">${t('nav.services')}</a></li>
    <li><a href="#contact">${t('nav.contact')}</a></li>
    <li><a href="#apply" class="nav-cta">${t('nav.apply')}</a></li>
  `;

  // Update lang toggle text
  const langBtn = document.querySelector('.lang-toggle');
  if (langBtn) {
    langBtn.textContent = currentLang === 'ar' ? 'EN' : 'عربي';
  }

  // Re-attach click handlers
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
          // Close mobile menu
          document.querySelector('.nav-links').classList.remove('open');
        }
      }
    });
  });
}

function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  // Scroll effect
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Mobile menu toggle
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // Active section highlighting
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  });
}

// ============================================
// HERO
// ============================================
function renderHero() {
  const heroTitle = document.querySelector('.hero-content h1');
  const heroSubtitle = document.querySelector('.hero-content .subtitle');
  const heroCta = document.querySelector('.hero-cta');

  if (heroTitle) heroTitle.innerHTML = t('hero.title');
  if (heroSubtitle) heroSubtitle.textContent = t('hero.subtitle');
  if (heroCta) {
    heroCta.innerHTML = `${t('hero.cta')} <span>→</span>`;
    heroCta.href = '#services';
  }
}

// ============================================
// ABOUT
// ============================================
function renderAbout() {
  const aboutText = document.querySelector('.about-text');
  if (aboutText) aboutText.textContent = t('company.description');
}

// ============================================
// SERVICES
// ============================================
function renderServices() {
  const servicesGrid = document.querySelector('.services-grid');
  if (!servicesGrid || !siteData) return;

  servicesGrid.innerHTML = '';
  siteData.services.forEach((service, index) => {
    const card = document.createElement('div');
    card.className = 'service-card fade-in stagger-' + (index + 1);
    card.innerHTML = `
      <span class="service-icon">${service.icon}</span>
      <h3>${t(`services.${index}.title`)}</h3>
      <p>${t(`services.${index}.description`)}</p>
    `;
    servicesGrid.appendChild(card);
  });
}

// ============================================
// STATS
// ============================================
async function renderStats() {
  try {
    const response = await fetch('data/stats.json');
    const statsData = await response.json();
    const statsGrid = document.querySelector('.stats-grid');
    if (!statsGrid) return;

    statsGrid.innerHTML = '';
    statsData.stats.forEach((stat, index) => {
      const item = document.createElement('div');
      item.className = 'stat-item fade-in stagger-' + (index + 1);
      item.innerHTML = `
        <div class="stat-value">${stat.value}</div>
        <div class="stat-label">${stat.label[currentLang]}</div>
      `;
      statsGrid.appendChild(item);
    });
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

// ============================================
// CONTACT
// ============================================
function renderContact() {
  const contactTitle = document.querySelector('.contact-section .section-header h2');
  const contactSubtitle = document.querySelector('.contact-section .section-header p');

  if (contactTitle) contactTitle.innerHTML = t('contact.title');
  if (contactSubtitle) contactSubtitle.textContent = t('contact.subtitle');

  // Update contact info
  const emailLink = document.querySelector('.contact-email a');
  const phoneLink = document.querySelector('.contact-phone a');
  const whatsappLink = document.querySelector('.contact-whatsapp a');

  if (emailLink) {
    emailLink.textContent = siteData.company.email;
    emailLink.href = 'mailto:' + siteData.company.email;
  }
  if (phoneLink) {
    phoneLink.textContent = siteData.company.phone;
    phoneLink.href = 'tel:' + siteData.company.phone;
  }
  if (whatsappLink) {
    whatsappLink.textContent = siteData.company.whatsapp;
    whatsappLink.href = 'https://wa.me/' + siteData.company.whatsapp.replace(/[^0-9]/g, '');
  }

  // Update form labels
  const nameLabel = document.querySelector('#contact-form label[for="contact-name"]');
  const emailLabel = document.querySelector('#contact-form label[for="contact-email"]');
  const messageLabel = document.querySelector('#contact-form label[for="contact-message"]');
  const submitBtn = document.querySelector('#contact-form .submit-btn');

  if (nameLabel) nameLabel.textContent = t('contact.form.name');
  if (emailLabel) emailLabel.textContent = t('contact.form.email');
  if (messageLabel) messageLabel.textContent = t('contact.form.message');
  if (submitBtn) submitBtn.textContent = t('contact.form.submit');
}

// ============================================
// APPLY / BOOKING
// ============================================
function renderApply() {
  const applyTitle = document.querySelector('.apply-section .section-header h2');
  const applySubtitle = document.querySelector('.apply-section .section-header p');

  if (applyTitle) applyTitle.innerHTML = t('apply.title');
  if (applySubtitle) applySubtitle.textContent = t('apply.subtitle');

  // Update form labels
  const nameLabel = document.querySelector('#apply-form label[for="apply-name"]');
  const emailLabel = document.querySelector('#apply-form label[for="apply-email"]');
  const phoneLabel = document.querySelector('#apply-form label[for="apply-phone"]');
  const serviceLabel = document.querySelector('#apply-form label[for="apply-service"]');
  const detailsLabel = document.querySelector('#apply-form label[for="apply-details"]');
  const submitBtn = document.querySelector('#apply-form .submit-btn');

  if (nameLabel) nameLabel.textContent = t('apply.form.name');
  if (emailLabel) emailLabel.textContent = t('apply.form.email');
  if (phoneLabel) phoneLabel.textContent = t('apply.form.phone');
  if (serviceLabel) serviceLabel.textContent = t('apply.form.service');
  if (detailsLabel) detailsLabel.textContent = t('apply.form.details');
  if (submitBtn) submitBtn.textContent = t('apply.form.submit');

  // Update service options
  const serviceSelect = document.querySelector('#apply-service');
  if (serviceSelect && siteData) {
    serviceSelect.innerHTML = '';
    siteData.apply.form.services_list.forEach((service, index) => {
      const option = document.createElement('option');
      option.value = service[currentLang];
      option.textContent = service[currentLang];
      serviceSelect.appendChild(option);
    });
  }
}

// ============================================
// FOOTER
// ============================================
function renderFooter() {
  const copyright = document.querySelector('.footer-bottom');
  if (copyright && siteData) {
    copyright.textContent = siteData.footer.copyright[currentLang];
  }

  const emailLink = document.querySelector('.footer-email');
  const phoneLink = document.querySelector('.footer-phone');
  const whatsappLink = document.querySelector('.footer-whatsapp');

  if (emailLink) {
    emailLink.textContent = siteData.company.email;
    emailLink.href = 'mailto:' + siteData.company.email;
  }
  if (phoneLink) {
    phoneLink.textContent = siteData.company.phone;
    phoneLink.href = 'tel:' + siteData.company.phone;
  }
  if (whatsappLink) {
    whatsappLink.href = 'https://wa.me/' + siteData.company.whatsapp.replace(/[^0-9]/g, '');
  }
}

// ============================================
// ANIMATIONS
// ============================================
function initAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.fade-in').forEach(el => {
    observer.observe(el);
  });
}

// ============================================
// FORMS
// ============================================
function initForms() {
  // Contact form
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      // Formspree handles the actual submission
      // This is just for UX enhancement
      showSuccess(contactForm);
    });
  }

  // Apply form
  const applyForm = document.getElementById('apply-form');
  if (applyForm) {
    applyForm.addEventListener('submit', (e) => {
      // Formspree handles the actual submission
      // The success page will be shown by Formspree
    });
  }
}

function showSuccess(form) {
  const successDiv = form.querySelector('.success-message');
  if (successDiv) {
    successDiv.classList.add('show');
    form.reset();
    setTimeout(() => {
      successDiv.classList.remove('show');
    }, 5000);
  }
}
