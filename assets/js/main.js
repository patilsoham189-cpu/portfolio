/**
 * Soham Patil - Portfolio Main JavaScript
 * Handles Theme toggling (Day/Night mode), Typewriter effect, Developer CLI terminal,
 * Architecture modal, clipboard toast, and interactive UX.
 */

let toastTimeout = null;

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initTypewriter();
  initNavigation();
  initTerminal();
  initModals();
  initContactForm();
  initClipboardButtons();

  // Initialize Lucide icons if available
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    try {
      window.lucide.createIcons();
    } catch (e) {
      console.warn('Lucide icon initialization note:', e);
    }
  }
});

/* ==========================================================================
   1. THEME SWITCHER (Day Mode / Night Mode)
   ========================================================================== */
function initTheme() {
  const themeToggleButtons = document.querySelectorAll('.theme-toggle-btn');
  const storedTheme = localStorage.getItem('theme-preference');

  if (storedTheme === 'light') {
    document.documentElement.classList.remove('dark');
  } else {
    document.documentElement.classList.add('dark');
  }

  updateThemeIcons();

  themeToggleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const isDark = document.documentElement.classList.contains('dark');
      if (isDark) {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme-preference', 'light');
      } else {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme-preference', 'dark');
      }
      updateThemeIcons();
    });
  });
}

function updateThemeIcons() {
  const isDark = document.documentElement.classList.contains('dark');
  const sunIcons = document.querySelectorAll('.theme-sun-icon');
  const moonIcons = document.querySelectorAll('.theme-moon-icon');
  const themeToggleButtons = document.querySelectorAll('.theme-toggle-btn');

  sunIcons.forEach(icon => {
    icon.classList.toggle('hidden', isDark);
  });
  moonIcons.forEach(icon => {
    icon.classList.toggle('hidden', !isDark);
  });
  themeToggleButtons.forEach(btn => {
    btn.setAttribute('aria-pressed', String(!isDark));
    btn.setAttribute('title', isDark ? 'Switch to Day Mode' : 'Switch to Night Mode');
  });
}

/* ==========================================================================
   2. TYPEWRITER EFFECT
   ========================================================================== */
function initTypewriter() {
  const target = document.getElementById('typewriter-text');
  if (!target) return;

  const roles = [
    'Full-Stack Java Engineer',
    'Spring Boot & Microservices Builder',
    'Creator of GenBank Banking Platform',
    '100 Days Badge 2026 on LeetCode',
    'B.E. Computer Engineering @ SPPU (8.23 CGPA)'
  ];

  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 75;

  function type() {
    const currentRole = roles[roleIndex];

    if (isDeleting) {
      target.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
      typingSpeed = 35;
    } else {
      target.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
      typingSpeed = 75;
    }

    if (!isDeleting && charIndex === currentRole.length) {
      isDeleting = true;
      typingSpeed = 1800;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      typingSpeed = 350;
    }

    setTimeout(type, typingSpeed);
  }

  type();
}

/* ==========================================================================
   3. NAVIGATION & SCROLL SPY
   ========================================================================== */
function initNavigation() {
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  function closeMobileMenu() {
    if (mobileMenu && mobileMenuBtn) {
      mobileMenu.classList.add('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    }
  }

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const willOpen = mobileMenu.classList.contains('hidden');
      mobileMenu.classList.toggle('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', String(willOpen));
    });

    navLinks.forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768) {
        closeMobileMenu();
      }
    });
  }

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY + 120;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop;
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('text-indigo-600', 'dark:text-indigo-400', 'font-semibold');
          } else {
            link.classList.remove('text-indigo-600', 'dark:text-indigo-400', 'font-semibold');
          }
        });
      }
    });
  });
}

/* ==========================================================================
   4. MODAL HELPERS (Scroll Lock & Focus)
   ========================================================================== */
function openModal(modal) {
  if (!modal) return;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.remove('active');
  if (!document.querySelector('.modal-overlay.active')) {
    document.body.style.overflow = '';
  }
}

/* ==========================================================================
   5. INTERACTIVE TERMINAL (Easter Egg & Dev CLI)
   ========================================================================== */
