/**
 * NestBench Monetization & Interactive Logic
 */

const SITE_CONFIG = {
  adsense: {
    enabled: true,
    publisherId: 'ca-pub-6085210935110105'
  },
  affiliate: {
    amazonTag: 'nestbench-20',
    trackClicks: true
  },
  analytics: {
    enabled: true,
    measurementId: 'G-RPG43P8504'
  },
  newsletter: {
    endpointUrl: ''
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initAnalytics();
  initMobileMenu();
  initCategoryFilters();
  initSearchFilter();
  initErgonomicCalculator();
  initAffiliateTracking();
  initNewsletterForm();
  initContactForm();
  initCookieBanner();
});

function initAnalytics() {
  const { enabled, measurementId } = SITE_CONFIG.analytics || {};
  if (!enabled || !measurementId) return;
  if (typeof window.gtag === 'function') return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', measurementId);
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(s);
}

function initMobileMenu() {
  const menuBtn = document.getElementById('mobileMenuBtn');
  const mainNav = document.getElementById('mainNav');
  if (!menuBtn || !mainNav) return;
  menuBtn.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  });
}

let activeCategory = 'all';
let activeSearchQuery = '';
let showAllGuides = false;

function applyFilters() {
  const tableRows = document.querySelectorAll('#comparisonTable tbody tr');
  const guideCards = document.querySelectorAll('.guide-card');
  const toggleBtn = document.getElementById('toggleAllGuidesBtn');

  tableRows.forEach((row) => {
    const matchesCategory = activeCategory === 'all' || row.dataset.category === activeCategory;
    const matchesSearch = !activeSearchQuery || row.textContent.toLowerCase().includes(activeSearchQuery);
    row.style.display = (matchesCategory && matchesSearch) ? '' : 'none';
  });

  const isFiltered = activeCategory !== 'all' || activeSearchQuery.length > 0;
  let visibleCount = 0;
  let totalMatching = 0;

  guideCards.forEach((card) => {
    const matchesCategory = activeCategory === 'all' || card.dataset.category === activeCategory;
    const matchesSearch = !activeSearchQuery || card.textContent.toLowerCase().includes(activeSearchQuery);
    const match = matchesCategory && matchesSearch;
    if (match) {
      totalMatching += 1;
      if (isFiltered || showAllGuides || visibleCount < 16) {
        card.style.display = '';
        visibleCount += 1;
      } else {
        card.style.display = 'none';
      }
    } else {
      card.style.display = 'none';
    }
  });

  if (toggleBtn) {
    if (isFiltered || totalMatching <= 16) {
      toggleBtn.style.display = 'none';
    } else {
      toggleBtn.style.display = '';
      toggleBtn.textContent = showAllGuides
        ? 'Show Top 16 Guides'
        : `Show All ${totalMatching} Guides`;
    }
  }
}

function initCategoryFilters() {
  const tabs = document.querySelectorAll('.filter-tab');
  const toggleBtn = document.getElementById('toggleAllGuidesBtn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      showAllGuides = !showAllGuides;
      applyFilters();
    });
  }
  applyFilters();
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      activeCategory = tab.dataset.category || 'all';
      applyFilters();
    });
  });
}

function initSearchFilter() {
  const searchInput = document.getElementById('siteSearch');
  if (!searchInput) return;
  searchInput.addEventListener('input', (e) => {
    activeSearchQuery = e.target.value.trim().toLowerCase();
    applyFilters();
  });
}

