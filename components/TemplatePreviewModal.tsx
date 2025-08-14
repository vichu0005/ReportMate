import React from 'react';
import { X } from 'lucide-react';

export interface Template {
    title: string;
    description: string;
    imageUrl: string;
    previewImageUrl: string;
}

interface TemplatePreviewModalProps {
  template: Template | null;
  onClose: () => void;
}

export const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({ template, onClose }) => {
  if (!template) return null;

  const handleUseTemplate = () => {
    // Placeholder for future functionality
    alert(`Using template: ${template.title}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-surface rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <header className="p-4 flex items-center justify-between border-b border-gray-200 flex-shrink-0">
          <h2 className="text-xl font-bold text-on-surface">{template.title}</h2>
          <button onClick={onClose} className="p-2 rounded-full text-muted hover:bg-gray-100 transition-colors" aria-label="Close modal">
            <X size={24} />
          </button>
        </header>
        <div className="p-8 overflow-y-auto flex-grow bg-gray-50">
          <img src={template.previewImageUrl} alt={`${template.title} Preview`} className="w-full h-auto rounded-lg shadow-lg border border-gray-200 mx-auto" style={{ maxWidth: '600px' }} />
        </div>
        <footer className="p-4 bg-surface border-t border-gray-200 flex-shrink-0 flex items-center justify-end gap-4">
            <p className="text-muted text-sm mr-auto hidden sm:block truncate">{template.description}</p>
            <button onClick={onClose} className="px-4 py-2 bg-gray-100 text-on-surface rounded-lg font-semibold hover:bg-gray-200 transition-colors">
                Close
            </button>
             <button onClick={handleUseTemplate} className="px-4 py-2 bg-primary text-white rounded-lg font-semibold flex items-center gap-2 hover:bg-primary/90 transition-colors">
                Use Template
            </button>
        </footer>
      </div>
      <style>{`
        @keyframes fade-in {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
            animation: fade-in 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
