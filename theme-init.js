(() => {
  'use strict';

  function getSavedTheme() {
    try {
      const value = window.localStorage.getItem('theme');
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  const savedTheme = getSavedTheme();
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  } else if (savedTheme === 'dark') {
    document.body.classList.remove('light-theme');
  } else if (
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: light)').matches
  ) {
    document.body.classList.add('light-theme');
  }
})();
