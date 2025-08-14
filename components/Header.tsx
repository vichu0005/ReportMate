import React, { useState, useRef, useEffect } from 'react';
import { Menu, UserCircle, LogOut } from 'lucide-react';

interface HeaderProps {
  toggleSidebar: () => void;
  username: string | null;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ toggleSidebar, username, onLogout }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);


  return (
    <header className="flex-shrink-0 bg-surface h-16 flex items-center justify-between px-6 border-b border-gray-200 shadow-sm">
      <div className="flex items-center space-x-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-full text-muted hover:bg-gray-100 hover:text-on-surface transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
          aria-label="Toggle sidebar"
        >
          <Menu size={24} />
        </button>
      </div>
      <div className="relative" ref={profileRef}>
        <button
            onClick={() => setIsProfileOpen(prev => !prev)}
            className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
            <span className="text-muted font-semibold capitalize hidden sm:block">{username || 'User'}</span>
            <UserCircle size={32} className="text-muted" />
        </button>

        {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-surface rounded-xl shadow-2xl border border-gray-200 z-50 animate-fade-in-down overflow-hidden">
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <p className="font-bold text-on-surface capitalize truncate">{username || 'User'}</p>
                    <p className="text-sm text-muted truncate">{username || 'user'}@reportmate.com</p>
                </div>
                <div className="p-2">
                    <button
                        onClick={onLogout}
                        className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-md text-sm text-red-600 hover:bg-red-50 focus:outline-none focus:bg-red-50 transition-colors"
                    >
                        <LogOut size={16} />
                        <span>Logout</span>
                    </button>
                </div>
            </div>
        )}
      </div>
      <style>{`
        @keyframes fade-in-down {
            from { opacity: 0; transform: translateY(-10px) scale(0.95); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-fade-in-down {
            animation: fade-in-down 0.2s ease-out forwards;
        }
      `}</style>
    </header>
  );
};