document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const themeToggleBtn = document.getElementById('theme-toggle');
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const navLinks = document.getElementById('nav-links');
  const header = document.getElementById('header');
  const navItems = document.querySelectorAll('.nav-link');

  // --- Theme Controller (Dark/Light Mode) ---
  // Retrieve saved theme preference, defaulting to system scheme or dark mode
  const currentTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  if (currentTheme === 'dark' || (!currentTheme && systemPrefersDark)) {
    document.body.classList.add('dark');
    if (themeToggleBtn) themeToggleBtn.checked = true;
  } else {
    document.body.classList.remove('dark');
    if (themeToggleBtn) themeToggleBtn.checked = false;
  }

  // Handle theme switch
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('change', () => {
      if (themeToggleBtn.checked) {
        document.body.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.body.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      }
    });
  }

  // --- Sticky Navigation Header ---
  const handleScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll);
  // Call once on init to handle cases where page starts scrolled down
  handleScroll();

  // --- Mobile Hamburger Menu ---
  if (mobileMenuToggle && navLinks) {
    mobileMenuToggle.addEventListener('click', () => {
      const isExpanded = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
      mobileMenuToggle.setAttribute('aria-expanded', !isExpanded);
      mobileMenuToggle.classList.toggle('active');
      navLinks.classList.toggle('active');
      
      // Prevent body scrolling when mobile menu is open for cleaner UX
      document.body.classList.toggle('menu-open');
    });

    // Close menu when clicking on nav link
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
        mobileMenuToggle.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.classList.remove('menu-open');
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!header.contains(e.target) && navLinks.classList.contains('active')) {
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
        mobileMenuToggle.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.classList.remove('menu-open');
      }
    });
  }
});
