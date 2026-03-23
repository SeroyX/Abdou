// theme.js - Handles Dark/Light mode logic

document.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  
  // Check for saved theme preference in localStorage
  const currentTheme = localStorage.getItem('theme');
  
  if (currentTheme) {
      document.documentElement.setAttribute('data-theme', currentTheme);
      updateIcon(currentTheme);
  } else {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
          document.documentElement.setAttribute('data-theme', 'dark');
          updateIcon('dark');
      } else {
          updateIcon('light');
      }
  }

  // Toggle theme on button click
  if (themeToggle) {
      themeToggle.addEventListener('click', () => {
          let theme = document.documentElement.getAttribute('data-theme');
          let newTheme = theme === 'dark' ? 'light' : 'dark';
          
          document.documentElement.setAttribute('data-theme', newTheme);
          localStorage.setItem('theme', newTheme);
          updateIcon(newTheme);
      });
  }

  function updateIcon(theme) {
      if (!themeIcon) return;
      if (theme === 'dark') {
          themeIcon.className = 'fa-solid fa-sun';
      } else {
          themeIcon.className = 'fa-solid fa-moon';
      }
  }
});