function initTerminal() {
  const openTerminalBtns = document.querySelectorAll('.open-terminal-btn');
  const closeTerminalBtn = document.getElementById('close-terminal-btn');
  const terminalModal = document.getElementById('terminal-modal');
  const terminalInput = document.getElementById('terminal-command-input');
  const terminalOutput = document.getElementById('terminal-output');

  if (!terminalModal || !terminalInput || !terminalOutput) return;

  openTerminalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      openModal(terminalModal);
      setTimeout(() => terminalInput.focus(), 50);
    });
  });

  if (closeTerminalBtn) {
    closeTerminalBtn.addEventListener('click', () => {
      closeModal(terminalModal);
    });
  }

  terminalModal.addEventListener('click', (e) => {
    if (e.target === terminalModal) {
      closeModal(terminalModal);
    }
  });

  terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const command = terminalInput.value.trim().toLowerCase();
      terminalInput.value = '';
      executeCommand(command);
    }
  });

  function executeCommand(cmd) {
    const inputLine = document.createElement('div');
    inputLine.className = 'flex items-center space-x-2 text-zinc-400 mt-2 mb-1';
    inputLine.innerHTML = `<span class="text-emerald-400 font-bold">soham@terminal:~$</span> <span class="text-white">${escapeHtml(cmd)}</span>`;
    terminalOutput.appendChild(inputLine);

    const response = document.createElement('div');
    response.className = 'text-zinc-300 pl-4 mb-3 leading-relaxed';

    switch (cmd) {
      case 'help':
        response.innerHTML = `
          <div class="space-y-1 text-sm">
            <p class="text-indigo-400 font-bold">Available Commands:</p>
            <p><span class="text-yellow-400 w-24 inline-block font-mono">about</span> - Brief summary of Soham Patil</p>
            <p><span class="text-yellow-400 w-24 inline-block font-mono">projects</span> - View GenBank banking platform &amp; architecture</p>
            <p><span class="text-yellow-400 w-24 inline-block font-mono">skills</span> - Display technical competency taxonomy</p>
            <p><span class="text-yellow-400 w-24 inline-block font-mono">leetcode</span> - Fetch LeetCode problem solving &amp; badge metrics</p>
            <p><span class="text-yellow-400 w-24 inline-block font-mono">hackerrank</span> - View HackerRank stars &amp; achievements</p>
            <p><span class="text-yellow-400 w-24 inline-block font-mono">education</span> - Academic background &amp; CGPA</p>
            <p><span class="text-yellow-400 w-24 inline-block font-mono">resume</span> - Open official PDF resume</p>
            <p><span class="text-yellow-400 w-24 inline-block font-mono">contact</span> - Contact channels (Email, LinkedIn, GitHub)</p>
            <p><span class="text-yellow-400 w-24 inline-block font-mono">sudo hire</span> - Connect with Soham right away 🚀</p>
            <p><span class="text-yellow-400 w-24 inline-block font-mono">clear</span> - Clear terminal window</p>
            <p><span class="text-yellow-400 w-24 inline-block font-mono">exit</span> - Close terminal</p>
          </div>
        `;
        break;

      case 'about':
        response.innerHTML = `
          <p class="text-sm">
            <span class="text-indigo-400 font-semibold">Soham Patil</span> is a final-year Computer Engineering student at Dr. D. Y. Patil College of Engineering &amp; Innovation (SPPU), Pune. Strongest in Core Java, Spring Boot, and Data Structures &amp; Algorithms, he builds practical full-stack systems with MySQL, concurrency safety, and clean architecture.
          </p>
        `;
        break;

      case 'projects':
        response.innerHTML = `
          <div class="space-y-2 text-sm">
            <div>
              <p class="text-emerald-400 font-bold">⚡ GenBank: Core Banking &amp; NetBanking Platform</p>
              <p class="text-zinc-400">Stack: Java 21 LTS, Spring Boot 4, MySQL, Python FastAPI, Spring Security 6, Hibernate 7, Thymeleaf, Docker, JUnit 5, Mockito</p>
              <p class="text-zinc-400">Highlights: Double-entry clearing ledger, optimistic locking (@Version), single-use transfer idempotency tokens, fail-closed RBAC &amp; CSRF security, Teller Cash Credit Desk, FastAPI OTP microservice (X-Internal-API-Key), 60 automated tests (51 Java + 9 pytest) + GitHub Actions CI.</p>
              <div class="flex flex-wrap gap-3 pt-1">
                <a href="https://genbank-portal.onrender.com/" target="_blank" rel="noopener noreferrer" class="text-emerald-400 underline hover:text-emerald-300">Live Portal: genbank-portal.onrender.com</a>
                <a href="https://github.com/patilsoham189-cpu/GenBank" target="_blank" rel="noopener noreferrer" class="text-indigo-400 underline hover:text-indigo-300">github.com/patilsoham189-cpu/GenBank</a>
              </div>
            </div>
          </div>
        `;
        break;

      case 'skills':
        response.innerHTML = `
          <pre class="text-xs text-indigo-300 font-mono">
├── Languages: Java 21, Python, SQL, HTML5, CSS3, JavaScript
├── Backend: Spring Boot 4, Spring Security 6, JPA/Hibernate 7, REST APIs, Python FastAPI, Thymeleaf
├── Databases: MySQL (Double-Entry Schema, Optimistic Locking @Version, ACID Transactions)
├── Testing &amp; Tools: JUnit 5, Mockito, Git, GitHub, Maven Wrapper, Docker
└── CS Fundamentals: Data Structures &amp; Algorithms, Object-Oriented Programming (OOP), DBMS
          </pre>
        `;
        break;

      case 'leetcode':
        response.innerHTML = `
          <div class="text-sm space-y-1">
            <p><span class="text-amber-400 font-bold">Handle:</span> @Soham416 (Global Rank: 2,476,358)</p>
            <p><span class="text-emerald-400 font-bold">Problems Solved:</span> 63 in Java (Easy: 53 | Medium: 9 | Hard: 1)</p>
            <p><span class="text-indigo-400 font-bold">Consistency:</span> 160 Active Days | 81-Day Max Streak | 221 Submissions</p>
            <p><span class="text-amber-300 font-bold">Badges Awarded:</span> 100 Days Badge 2026, 50 Days Badge 2026</p>
            <a href="https://leetcode.com/u/Soham416/" target="_blank" rel="noopener noreferrer" class="text-indigo-400 underline">leetcode.com/u/Soham416/</a>
          </div>
        `;
        break;

      case 'hackerrank':
        response.innerHTML = `
          <div class="text-sm space-y-1">
            <p><span class="text-amber-400 font-bold">Handle:</span> @patilsoham189</p>
            <p><span class="text-emerald-400 font-bold">Badges:</span> ⭐⭐⭐⭐ Java 4-Star Badge | ⭐ Python 1-Star Badge</p>
            <a href="https://www.hackerrank.com/profile/patilsoham189" target="_blank" rel="noopener noreferrer" class="text-indigo-400 underline">hackerrank.com/profile/patilsoham189</a>
          </div>
        `;
        break;

      case 'education':
        response.innerHTML = `
          <div class="text-sm space-y-1">
            <p class="text-indigo-400 font-bold">🎓 Dr. D. Y. Patil College of Engineering &amp; Innovation (SPPU), Pune</p>
            <p>Bachelor of Engineering (B.E.) in Computer Engineering (July 2023 – 2027)</p>
            <p><span class="text-emerald-400 font-semibold">Current CGPA:</span> 8.23 / 10.0</p>
            <p class="text-zinc-400">12th Grade (HSC): 78.00% (Completed 2023) | 10th Grade (SSC): 94.80% (Completed 2021)</p>
          </div>
        `;
        break;

      case 'resume':
        response.innerHTML = `<p class="text-emerald-400">Opening resume in a new tab...</p>`;
        window.open('assets/docs/Soham_Patil_Resume.pdf', '_blank', 'noopener,noreferrer');
        break;

      case 'contact':
        response.innerHTML = `
          <div class="text-sm space-y-1">
            <p>📧 Email: <a href="mailto:patilsoham189@gmail.com" class="text-indigo-400 underline">patilsoham189@gmail.com</a></p>
            <p>🌐 LinkedIn: <a href="https://www.linkedin.com/in/soham-patil-cs/" target="_blank" rel="noopener noreferrer" class="text-indigo-400 underline">linkedin.com/in/soham-patil-cs</a></p>
            <p>💻 GitHub: <a href="https://github.com/patilsoham189-cpu" target="_blank" rel="noopener noreferrer" class="text-indigo-400 underline">github.com/patilsoham189-cpu</a></p>
            <p>📍 Location: Pune, Maharashtra, India (Open to On-site, Hybrid &amp; Remote)</p>
          </div>
        `;
        break;

      case 'sudo hire':
      case 'sudo hire-soham':
        response.innerHTML = `
          <div class="p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-lg text-sm space-y-2">
            <p class="text-emerald-300 font-bold text-base">🎉 ACCESS GRANTED: Offer Letter Initialized!</p>
            <p class="text-emerald-200">You've unlocked a proactive Full-Stack Java Engineer with 160 active days on LeetCode (81-day max streak) and real Spring Boot + FastAPI microservices architecture experience.</p>
            <p class="text-white">Let's connect immediately:</p>
            <div class="flex items-center space-x-3 pt-1">
              <a href="mailto:patilsoham189@gmail.com?subject=Interview%20Invitation%20for%20Soham%20Patil" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold">Email Soham Now</a>
              <a href="https://www.linkedin.com/in/soham-patil-cs/" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded text-xs">LinkedIn Connect</a>
            </div>
          </div>
        `;
        break;

      case 'clear':
        terminalOutput.innerHTML = '';
        return;

      case 'exit':
      case 'close':
      case 'quit':
        closeModal(terminalModal);
        return;

      case '':
        break;

      default:
        response.innerHTML = `<p class="text-rose-400 text-sm">Command not recognized: "${escapeHtml(cmd)}". Type <span class="text-yellow-400 font-mono font-bold">help</span> to list available commands.</p>`;
        break;
    }

    terminalOutput.appendChild(response);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }
}

