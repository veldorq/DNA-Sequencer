import React, { createContext, useContext, useState, useEffect } from 'react';

// 1. Create Context
export const ThemeContext = createContext();

// Custom hook to use the theme context easily
export const useTheme = () => {
  return useContext(ThemeContext);
};

// Default value (can be used as fallback)
const defaultTheme = {
    theme: 'light',
    toggle: () => null
};

/**
 * ThemeProvider component that manages and persists the theme state.
 */
export const ThemeProvider = ({ children }) => {
  // 2. Initialization Logic: Check localStorage first, then use a default
  const [theme, setTheme] = useState(() => {
    const storedTheme = localStorage.getItem('theme');
    return storedTheme || 'light'; // Default to light if nothing is saved
  });

  // 3. Toggle Function with Persistence Logic
  const toggleTheme = () => {
    setTheme(prevTheme => {
      const newTheme = prevTheme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', newTheme);
      return newTheme;
    });
  };

  // 4. Effect Hook: Apply class to the document body/root element when theme changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    console.log(\`[ThemeProvider] Theme set to \${theme}\`);
  }, [theme]);

  // The context value passed down to consumers
  const contextValue = {
    theme, // Expose current theme
    toggleTheme, // Expose the toggle function
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};