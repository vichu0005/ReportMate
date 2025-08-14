
import React from 'react';
import { Home, LayoutGrid, Bot, FileText, PencilRuler } from 'lucide-react';
import { Page } from '../types';

interface SidebarProps {
  isOpen: boolean;
  activePage: Page;
  setActivePage: (page: Page) => void;
}

const navItems: { name: Page; icon: React.ReactNode }[] = [
  { name: 'Home', icon: <Home size={20} /> },
  { name: 'Your Designs', icon: <FileText size={20} /> },
  { name: 'Templates', icon: <LayoutGrid size={20} /> },
  { name: 'ReportMate AI', icon: <Bot size={20} /> },
];

const NavItem: React.FC<{
    item: { name: Page; icon: React.ReactNode };
    isActive: boolean;
    onClick: () => void;
}> = ({ item, isActive, onClick }) => (
    <li>
        <button
            onClick={onClick}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 font-medium ${
                isActive
                ? 'bg-primary/10 text-primary'
                : 'text-muted hover:bg-gray-100 hover:text-on-surface'
            }`}
        >
            {item.icon}
            <span className="truncate">{item.name}</span>
        </button>
    </li>
);

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, activePage, setActivePage }) => {
  return (
    <aside
      className={`bg-surface flex-shrink-0 transition-all duration-300 ease-in-out border-r border-gray-200 flex flex-col ${
        isOpen ? 'w-64 p-4' : 'w-0 p-0'
      } overflow-hidden`}
    >
        <div className="flex items-center space-x-2 px-2 pb-6">
            <PencilRuler size={28} className="text-primary"/>
            <h1 className="text-2xl font-bold text-on-surface truncate">ReportMate</h1>
        </div>
      <nav>
        <ul className="space-y-2">
            {navItems.map((item) => (
                <NavItem 
                    key={item.name}
                    item={item}
                    isActive={activePage === item.name}
                    onClick={() => setActivePage(item.name)}
                />
            ))}
        </ul>
      </nav>
    </aside>
  );
};