/* ==========================================================================
   6. MODALS (Architecture & Details Viewer)
   ========================================================================== */
function initModals() {
  const openArchModalBtns = document.querySelectorAll('.open-genbank-arch-btn');
  const archModal = document.getElementById('genbank-arch-modal');
  const closeArchModalBtn = document.getElementById('close-arch-modal-btn');

  openArchModalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      openModal(archModal);
    });
  });

  if (closeArchModalBtn && archModal) {
    closeArchModalBtn.addEventListener('click', () => {
      closeModal(archModal);
    });
  }

  if (archModal) {
    archModal.addEventListener('click', (e) => {
      if (e.target === archModal) {
        closeModal(archModal);
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const activeModals = document.querySelectorAll('.modal-overlay.active');
      activeModals.forEach(m => closeModal(m));
    }
  });
}

/* ==========================================================================
   7. CONTACT FORM HANDLER
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('portfolio-contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = (document.getElementById('contact-name')?.value || '').trim();
    const email = (document.getElementById('contact-email')?.value || '').trim();
    const subject = (document.getElementById('contact-subject')?.value || '').trim() || 'Inquiry from Portfolio';
    const message = (document.getElementById('contact-message')?.value || '').trim();

    const bodyText = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
    const mailtoUrl = `mailto:patilsoham189@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

    window.location.href = mailtoUrl;

    showToast('🚀 Opening your email client to send your message to Soham!');
    form.reset();
  });
}

/* ==========================================================================
   8. CLIPBOARD & TOAST HELPERS
   ========================================================================== */
function initClipboardButtons() {
  const copyButtons = document.querySelectorAll('[data-copy]');

  copyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const textToCopy = btn.getAttribute('data-copy');
      if (navigator.clipboard) {
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast(`Copied: ${textToCopy}`);
        }).catch(() => {
          fallbackCopyText(textToCopy);
        });
      } else {
        fallbackCopyText(textToCopy);
      }
    });
  });
}

function fallbackCopyText(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
  showToast(`Copied: ${text}`);
}

function showToast(message) {
  const toast = document.getElementById('toast-notification');
  const toastMessage = document.getElementById('toast-message');

  if (!toast || !toastMessage) return;

  if (toastTimeout) {
    clearTimeout(toastTimeout);
  }

  toastMessage.textContent = message;
  toast.classList.add('show');

  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
    toastTimeout = null;
  }, 3500);
}

function escapeHtml(string) {
  const div = document.createElement('div');
  div.textContent = string;
  return div.innerHTML;
}
