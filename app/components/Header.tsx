"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '../../utils/supabase';
import { useTheme } from './ThemeContext';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const isAuthPage = pathname === '/auth';

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/auth');
  };

  return (
    <header className="header fixed top-0 left-0 w-full p-4 shadow-md z-50">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold">
          Tiny Experiment
        </Link>

        {!isAuthPage && (
          <nav className="hidden md:flex space-x-4">
            <Link href="/" className="hover:text-gray-700 dark:hover:text-gray-300">
              Home
            </Link>
            <Link href="/log" className="hover:text-gray-700 dark:hover:text-gray-300">
              Log
            </Link>
            <Link href="/create-experiment" className="hover:text-gray-700 dark:hover:text-gray-300">
              Create New Experiment
            </Link>
            <button onClick={handleSignOut} className="hover:text-gray-700 dark:hover:text-gray-300">
              Sign Out
            </button>
          </nav>
        )}
        <div className="flex items-center space-x-2"> {/* New wrapper div */}
          <ThemeToggle />
          {!isAuthPage && (
            <div className="md:hidden">
              <button onClick={() => setIsOpen(!isOpen)} className="focus:outline-none">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}></path>
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      {isOpen && !isAuthPage && (
        <nav className="header md:hidden px-4 pt-2 pb-4 space-y-2">
          <Link href="/" className="block hover:text-gray-700 dark:hover:text-gray-300" onClick={() => setIsOpen(false)}>
            Home
          </Link>
          <Link href="/log" className="block hover:text-gray-700 dark:hover:text-gray-300" onClick={() => setIsOpen(false)}>
            Log
          </Link>
          <Link href="/create-experiment" className="block hover:text-gray-700 dark:hover:text-gray-300" onClick={() => setIsOpen(false)}>
            Create New Experiment
          </Link>
          <button onClick={() => { handleSignOut(); setIsOpen(false); }} className="block hover:text-gray-700 dark:hover:text-gray-300">
            Sign Out
          </button>
        </nav>
      )}
    </header>
  );
}

function ThemeToggle({ mobile = false }) {
  const { theme, toggleTheme } = useTheme();
  const isDarkMode = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      className={`p-2 rounded-full focus:outline-none ${mobile ? 'block w-full text-left' : ''}`}
    >
      {isDarkMode ? (
        <svg className="w-6 h-6 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 3a9 9 0 109 9c0-.46-.04-.92-.11-1.36a6.001 6.001 0 01-4.09-9.09A9.002 9.002 0 0012 3z"></path>
        </svg>
      ) : (
        <svg className="w-6 h-6 text-gray-300" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.106a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.06l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5h2.25a.75.75 0 01.75.75zM17.243 18.894a.75.75 0 101.06-1.06l-1.59-1.591a.75.75 0 00-1.06 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V18a.75.75 0 01.75-.75zM6.106 17.243a.75.75 0 00-1.06 1.06l1.59 1.591a.75.75 0 101.06-1.06l-1.591-1.59zM4.5 12a.75.75 0 01-.75.75H2.25a.75.75 0 010-1.5h1.5a.75.75 0 01.75.75zM7.591 6.106a.75.75 0 001.06-1.06L7.061 3.455a.75.75 0 10-1.06 1.06l1.59 1.59z"></path>
        </svg>
      )}
    </button>
  );
}
