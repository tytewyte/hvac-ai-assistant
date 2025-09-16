import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ThemeContextType {
  isMatrixTheme: boolean;
  toggleMatrixTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [isMatrixTheme, setIsMatrixTheme] = useState(false);

  useEffect(() => {
    // Load theme preference from localStorage
    const savedTheme = localStorage.getItem('matrixTheme');
    if (savedTheme) {
      setIsMatrixTheme(savedTheme === 'true');
    }
  }, []);

  useEffect(() => {
    // Apply theme to body
    if (isMatrixTheme) {
      document.body.classList.add('matrix-theme');
      document.body.classList.add('matrix-background');
    } else {
      document.body.classList.remove('matrix-theme');
      document.body.classList.remove('matrix-background');
    }

    // Save theme preference
    localStorage.setItem('matrixTheme', isMatrixTheme.toString());
  }, [isMatrixTheme]);

  const toggleMatrixTheme = () => {
    setIsMatrixTheme((prev) => !prev);
  };

  return (
    <ThemeContext.Provider value={{ isMatrixTheme, toggleMatrixTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};