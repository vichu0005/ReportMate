import React from 'react';
import { X, Download, FileText } from 'lucide-react';
import { Design } from '../types';
import { jsPDF } from 'jspdf';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import saveAs from 'file-saver';

interface DesignPreviewModalProps {
  design: Design | null;
  onClose: () => void;
}

export const DesignPreviewModal: React.FC<DesignPreviewModalProps> = ({ design, onClose }) => {
  if (!design) return null;

  const handleExportPDF = () => {
    if (!design.content) return;
    const doc = new jsPDF();
    const textLines = doc.splitTextToSize(design.content, 180);
    doc.text(textLines, 10, 10);
    doc.save(`${design.title.replace(/\s+/g, '-') || 'report'}.pdf`);
  };

  const handleExportDOCX = async () => {
    if (!design.content) return;
    const paragraphs = design.content.split('\n').map(p => new Paragraph({
        children: [new TextRun(p)]
    }));
    const doc = new Document({ sections: [{ children: paragraphs }] });
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${design.title.replace(/\s+/g, '-') || 'report'}.docx`);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-surface rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <header className="p-4 flex items-center justify-between border-b border-gray-200 flex-shrink-0">
          <h2 className="text-xl font-bold text-on-surface truncate">{design.title}</h2>
          <button onClick={onClose} className="p-2 rounded-full text-muted hover:bg-gray-100 transition-colors" aria-label="Close modal">
            <X size={24} />
          </button>
        </header>
        <div className="p-8 overflow-y-auto flex-grow bg-gray-50">
          <div className="prose prose-sm lg:prose-base max-w-none whitespace-pre-wrap">{design.content}</div>
        </div>
        <footer className="p-4 bg-surface border-t border-gray-200 flex-shrink-0 flex items-center justify-end gap-4">
            <button onClick={handleExportPDF} className="px-4 py-2 bg-secondary text-white rounded-lg font-semibold flex items-center gap-2 hover:bg-green-600 transition-colors">
                <Download size={16} /> Export PDF
            </button>
             <button onClick={handleExportDOCX} className="px-4 py-2 bg-primary text-white rounded-lg font-semibold flex items-center gap-2 hover:bg-indigo-700 transition-colors">
                <FileText size={16} /> Export DOCX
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