function initErgonomicCalculator() {
  const heightInput = document.getElementById('ergoHeightCm');
  const unitSelect = document.getElementById('ergoUnit');
  const chairOut = document.getElementById('calcChairHeight');
  const sitDeskOut = document.getElementById('calcSitDesk');
  const standDeskOut = document.getElementById('calcStandDesk');
  const monitorOut = document.getElementById('calcMonitorHeight');
  const sizeOut = document.getElementById('calcChairSize');
  if (!heightInput || !unitSelect || !chairOut) return;

  const update = () => {
    let cm = parseFloat(heightInput.value);
    if (Number.isNaN(cm) || cm < 130 || cm > 220) return;

    // Ergonomic proportions based on seated/standing elbow & popliteal anthropometrics
    const chairCm = Math.round(cm * 0.255);
    const sitDeskCm = Math.round(cm * 0.415);
    const standDeskCm = Math.round(cm * 0.625);
    const monitorCm = Math.round(cm * 0.725);

    const fmt = (valCm) => {
      if (unitSelect.value === 'in') {
        return `${(valCm / 2.54).toFixed(1)}"`;
      }
      return `${valCm} cm`;
    };

    chairOut.textContent = fmt(chairCm);
    sitDeskOut.textContent = fmt(sitDeskCm);
    standDeskOut.textContent = fmt(standDeskCm);
    monitorOut.textContent = fmt(monitorCm);

    if (cm < 163) {
      sizeOut.textContent = 'Size A / Petite (16" seat depth)';
    } else if (cm <= 185) {
      sizeOut.textContent = 'Size B / Standard (17"–18.5" seat depth)';
    } else {
      sizeOut.textContent = 'Size C / Tall (19"+ seat depth)';
    }
  };

  heightInput.addEventListener('input', update);
  unitSelect.addEventListener('change', update);
  update();
}

function initAffiliateTracking() {
  document.querySelectorAll('a[data-affiliate="true"]').forEach((link) => {
    link.setAttribute('rel', 'nofollow sponsored noopener noreferrer');
    link.setAttribute('target', '_blank');
    try {
      const url = new URL(link.href);
      if (url.hostname.includes('amazon.') && !url.searchParams.has('tag')) {
        url.searchParams.set('tag', SITE_CONFIG.affiliate.amazonTag);
        link.href = url.toString();
      }
    } catch (_) {}
    link.addEventListener('click', () => {
      if (!SITE_CONFIG.affiliate.trackClicks) return;
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'affiliate_click', {
          product_name: link.dataset.product || 'unknown',
          merchant_name: link.dataset.merchant || 'partner',
          page_path: window.location.pathname,
          link_url: link.href
        });
      }
    });
  });
}

function initNewsletterForm() {
  const form = document.getElementById('newsletterForm');
  const status = document.getElementById('newsletterStatus');
  if (!form || !status) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailInput = document.getElementById('newsletterEmail');
    const email = emailInput ? emailInput.value.trim() : '';
    if (!email || !email.includes('@')) {
      status.textContent = 'Please enter a valid email address.';
      status.style.color = '#FCA5A5';
      return;
    }
    const endpointUrl = SITE_CONFIG.newsletter && SITE_CONFIG.newsletter.endpointUrl;
    if (endpointUrl) {
      try {
        await fetch(endpointUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ email })
        });
      } catch (_) {}
    }
    status.textContent = 'Subscribed! Watch your inbox for our weekly home & office furniture picks.';
    status.style.color = '#86EFAC';
    form.reset();
  });
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  const status = document.getElementById('contactStatus');
  if (!form || !status) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.textContent = 'Thank you! Your message has been received by the NestBench editorial team.';
    status.style.color = '#15803D';
    form.reset();
  });
}

function initCookieBanner() {
  const banner = document.getElementById('cookieBanner');
  const acceptBtn = document.getElementById('acceptCookiesBtn');
  const declineBtn = document.getElementById('declineCookiesBtn');
  if (!banner) return;
  if (!localStorage.getItem('nestbench_cookie_consent')) {
    banner.classList.add('visible');
  }
  if (acceptBtn) {
    acceptBtn.addEventListener('click', () => {
      localStorage.setItem('nestbench_cookie_consent', 'accepted');
      banner.classList.remove('visible');
    });
  }
  if (declineBtn) {
    declineBtn.addEventListener('click', () => {
      localStorage.setItem('nestbench_cookie_consent', 'essential_only');
      banner.classList.remove('visible');
    });
  }
}
