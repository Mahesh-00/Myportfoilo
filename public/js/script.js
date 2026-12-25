/**
 * Doddimidi Mahesh - Data Analyst Portfolio Script
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  const themeToggle = document.getElementById('theme-toggle');
  const form = document.getElementById('contact-form');
  const formMessage = document.getElementById('form-message');
  const submitBtn = document.getElementById('submit-btn');
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const projectModal = document.getElementById('project-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalBodyContent = document.getElementById('modal-body-content');
  const navItems = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id], main[id]');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  let lastFocusedElement = null;

  /* --------------------------------------------------------------------------
     1. Subtle Decorative Data-Themed Background Canvas
     -------------------------------------------------------------------------- */
  const canvas = document.getElementById('data-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = window.innerWidth;
    let height = window.innerHeight;
    let nodes = [];
    let animFrameId = null;

    function setupCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(28, Math.max(12, Math.floor(width / 55)));
      nodes = Array.from({ length: count }, (_, idx) => ({
        x: (width / Math.max(count - 1, 1)) * idx,
        baseY: height * (0.28 + Math.sin(idx * 0.7) * 0.14 + (idx % 3) * 0.08),
        phase: idx * 0.55,
        speed: 0.012 + (idx % 4) * 0.003,
      }));
    }

    function drawBackground() {
      const isLight = document.body.classList.contains('light');
      ctx.clearRect(0, 0, width, height);

      // Subtle data grid
      ctx.strokeStyle = isLight ? 'rgba(37, 99, 235, 0.045)' : 'rgba(59, 130, 246, 0.06)';
      ctx.lineWidth = 1;
      const step = 72;
      for (let x = 0; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Subtle animated trend series
      if (nodes.length > 1) {
        ctx.beginPath();
        nodes.forEach((node, i) => {
          const y = node.baseY + (prefersReducedMotion ? 0 : Math.sin(node.phase) * 14);
          if (i === 0) ctx.moveTo(node.x, y);
          else ctx.lineTo(node.x, y);
        });
        ctx.strokeStyle = isLight ? 'rgba(13, 148, 136, 0.18)' : 'rgba(20, 184, 166, 0.2)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        nodes.forEach((node) => {
          const y = node.baseY + (prefersReducedMotion ? 0 : Math.sin(node.phase) * 14);
          ctx.beginPath();
          ctx.arc(node.x, y, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = isLight ? 'rgba(37, 99, 235, 0.22)' : 'rgba(59, 130, 246, 0.28)';
          ctx.fill();
          if (!prefersReducedMotion) node.phase += node.speed;
        });
      }

      if (!prefersReducedMotion) {
        animFrameId = requestAnimationFrame(drawBackground);
      }
    }

    setupCanvas();
    drawBackground();
    window.addEventListener('resize', () => {
      setupCanvas();
      if (prefersReducedMotion) drawBackground();
    });
  }

  /* --------------------------------------------------------------------------
     2. Scroll Reveal & Scrollspy
     -------------------------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');
  if (prefersReducedMotion) {
    revealElements.forEach((el) => el.classList.add('visible'));
  } else if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('visible'));
  }

  function updateScrollspy() {
    let currentSection = 'home';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 130;
      if (window.pageYOffset >= sectionTop) {
        currentSection = section.getAttribute('id');
      }
    });

    navItems.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSection}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateScrollspy, { passive: true });
  updateScrollspy();

  /* --------------------------------------------------------------------------
     3. Count-Up Numbers (Real Figures Only)
     -------------------------------------------------------------------------- */
  const countUpEls = document.querySelectorAll('.count-up');

  function formatCount(value, decimals, suffix = '') {
    const fixed = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toLocaleString('en-US');
    return `${fixed}${suffix}`;
  }

  function animateCount(el) {
    const target = parseFloat(el.dataset.target || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';

    if (prefersReducedMotion) {
      el.textContent = formatCount(target, decimals, suffix);
      return;
    }

    const duration = 1100;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatCount(target * eased, decimals, suffix);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = formatCount(target, decimals, suffix);
      }
    }

    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    countUpEls.forEach((el) => countObserver.observe(el));
  } else {
    countUpEls.forEach((el) => animateCount(el));
  }

  /* --------------------------------------------------------------------------
     4. Theme Toggle & LocalStorage Persistence
     -------------------------------------------------------------------------- */
  const savedTheme = localStorage.getItem('mahesh-portfolio-theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light');
    if (themeToggle) themeToggle.innerHTML = '<span class="theme-icon" aria-hidden="true">🌙</span>';
  }

  themeToggle?.addEventListener('click', () => {
    document.body.classList.toggle('light');
    const isLight = document.body.classList.contains('light');
    localStorage.setItem('mahesh-portfolio-theme', isLight ? 'light' : 'dark');
    themeToggle.innerHTML = `<span class="theme-icon" aria-hidden="true">${isLight ? '🌙' : '☀️'}</span>`;
  });

  /* --------------------------------------------------------------------------
     5. Mobile Navigation Menu
     -------------------------------------------------------------------------- */
  function setMenuOpen(isOpen) {
    navLinks?.classList.toggle('open', isOpen);
    menuToggle?.setAttribute('aria-expanded', String(isOpen));
  }

  menuToggle?.addEventListener('click', () => {
    const isOpen = !navLinks?.classList.contains('open');
    setMenuOpen(isOpen);
  });

  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('click', (e) => {
    if (!navLinks?.contains(e.target) && !menuToggle?.contains(e.target)) {
      setMenuOpen(false);
    }
  });

  /* --------------------------------------------------------------------------
     6. Zippto Interactive City Chart (Real Data from reports/unit_economics_city.csv)
     -------------------------------------------------------------------------- */
  const zipptoCityData = [
    { city: 'Bengaluru', orders: 10070, density: 44.96, cm: -1.77 },
    { city: 'Mumbai', orders: 8973, density: 40.06, cm: -9.41 },
    { city: 'Gurugram', orders: 5239, density: 23.39, cm: -50.65 },
    { city: 'Hyderabad', orders: 5061, density: 22.59, cm: -52.14 },
  ];

  const zipptoChartContainer = document.getElementById('zippto-interactive-chart');
  const chartToggleBtns = document.querySelectorAll('.chart-toggle-btn');

  function renderZipptoChart(metric = 'orders') {
    if (!zipptoChartContainer) return;

    const maxVal =
      metric === 'orders'
        ? 10070
        : metric === 'density'
          ? 50
          : 55;

    zipptoChartContainer.innerHTML = zipptoCityData
      .map((row) => {
        let pct = 0;
        let displayVal = '';
        let barClass = 'zippto-bar-fill';

        if (metric === 'orders') {
          pct = (row.orders / maxVal) * 100;
          displayVal = `${row.orders.toLocaleString('en-US')} orders`;
        } else if (metric === 'density') {
          pct = (row.density / maxVal) * 100;
          displayVal = `${row.density.toFixed(2)} / night`;
        } else {
          pct = (Math.abs(row.cm) / maxVal) * 100;
          displayVal = `-\u20B9${Math.abs(row.cm).toFixed(2)}`;
          barClass += ' negative';
        }

        return `
          <div class="zippto-bar-row">
            <div class="zippto-bar-meta">
              <span class="zippto-city">${row.city}</span>
              <span class="zippto-value">${displayVal}</span>
            </div>
            <div class="zippto-bar-track">
              <div class="${barClass}" style="width: ${Math.max(pct, 6).toFixed(1)}%"></div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  chartToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      chartToggleBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderZipptoChart(btn.dataset.metric || 'orders');
    });
  });

  renderZipptoChart('orders');

  /* --------------------------------------------------------------------------
     6b. Project Category Filters
     -------------------------------------------------------------------------- */
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter') || 'all';

      projectCards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(' ');
        const show = filter === 'all' || categories.includes(filter);
        card.style.display = show ? '' : 'none';
      });
    });
  });

  /* --------------------------------------------------------------------------
     7. Project Case Study Modals (Problem, Data, Approach, Insights, Tools)
     -------------------------------------------------------------------------- */
  const caseStudies = {
    zippto: {
      title: 'Zippto Night Owl Analysis',
      subtitle: 'Business Impact, Customer Behaviour & Unit Economics',
      github: 'https://github.com/Mahesh-00/zippto-night-owl-analysis',
      demo: 'https://zippto-night-owl-analysis-xnffkw7pzbmqszrvm7ar3n.streamlit.app/',
      problem:
        'Zippto launched 00:00–04:00 IST ("Night Owl") delivery across 16 night-enabled dark stores alongside a 42,000-user free-delivery A/B test. The CFO raised concerns about night-time losses while the Growth team hypothesized habit formation.',
      data:
        'Reconciled 340,249 raw order rows across Bengaluru, Mumbai, Gurugram, and Hyderabad into 325,642 unique base orders (316,981 delivered, 8,661 cancelled) over Weeks 1–16, stored in a normalized 8-table MySQL and TiDB Cloud schema.',
      approach:
        'Built a reproducible data cleaning pipeline (UTC/IST normalization, city standardization, deduplication, QA/refund separation), answered 12 business questions in SQL and Python, modeled unit economics across 896 store-nights, evaluated the 42,000-user A/B test, and deployed a 12-page Streamlit BI dashboard.',
      insights: [
        'Night orders accounted for 16.89% of post-launch volume (29,343 of 173,726 orders) with an 85.72% customer repeat rate.',
        'Overall Night Contribution Margin was -\u20B9631,513.43 (-\u20B921.52/order); break-even requires 47.22 orders/store-night vs 32.75 actual.',
        'Bengaluru (44.96 orders/night, -\u20B91.77 CM/order) and Mumbai (40.06, -\u20B99.41) are near break-even, whereas Gurugram (-\u20B950.65) and Hyderabad (-\u20B952.14) drive most losses.',
        'Free-delivery A/B test lifted night orders/user by +14.86% (p = 1.66e-10) but cut variable CM/order by -39.89% and showed novelty decay from +36.57% (Week 9) to -0.03% (Week 16).',
      ],
      tools: ['Python', 'SQL', 'MySQL', 'TiDB Cloud', 'Pandas', 'SciPy', 'Streamlit', 'Plotly'],
    },
    sales: {
      title: 'Sales Report Generation and Analytics',
      subtitle: 'PySpark & Pandas Sales Reporting Pipeline',
      github: 'https://github.com/Mahesh-00/Sales-Report-Generation-and-Analytics-using-Apache-Spark',
      problem:
        'Aggregating product and category-level sales metrics into repeatable revenue reports and charts.',
      data:
        '100 generated sales records across 5 products (laptop, phone, tablet, headphones, smartwatch) and 2 categories (electronics, accessories) with price and quantity.',
      approach:
        'Built a PySpark and Pandas pipeline that computes revenue (price * quantity), calculates average revenue per category, aggregates product revenue, category revenue, and top products by quantity, exports product_sales.csv, and generates Matplotlib bar/line and pie charts.',
      insights: [
        'Combines Pandas category averages with PySpark groupBy aggregations for revenue and unit volume.',
        'Exports summary product sales to product_sales.csv alongside visual distribution charts.',
      ],
      tools: ['Apache Spark', 'PySpark', 'Pandas', 'Matplotlib'],
    },
    graphone: {
      title: 'GraphOne Pipeline',
      subtitle: 'Fault-Tolerant Async AI Data Ingestion Pipeline',
      github: 'https://github.com/Mahesh-00/GraphonePipeline',
      problem:
        'Tracking AI startups, products, research papers, jobs, and news across heterogeneous web sources requires resilient scraping, deduplication, and structured extraction.',
      data:
        'Unstructured web pages, feeds, and APIs covering AI startups, products, research papers (arXiv), job listings, and news articles.',
      approach:
        'Built an asynchronous Python pipeline using aiohttp and Playwright scrapers, canonical URL hashing with 24-hour freshness filtering, a multi-tier LLM fallback chain with retry/backoff and dead-letter queuing, deterministic entity resolution, and SQLite (aiosqlite) persistence (note: repository code uses SQLite via aiosqlite).',
      insights: [
        'Multi-tier LLM fallback with exponential backoff and jitter prevents single-provider rate-limit bottlenecks.',
        'Dead-letter queuing and raw document storage preserve failed records for inspection and replay.',
        'Freshness filtering and URL hashing avoid duplicate LLM extraction calls.',
      ],
      tools: ['Python', 'AsyncIO', 'Playwright', 'SQLite (aiosqlite)', 'LLM Orchestration', 'PyTest'],
    },
    voice: {
      title: 'Real-Time Voice Translator',
      subtitle: 'Multilingual Speech-to-Speech Pipeline',
      problem:
        'Communicating across languages in real time requires low-friction conversion from spoken audio to translated speech.',
      data:
        'Live spoken audio streams across multiple supported languages.',
      approach:
        'Developed an offline/online multilingual voice translator chaining speech-to-text recognition, language translation, and text-to-speech synthesis in Python.',
      insights: [
        'Unified speech recognition, translation, and audio playback into a single streamlined workflow.',
        'Supports both online and offline translation modes depending on connectivity.',
      ],
      tools: ['Python', 'Speech-to-Text APIs', 'Translation', 'Text-to-Speech'],
    },
    farm: {
      title: 'Farm to Market',
      subtitle: 'Farmer-as-Price-Maker Django Web Platform',
      github: 'https://github.com/Mahesh-00/Farm2Markets',
      problem:
        'Farmers often lack a direct digital channel to publish their own crop prices without intermediaries.',
      data:
        'Relational SQLite tables storing Django User accounts, Farmer profiles (name, contact, location, email), and Crop listings (name, price, farmer foreign key).',
      approach:
        'Built a Django web application with farmer registration and email-based authentication, a farmer directory view, a crop creation form, and a crop listing view joining crops with farmer details.',
      insights: [
        'Allows farmers to register accounts and set crop prices directly via create_crop.',
        'Uses select_related(\'farmer\') in crops_list to display farmer and crop details together.',
      ],
      tools: ['Python', 'Django', 'SQLite', 'HTML Templates'],
    },
    movie: {
      title: 'Movie Recommendation Engine',
      subtitle: 'PySpark Ratings Analysis & Snowflake SQL Queries',
      github: 'https://github.com/Mahesh-00/Movie-Recommendation-system',
      problem:
        'Exploring large movie rating datasets to surface top-rated films, genre trends, and similar-movie recommendations.',
      data:
        'rating.csv and movie.csv joined on movieId in PySpark, plus a Snowflake MOVIE table (MOVIE_ID, MOVIE_NAME, GENRE) in RECOMMENDATION_DB.',
      approach:
        'Used PySpark DataFrames to compute top-rated movies (>50 ratings), most popular movies, most active users, genre-wise average ratings, user-overlap recommendations (users who rated Toy Story 1995 >= 4), and a Matplotlib bar chart, alongside a Snowflake SQL genre self-join query.',
      insights: [
        'Combined distributed PySpark aggregations with Snowflake warehouse SQL setup (REC_WAREHOUSE).',
        'Visualized top 10 rated movies with average ratings using Matplotlib.',
      ],
      tools: ['PySpark', 'Snowflake SQL', 'Pandas', 'Matplotlib'],
    },
  };

  function openModal(projectId) {
    const data = caseStudies[projectId];
    if (!data || !modalBodyContent || !projectModal) return;

    lastFocusedElement = document.activeElement;

    const linksHtml = [
      data.github
        ? `<a href="${data.github}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">GitHub Repo</a>`
        : '',
      data.demo
        ? `<a href="${data.demo}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Live Demo</a>`
        : '',
    ]
      .filter(Boolean)
      .join('');

    modalBodyContent.innerHTML = `
      <div class="modal-header">
        <h2 id="modal-title">${data.title}</h2>
        <p class="modal-subtitle">${data.subtitle}</p>
      </div>
      <div class="modal-body">
        <div class="case-study-block">
          <h4>Problem</h4>
          <p>${data.problem}</p>
        </div>
        <div class="case-study-block">
          <h4>Data</h4>
          <p>${data.data}</p>
        </div>
        <div class="case-study-block">
          <h4>Approach</h4>
          <p>${data.approach}</p>
        </div>
        <div class="case-study-block">
          <h4>Insights</h4>
          <ul class="modal-feature-list">
            ${data.insights.map((item) => `<li>${item}</li>`).join('')}
          </ul>
        </div>
        <div class="case-study-block">
          <h4>Tools</h4>
          <div class="project-tags">
            ${data.tools.map((tool) => `<span class="tech-tag highlight">${tool}</span>`).join('')}
          </div>
        </div>
      </div>
      ${linksHtml ? `<div class="modal-footer">${linksHtml}</div>` : ''}
    `;

    projectModal.classList.add('active');
    projectModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalCloseBtn?.focus();
  }

  function closeModal() {
    if (!projectModal) return;
    projectModal.classList.remove('active');
    projectModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  document.querySelectorAll('.open-modal-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.getAttribute('data-project'));
    });
  });

  modalCloseBtn?.addEventListener('click', closeModal);
  projectModal?.addEventListener('click', (e) => {
    if (e.target === projectModal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && projectModal?.classList.contains('active')) {
      closeModal();
    }
  });

  /* --------------------------------------------------------------------------
     8. Copy Email & Toast Notifications
     -------------------------------------------------------------------------- */
  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  copyEmailBtn?.addEventListener('click', async () => {
    const email = 'maheshpatel.doddimidi@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      showToast('Email copied to clipboard');
    } catch {
      showToast(`Email: ${email}`);
    }
  });

  /* --------------------------------------------------------------------------
     9. Web3Forms Contact Form Submission
     -------------------------------------------------------------------------- */
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    if (formMessage) {
      formMessage.textContent = 'Sending your message...';
      formMessage.className = 'form-message';
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Sending...</span>';
    }

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to send message. Please try emailing directly.');
      }

      if (formMessage) {
        formMessage.textContent = 'Message sent successfully. Thank you for reaching out.';
        formMessage.className = 'form-message success';
      }
      showToast('Message sent successfully');
      form.reset();
    } catch (error) {
      if (formMessage) {
        formMessage.textContent = error.message || 'Failed to send message. Please email maheshpatel.doddimidi@gmail.com directly.';
        formMessage.className = 'form-message error';
      }
      showToast('Could not send message');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `
          <span>Send Message</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
        `;
      }
    }
  });
});
