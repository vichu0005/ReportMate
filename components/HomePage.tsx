import React, { useState } from 'react';
import { Search, Bot, LayoutGrid, FileText, Newspaper, Presentation, FileBarChart } from 'lucide-react';
import { Page, Design } from '../types';

interface HomePageProps {
  setActivePage: (page: Page) => void;
  username: string | null;
  recentDesigns: Design[];
  onViewDesign: (design: Design) => void;
  onSearch: (query: string) => void;
}

const QuickAccessButton: React.FC<{ label: Page; icon: React.ReactNode; onClick: () => void }> = ({ label, icon, onClick }) => (
    <button onClick={onClick} className="px-6 py-3 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex items-center space-x-3">
        {icon}
        <span className="font-semibold">{label}</span>
    </button>
);

const CategoryIcon: React.FC<{ label: string; icon: React.ReactNode }> = ({ label, icon }) => (
    <div className="flex flex-col items-center space-y-2 text-center group cursor-pointer">
        <div className="w-20 h-20 bg-white rounded-lg shadow-sm flex items-center justify-center border border-gray-200 group-hover:shadow-lg group-hover:scale-105 group-hover:border-primary transition-all">
            {icon}
        </div>
        <span className="font-medium text-sm text-on-surface">{label}</span>
    </div>
);

const DesignCard: React.FC<{ title: string; imageUrl: string; onClick?: () => void }> = ({ title, imageUrl, onClick }) => (
    <div className={`group ${onClick ? 'cursor-pointer' : ''}`} onClick={onClick}>
        <div className="aspect-[4/3] bg-gray-200 rounded-lg overflow-hidden shadow-sm border border-gray-200">
            <img src={imageUrl} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
        </div>
        <p className="mt-2 font-semibold text-on-surface truncate" title={title}>{title}</p>
        <p className="text-sm text-muted">Report</p>
    </div>
);

export const HomePage: React.FC<HomePageProps> = ({ setActivePage, username, recentDesigns, onViewDesign, onSearch }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const whatsNew = [
    { title: "New AI Templates", imageUrl: "https://picsum.photos/seed/new1/400/300" },
    { title: "Collaboration Features", imageUrl: "https://picsum.photos/seed/new2/400/300" },
    { title: "PDF Export Improvements", imageUrl: "https://picsum.photos/seed/new3/400/300" },
    { title: "Mobile App Beta", imageUrl: "https://picsum.photos/seed/new4/400/300" },
  ];
  
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  return (
    <div className="p-8 space-y-12">
        {/* Hero Section */}
        <div className="text-center py-16">
            <h2 className="text-3xl font-semibold text-muted mb-2">Hi, <span className="capitalize">{username}</span>!</h2>
            <h1 className="text-5xl font-bold tracking-tight text-on-surface">What should we create next?</h1>
            <form onSubmit={handleSearchSubmit} className="mt-6 relative mx-auto max-w-2xl">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={20} />
                <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search millions of templates" 
                    className="w-full py-4 pl-12 pr-4 text-lg bg-gray-900 text-white border border-gray-700 rounded-full shadow-inner focus:ring-2 focus:ring-primary focus:outline-none placeholder-gray-400" 
                />
            </form>
            <div className="mt-8 flex justify-center items-center gap-4">
                <QuickAccessButton label="Your Designs" icon={<FileText size={20} className="text-primary"/>} onClick={() => setActivePage('Your Designs')} />
                <QuickAccessButton label="Templates" icon={<LayoutGrid size={20} className="text-primary"/>} onClick={() => setActivePage('Templates')} />
                <QuickAccessButton label="ReportMate AI" icon={<Bot size={20} className="text-primary"/>} onClick={() => setActivePage('ReportMate AI')} />
            </div>
        </div>

        {/* Quick Access Categories */}
        <div className="flex justify-center gap-8 md:gap-12">
            <CategoryIcon label="Report" icon={<Newspaper size={32} className="text-primary"/>} />
            <CategoryIcon label="Document" icon={<FileText size={32} className="text-primary"/>} />
            <CategoryIcon label="Presentation" icon={<Presentation size={32} className="text-primary"/>} />
            <CategoryIcon label="Chart" icon={<FileBarChart size={32} className="text-primary"/>} />
        </div>

        {/* See What's New */}
        <div>
            <h2 className="text-2xl font-bold mb-4">See What's New</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {whatsNew.map(item => <DesignCard key={item.title} title={item.title} imageUrl={item.imageUrl} />)}
            </div>
        </div>

        {/* Recent Designs */}
        <div>
            <h2 className="text-2xl font-bold mb-4">Recent Designs</h2>
            {recentDesigns.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {recentDesigns.map(design => (
                        <DesignCard 
                            key={design.id} 
                            title={design.title} 
                            imageUrl={`https://picsum.photos/seed/${design.id}/400/300`} 
                            onClick={() => onViewDesign(design)}
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-10 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                    <FileText size={40} className="mx-auto text-gray-400" />
                    <h3 className="mt-4 text-lg font-semibold text-muted">No recent designs yet</h3>
                    <p className="text-muted mt-1">Create your first report using ReportMate AI to see it here.</p>
                </div>
            )}
        </div>
    </div>
  );
};