import React from 'react';
import { FileText } from 'lucide-react';
import { Design } from '../types';

interface YourDesignsPageProps {
  designs: Design[];
  onViewDesign: (design: Design) => void;
}

const DesignCard: React.FC<{ design: Design; onClick: () => void }> = ({ design, onClick }) => (
    <div className="group cursor-pointer" onClick={onClick}>
        <div className="aspect-[4/3] bg-gray-200 rounded-lg overflow-hidden shadow-sm border border-gray-200">
            <img src={`https://picsum.photos/seed/${design.id}/400/300`} alt={design.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
        </div>
        <p className="mt-2 font-semibold text-on-surface truncate" title={design.title}>{design.title}</p>
        <p className="text-sm text-muted">Report</p>
    </div>
);

export const YourDesignsPage: React.FC<YourDesignsPageProps> = ({ designs, onViewDesign }) => {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-2">Your Designs</h1>
      <p className="text-muted mb-8">Here are all the reports you've generated.</p>
      
      {designs.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
          {designs.map((design) => (
            <DesignCard 
                key={design.id} 
                design={design}
                onClick={() => onViewDesign(design)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-gray-50 rounded-lg mt-8 border border-dashed border-gray-300">
            <FileText size={48} className="mx-auto text-gray-400" />
            <h3 className="mt-4 text-xl font-semibold text-muted">Your workspace is empty</h3>
            <p className="text-muted mt-2">Go to the 'ReportMate AI' tab to create your first design.</p>
        </div>
      )}
    </div>
  );
};