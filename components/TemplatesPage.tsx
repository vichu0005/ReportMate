import React, { useState, useMemo, useEffect } from 'react';
import { Search, XCircle } from 'lucide-react';
import { TemplatePreviewModal, Template } from './TemplatePreviewModal';

const templates: Template[] = [
    { 
        title: "Business Report", 
        description: "For summarizing business performance, analyses, or proposals.", 
        imageUrl: "https://source.unsplash.com/400x300/?business,chart",
        previewImageUrl: "https://source.unsplash.com/800x1131/?business,report,layout,infographic"
    },
    { 
        title: "Project Report", 
        description: "To report project status, stakeholder updates, or post-mortems.", 
        imageUrl: "https://source.unsplash.com/400x300/?gantt,chart,planning",
        previewImageUrl: "https://source.unsplash.com/800x1131/?project,plan,document"
    },
    { 
        title: "Weekly Report", 
        description: "Progress updates for teams or management, recurring reporting.", 
        imageUrl: "https://source.unsplash.com/400x300/?calendar,tasks",
        previewImageUrl: "https://source.unsplash.com/800x1131/?weekly,planner,document"
    },
    { 
        title: "Annual Report", 
        description: "Provide a yearly overview to board members, investors, or the public.", 
        imageUrl: "https://source.unsplash.com/400x300/?finance,growth,graph",
        previewImageUrl: "https://source.unsplash.com/800x1131/?annual,report,corporate,design"
    },
    { 
        title: "Audit Report", 
        description: "Summarizes results from an audit for compliance or financial review.", 
        imageUrl: "https://source.unsplash.com/400x300/?document,magnifying,glass",
        previewImageUrl: "https://source.unsplash.com/800x1131/?audit,document,official"
    },
    { 
        title: "Marketing Report", 
        description: "For tracking marketing efforts or campaign effectiveness.", 
        imageUrl: "https://source.unsplash.com/400x300/?social,media,analytics",
        previewImageUrl: "https://source.unsplash.com/800x1131/?marketing,analytics,dashboard"
    },
    { 
        title: "Financial Report", 
        description: "Regular or end-of-period financial disclosures.", 
        imageUrl: "https://source.unsplash.com/400x300/?stocks,calculator,money",
        previewImageUrl: "https://source.unsplash.com/800x1131/?financial,statement,document"
    },
    { 
        title: "Incident Report", 
        description: "Reporting workplace events for compliance and record-keeping.", 
        imageUrl: "https://source.unsplash.com/400x300/?warning,safety,cone",
        previewImageUrl: "https://source.unsplash.com/800x1131/?form,document,official"
    },
    { 
        title: "Research Report", 
        description: "Academic studies, scientific research findings, or university assignments.", 
        imageUrl: "https://source.unsplash.com/400x300/?science,laboratory,microscope",
        previewImageUrl: "https://source.unsplash.com/800x1131/?research,paper,academic"
    },
    { 
        title: "KPI Report", 
        description: "Track Key Performance Indicators against targets.", 
        imageUrl: "https://source.unsplash.com/400x300/?dashboard,metrics",
        previewImageUrl: "https://source.unsplash.com/800x1131/?kpi,dashboard,chart"
    },
    { 
        title: "Expense Report", 
        description: "Summarize and claim business-related expenses.", 
        imageUrl: "https://source.unsplash.com/400x300/?receipts,calculator",
        previewImageUrl: "https://source.unsplash.com/800x1131/?expense,form,receipt"
    },
    { 
        title: "Case Study", 
        description: "In-depth analysis of a specific case or scenario.", 
        imageUrl: "https://source.unsplash.com/400x300/?analysis,people,discussion",
        previewImageUrl: "https://source.unsplash.com/800x1131/?casestudy,document,analysis"
    },
    {
        title: "Executive Summary",
        description: "A high-level overview of a longer report or proposal.",
        imageUrl: "https://source.unsplash.com/400x300/?briefcase,presentation,meeting",
        previewImageUrl: "https://source.unsplash.com/800x1131/?summary,document,corporate"
    },
    {
        title: "Book Report",
        description: "Summarize the plot, characters, and themes of a book.",
        imageUrl: "https://source.unsplash.com/400x300/?books,library,reading",
        previewImageUrl: "https://source.unsplash.com/800x1131/?book,report,education"
    },
    {
        title: "Survey Report",
        description: "Present and analyze findings from survey data.",
        imageUrl: "https://source.unsplash.com/400x300/?survey,feedback,clipboard",
        previewImageUrl: "https://source.unsplash.com/800x1131/?survey,results,chart"
    },
];

const TemplateCard: React.FC<{ template: Template; onClick: () => void }> = ({ template, onClick }) => (
    <div onClick={onClick} className="group cursor-pointer bg-surface rounded-lg overflow-hidden shadow-sm border border-gray-200 hover:shadow-xl hover:-translate-y-2 transition-all duration-300 flex flex-col">
        <div className="aspect-[4/3] bg-gray-200">
            <img src={template.imageUrl} alt={template.title} className="w-full h-full object-cover"/>
        </div>
        <div className="p-4 flex-grow flex flex-col">
            <p className="font-semibold text-on-surface">{template.title}</p>
            <p className="text-sm text-muted mt-1 flex-grow">{template.description}</p>
        </div>
    </div>
);

interface TemplatesPageProps {
  initialQuery?: string;
  onClearInitialQuery?: () => void;
}

export const TemplatesPage: React.FC<TemplatesPageProps> = ({ initialQuery, onClearInitialQuery }) => {
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [searchQuery, setSearchQuery] = useState(initialQuery || '');

  useEffect(() => {
    // When the component mounts, if there is an initial query from the homepage,
    // we use it. Then we immediately clear it in the parent `App` component so
    // that it's not reused if the user navigates away and then back.
    if (initialQuery && onClearInitialQuery) {
        onClearInitialQuery();
    }
  }, [initialQuery, onClearInitialQuery]);

  const filteredTemplates = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return templates;
    return templates.filter(
      (template) =>
        template.title.toLowerCase().includes(query) ||
        template.description.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-2">Report Templates</h1>
      <p className="text-muted mb-8">Start your next project with a professionally designed template.</p>
      
      <div className="mb-8 relative max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={20} />
          <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates by keyword..."
              className="w-full py-3 pl-12 pr-4 text-base bg-gray-900 text-white border border-gray-700 rounded-full shadow-inner focus:ring-2 focus:ring-primary focus:outline-none placeholder-gray-400"
          />
      </div>

      {filteredTemplates.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {filteredTemplates.map((template) => (
            <TemplateCard key={template.title} template={template} onClick={() => setSelectedTemplate(template)} />
            ))}
        </div>
      ) : (
         <div className="text-center py-20 bg-gray-50 rounded-lg border border-dashed border-gray-300">
            <XCircle size={48} className="mx-auto text-gray-400" />
            <h3 className="mt-4 text-xl font-semibold text-muted">No Templates Found</h3>
            <p className="text-muted mt-2">Try a different search term for "{searchQuery}"</p>
        </div>
      )}

      <TemplatePreviewModal template={selectedTemplate} onClose={() => setSelectedTemplate(null)} />
    </div>
  );
};