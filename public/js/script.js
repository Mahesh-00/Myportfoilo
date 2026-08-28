/**
 * Doddimidi Mahesh - Interactive Portfolio Engine
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const typedText = document.getElementById('typed-text');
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
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  const navItems = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id], main[id]');

  /* --------------------------------------------------------------------------
     1. Interactive Neural Mesh / Constellation Canvas
     -------------------------------------------------------------------------- */
  const canvas = document.getElementById('particles');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let dpr = window.devicePixelRatio || 1;

    let particles = [];
    const maxParticles = Math.min(65, Math.floor(window.innerWidth / 20));
    const connectionDistance = 140;

    let mouse = { x: null, y: null, radius: 150 };

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
      mouse.x = null;
      mouse.y = null;
    });

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.7;
        this.vy = (Math.random() - 0.5) * 0.7;
        this.radius = Math.random() * 2 + 1;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;

        // Subtle mouse interaction
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            this.x -= (dx / dist) * force * 1.2;
            this.y -= (dy / dist) * force * 1.2;
          }
        }
      }

      draw() {
        const isLight = document.body.classList.contains('light');
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? 'rgba(37, 99, 235, 0.5)' : 'rgba(59, 130, 246, 0.7)';
        ctx.fill();
      }
    }

    function initCanvas() {
      dpr = window.devicePixelRatio || 1;
      width = canvas.width = window.innerWidth * dpr;
      height = canvas.height = window.innerHeight * dpr;
      ctx.scale(dpr, dpr);
      width = window.innerWidth;
      height = window.innerHeight;

      particles = [];
      for (let i = 0; i < maxParticles; i++) {
        particles.push(new Particle());
      }
    }

    function connectParticles() {
      const isLight = document.body.classList.contains('light');
      const lineColor = isLight ? '37, 99, 235' : '96, 165, 250';

      for (let a = 0; a < particles.length; a++) {
        for (let b = a + 1; b < particles.length; b++) {
          const dx = particles[a].x - particles[b].x;
          const dy = particles[a].y - particles[b].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectionDistance) {
            const opacity = (1 - dist / connectionDistance) * 0.25;
            ctx.strokeStyle = `rgba(${lineColor}, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.stroke();
          }
        }

        // Connect with mouse
        if (mouse.x !== null && mouse.y !== null) {
          const dx = particles[a].x - mouse.x;
          const dy = particles[a].y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < connectionDistance) {
            const opacity = (1 - dist / connectionDistance) * 0.35;
            ctx.strokeStyle = `rgba(${lineColor}, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
    }

    function animateCanvas() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      connectParticles();
      requestAnimationFrame(animateCanvas);
    }

    initCanvas();
    animateCanvas();
    window.addEventListener('resize', initCanvas);
  }

  /* --------------------------------------------------------------------------
     2. Typing Text Effect
     -------------------------------------------------------------------------- */
  const phrases = [
    'AI & Machine Learning Systems.',
    'Fault-Tolerant Data Pipelines.',
    'Intelligent LLM Workflows.',
    'Predictive & Distributed Analytics.',
  ];
  let phraseIdx = 0;
  let charIdx = 0;
  let isDeleting = false;

  function typeEffect() {
    if (!typedText) return;
    const currentPhrase = phrases[phraseIdx];

    if (!isDeleting) {
      typedText.textContent = currentPhrase.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === currentPhrase.length) {
        isDeleting = true;
        setTimeout(typeEffect, 1400);
        return;
      }
    } else {
      typedText.textContent = currentPhrase.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        isDeleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
      }
    }

    setTimeout(typeEffect, isDeleting ? 40 : 80);
  }
  typeEffect();

  /* --------------------------------------------------------------------------
     3. Scrollspy & Reveal Animations
     -------------------------------------------------------------------------- */
  function revealOnScroll() {
    document.querySelectorAll('.reveal').forEach((item) => {
      const rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight - 60) {
        item.classList.add('visible');
      }
    });

    // Scrollspy
    let currentSection = '';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 120;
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

  window.addEventListener('scroll', revealOnScroll);
  revealOnScroll();

  /* --------------------------------------------------------------------------
     4. Theme Toggle & LocalStorage Persistence
     -------------------------------------------------------------------------- */
  const savedTheme = localStorage.getItem('mahesh-portfolio-theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light');
    if (themeToggle) themeToggle.innerHTML = '<span class="theme-icon">🌙</span>';
  }

  themeToggle?.addEventListener('click', () => {
    document.body.classList.toggle('light');
    const isLight = document.body.classList.contains('light');
    localStorage.setItem('mahesh-portfolio-theme', isLight ? 'light' : 'dark');
    themeToggle.innerHTML = `<span class="theme-icon">${isLight ? '🌙' : '☀️'}</span>`;
  });

  /* --------------------------------------------------------------------------
     5. Mobile Navigation Menu
     -------------------------------------------------------------------------- */
  menuToggle?.addEventListener('click', () => {
    navLinks?.classList.toggle('open');
  });

  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks?.classList.remove('open');
    });
  });

  document.addEventListener('click', (e) => {
    if (!navLinks?.contains(e.target) && !menuToggle?.contains(e.target)) {
      navLinks?.classList.remove('open');
    }
  });

  /* --------------------------------------------------------------------------
     6. Project Category Filter
     -------------------------------------------------------------------------- */
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach((card) => {
        const categories = card.getAttribute('data-category') || '';
        if (filterValue === 'all' || categories.includes(filterValue)) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 10);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });

  /* --------------------------------------------------------------------------
     7. Project Architecture & Deep-Dive Modals
     -------------------------------------------------------------------------- */
  const projectDetailsData = {
    graphone: {
      title: 'GraphOne / FrontierAtlas AI Ingestion Pipeline',
      subtitle: 'Fault-Tolerant Async Ingestion & LLM Intelligence Graph',
      github: 'https://github.com/Mahesh-00/GraphonePipeline',
      architecture: `[Source Registry: config.py]
      │
      ▼
[Async Scrapers (aiohttp + Playwright)]
  ├─ ArxivScraper (Real arXiv API & GitHub API)
  ├─ DirectoryScraper (Startups / Products)
  ├─ NewsListingScraper + ArticleFetcher
  └─ JobListingScraper
      │ (Rate-Limited, Jittered Backoff, 429-Aware)
      ▼
[Raw Documents Audit Vault (SQLite)]
      │
      ▼
[LLM Extraction Fallback Chain & DLQ]
      │
      ▼
[Structured Knowledge Records] ──► [Google Sheets Cloud Exporter]`,
      description:
        'GraphOne is a production-oriented intelligence graph pipeline built for the AI Engineer ecosystem. It ingests research papers, startups, products, and news with zero fabrication guarantees.',
      features: [
        'End-to-End arXiv & GitHub scrapers with rate-limiting, jitter, and automatic exponential backoff.',
        'Playwright integration for dynamic JavaScript-rendered sources and anti-bot mitigation.',
        'Zero Data Loss: Every extracted record traces back to an immutable raw_documents table in SQLite.',
        'Multi-tier LLM fallback chain with Dead-Letter Queues (DLQ) for failed extractions.',
        'Automated Google Sheets export layer with Google Cloud Service Account IAM integration.',
        'Comprehensive unit test coverage with pytest requiring no external live API keys.',
      ],
      techStack: ['Python 3.11+', 'AsyncIO', 'Playwright', 'aiohttp', 'SQLite', 'Google Sheets API', 'PyTest'],
    },
    voice: {
      title: 'Voice Translator',
      subtitle: 'Real-Time Neural Speech-to-Speech Translation Flow',
      github: 'https://github.com/Mahesh-00',
      architecture: `[Microphone Stream] ──► [SpeechRecognition Engine]
                              │
                              ▼
                    [Neural Translation Model]
                              │
                              ▼
                     [gTTS / Audio Synth] ──► [Speaker Output]`,
      description:
        'A full-pipeline speech translation interface that listens to multi-language voice streams, converts speech to tokenized text, executes neural translation, and plays synthesized speech.',
      features: [
        'Real-time streaming speech recognition with noise suppression.',
        'Multi-lingual translation support across major international languages.',
        'Low-latency text-to-speech audio rendering.',
      ],
      techStack: ['Python', 'SpeechRecognition', 'gTTS', 'PyTorch', 'FastAPI'],
    },
    farm: {
      title: 'Farm to Market',
      subtitle: 'Direct Agricultural Marketplace & Fair Price Discovery',
      github: 'https://github.com/Mahesh-00',
      architecture: `[Farmer Dashboard] ──┐
                      ├──► [Marketplace Core Engine] ──► [Buyer Mandis]
[Government Pricing] ─┘`,
      description:
        'A comprehensive digital platform designed to empower agricultural producers with transparent market pricing, direct buyer negotiations, and real-time inventory listings.',
      features: [
        'Direct farmer-to-buyer listing and order management.',
        'Fair pricing benchmarks to eliminate predatory middleman cuts.',
        'Responsive web interface optimized for low-bandwidth mobile devices.',
      ],
      techStack: ['Node.js', 'Express', 'JavaScript', 'SQL / MongoDB', 'REST APIs'],
    },
    movie: {
      title: 'Movie Recommendation Engine',
      subtitle: 'Collaborative Filtering on Snowflake & PySpark',
      github: 'https://github.com/Mahesh-00',
      architecture: `[User Interaction Logs] ──► [Snowflake Data Warehouse]
                                     │
                                     ▼
                     [PySpark Matrix Factorization (ALS)]
                                     │
                                     ▼
                     [Top-K Personalized Recommendation API]`,
      description:
        'Large-scale movie recommendation system operating on high-cardinality ratings data stored in Snowflake and transformed with PySpark alternating least squares (ALS).',
      features: [
        'Distributed user-item collaborative filtering model.',
        'Cloud data warehousing integration with Snowflake SQL queries.',
        'Real-time top-K recommendation scoring and cold-start handling.',
      ],
      techStack: ['PySpark', 'Snowflake DW', 'Python', 'SQL', 'Scikit-Learn'],
    },
    sales: {
      title: 'Sales Analytics & Forecasting',
      subtitle: 'Business Intelligence & Predictive Revenue Dashboards',
      github: 'https://github.com/Mahesh-00',
      architecture: `[Sales Transactions] ──► [PySpark / Pandas ETL]
                                     │
                                     ▼
                    [Cohort & Revenue Forecasting]
                                     │
                                     ▼
                   [Executive Matplotlib/Seaborn Dashboards]`,
      description:
        'An analytics workflow evaluating commercial sales trajectories, customer retention cohorts, and forecasting seasonal demand spikes.',
      features: [
        'Automated ETL pipelines processing multi-gigabyte transaction datasets.',
        'Customer lifetime value (CLV) and retention cohort matrices.',
        'High-resolution visual dashboards for executive reporting.',
      ],
      techStack: ['Python', 'PySpark', 'Pandas', 'Matplotlib', 'Seaborn'],
    },
  };

  function openModal(projectId) {
    const data = projectDetailsData[projectId];
    if (!data || !modalBodyContent || !projectModal) return;

    modalBodyContent.innerHTML = `
      <div class="modal-header">
        <h2>${data.title}</h2>
        <p class="modal-subtitle">${data.subtitle}</p>
      </div>
      <div class="modal-body">
        <p>${data.description}</p>

        <h4>System Architecture</h4>
        <pre class="arch-flow-box"><code>${data.architecture}</code></pre>

        <h4>Key Engineering Highlights</h4>
        <ul class="modal-feature-list">
          ${data.features.map((f) => `<li>${f}</li>`).join('')}
        </ul>

        <h4>Technologies Used</h4>
        <div class="project-tags">
          ${data.techStack.map((t) => `<span class="tech-tag highlight">${t}</span>`).join('')}
        </div>
      </div>
      <div class="modal-footer">
        <a href="${data.github}" target="_blank" rel="noreferrer" class="btn btn-primary btn-sm">
          <span>View Source on GitHub</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
        </a>
      </div>
    `;

    projectModal.classList.add('active');
    projectModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!projectModal) return;
    projectModal.classList.remove('active');
    projectModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.open-modal-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const projectId = btn.getAttribute('data-project');
      openModal(projectId);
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
     8. Copy Email to Clipboard & Toast Notifications
     -------------------------------------------------------------------------- */
  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>✨</span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  copyEmailBtn?.addEventListener('click', async () => {
    const email = 'maheshpatel.doddimidi@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      showToast('Email copied to clipboard!');
    } catch (err) {
      showToast(`Email: ${email}`);
    }
  });

  /* --------------------------------------------------------------------------
     9. Asynchronous Contact Form Submission
     -------------------------------------------------------------------------- */
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const payload = Object.fromEntries(data.entries());

    if (formMessage) {
      formMessage.textContent = 'Sending your message...';
      formMessage.className = 'form-message';
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Sending...</span>';
    }

    try {
      const response = await fetch('/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const responseText = await response.text();
      let result = {};

      try {
        result = JSON.parse(responseText);
      } catch (parseError) {
        result = { message: responseText || 'Failed to send message' };
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to send message');
      }

      if (formMessage) {
        formMessage.textContent = 'Message sent successfully! Mahesh will get back to you soon.';
        formMessage.className = 'form-message success';
      }
      showToast('Message sent successfully!');
      form.reset();
    } catch (error) {
      if (formMessage) {
        formMessage.textContent = error.message || 'Failed to send message';
        formMessage.className = 'form-message error';
      }
      showToast('Error sending message');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `
          <span>Send Message</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
        `;
      }
    }
  });
});
