import { useState, useEffect } from 'react';

export function useTheme() {
  const [darkMode, setDarkMode] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme !== null) {
      setDarkMode(JSON.parse(savedTheme));
    } else {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setDarkMode(prefersDark);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('darkMode', JSON.stringify(darkMode));

      // Update document class for Tailwind dark mode
      if (darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [darkMode, isLoaded]);

  const toggleDarkMode = () => {
    // console.log(darkMode);

    setDarkMode(!darkMode);
  };

  const themeClasses = darkMode 
    ? "bg-[#0e1a1f] text-white"
    : "bg-gray-50 text-gray-900";

  const containerBg = darkMode 
    ? "bg-[#011F23] border-[#07B6CD]"
    : "bg-white border-[#07B6CD]";

    // console.log(darkMode , containerBg);
    

  const cardBg = darkMode  
    ? "bg-teal-800 bg-opacity-50 border-[#004D57]"
    : "bg-gray-50 border-gray-300";
  const inputBg = darkMode 
    ? "bg-[#003639] border-[#004D57] text-white"
    : "bg-white  border-[#00b8db] border-[.2px] text-black";


  return { darkMode, toggleDarkMode, isLoaded, themeClasses, containerBg, cardBg, inputBg };
}

