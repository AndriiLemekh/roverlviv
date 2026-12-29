import { useEffect, useState } from 'react';
import { ThemeContext } from './ThemeContext.js';

// The script in index.html has already applied the saved or system theme before React starts.
function getInitialTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  function toggleTheme() {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', newTheme);
    setTheme(newTheme);
  }

  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}
