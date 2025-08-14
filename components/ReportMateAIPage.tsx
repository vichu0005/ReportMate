

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Bot, User, Send, Download, FileText, Loader2, CornerDownLeft, Mic } from 'lucide-react';
import { streamReport } from '../services/geminiService';
import { Design, Message, SpeechRecognition } from '../types';
import { jsPDF } from 'jspdf';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import saveAs from 'file-saver';

const BlinkingCursor: React.FC = () => (
    <span className="inline-block w-2 h-5 bg-on-surface animate-ping ml-1" />
);

const UserMessage: React.FC<{ message: string }> = ({ message }) => (
    <div className="flex items-start gap-3 justify-end">
        <div className="bg-primary text-white p-4 rounded-xl rounded-br-none max-w-2xl">
            <p className="whitespace-pre-wrap">{message}</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <User size={20} className="text-primary" />
        </div>
    </div>
);

const AIMessage: React.FC<{ message: string; isLoading: boolean }> = ({ message, isLoading }) => (
    <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
            <Bot size={20} className="text-on-surface" />
        </div>
        <div className="bg-surface border border-gray-200 p-4 rounded-xl rounded-bl-none max-w-2xl prose prose-sm lg:prose-base">
            <div dangerouslySetInnerHTML={{ __html: message.replace(/\n/g, '<br />') }} />
            {isLoading && <BlinkingCursor />}
        </div>
    </div>
);

interface ReportMateAIPageProps {
  onReportGenerated: (design: Design) => void;
}

// Speech recognition setup
const SpeechRecognitionImpl = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition: SpeechRecognition | null = null;
if (SpeechRecognitionImpl) {
    recognition = new SpeechRecognitionImpl();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
}

export const ReportMateAIPage: React.FC<ReportMateAIPageProps> = ({ onReportGenerated }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    const lastModelResponse = [...messages].reverse().find(msg => msg.role === 'model' && msg.text);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages, isLoading]);
    
    const handleGenerate = useCallback(async () => {
        if (!prompt.trim() || isLoading) return;

        const userPrompt = prompt;
        setIsLoading(true);
        setError(null);
        const userMessage: Message = { id: Date.now().toString(), role: 'user', text: userPrompt };
        setMessages(prev => [...prev, userMessage]);
        setPrompt('');

        const modelMessageId = (Date.now() + 1).toString();
        setMessages(prev => [...prev, { id: modelMessageId, role: 'model', text: '' }]);

        try {
            const stream = await streamReport(userPrompt);
            let fullResponse = '';
            for await (const chunk of stream) {
                const chunkText = chunk.text;
                fullResponse += chunkText;
                setMessages(prev =>
                    prev.map(msg =>
                        msg.id === modelMessageId ? { ...msg, text: fullResponse } : msg
                    )
                );
            }
            const newDesign: Design = {
                id: modelMessageId,
                title: userPrompt.substring(0, 50) + (userPrompt.length > 50 ? '...' : ''),
                content: fullResponse,
                timestamp: Date.now()
            };
            onReportGenerated(newDesign);
        } catch (e: any) {
            const errorMessage = e.message || "An unknown error occurred.";
            setError(errorMessage);
            setMessages(prev => prev.filter(msg => msg.id !== modelMessageId));
        } finally {
            setIsLoading(false);
        }
    }, [prompt, isLoading, onReportGenerated]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleGenerate();
        }
    };

    const handleExportPDF = () => {
        if (!lastModelResponse?.text) return;
        const doc = new jsPDF();
        const textLines = doc.splitTextToSize(lastModelResponse.text, 180);
        doc.text(textLines, 10, 10);
        doc.save('ReportMate-Report.pdf');
    };

    const handleExportDOCX = async () => {
        if (!lastModelResponse?.text) return;
        const paragraphs = lastModelResponse.text.split('\n').map(p => new Paragraph({
            children: [new TextRun(p)]
        }));
        const doc = new Document({ sections: [{ children: paragraphs }] });
        const blob = await Packer.toBlob(doc);
        saveAs(blob, "ReportMate-Report.docx");
    };

    const toggleListening = () => {
        if (!recognition) {
            alert("Speech recognition is not supported by your browser.");
            return;
        }
        if (isListening) {
            recognition.stop();
            setIsListening(false);
        } else {
            setIsListening(true);
            recognition.start();
        }
    };

    useEffect(() => {
        if (!recognition) return;
        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setPrompt(transcript);
            setIsListening(false);
        };
        recognition.onerror = (event: any) => {
            setError(`Speech recognition error: ${event.error}`);
            setIsListening(false);
        };
        recognition.onend = () => setIsListening(false);
    }, []);

    return (
        <div className="flex flex-col h-full bg-gray-50">
            <div className="p-6 border-b border-gray-200 bg-surface flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">ReportMate AI</h1>
                    <p className="text-muted">Describe the report you need, or use your voice, and I'll generate it for you.</p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={handleExportPDF}
                        disabled={!lastModelResponse?.text || isLoading}
                        className="px-4 py-2 bg-secondary text-white rounded-lg font-semibold flex items-center gap-2 hover:bg-green-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        <Download size={16} /> Export PDF
                    </button>
                    <button 
                        onClick={handleExportDOCX}
                        disabled={!lastModelResponse?.text || isLoading}
                        className="px-4 py-2 bg-primary text-white rounded-lg font-semibold flex items-center gap-2 hover:bg-indigo-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        <FileText size={16} /> Export DOCX
                    </button>
                </div>
            </div>
            
            <div ref={chatContainerRef} className="flex-1 p-6 overflow-y-auto">
                <div className="max-w-4xl mx-auto space-y-6">
                    {messages.length === 0 && (
                        <div className="text-center py-20">
                            <Bot size={48} className="mx-auto text-gray-300" />
                            <h2 className="mt-4 text-xl font-semibold text-muted">Ready to assist</h2>
                            <p className="text-muted">e.g., "Create a market analysis report for electric vehicles in Europe."</p>
                        </div>
                    )}
                    {messages.map((msg, index) => {
                        if (msg.role === 'user') {
                            return <UserMessage key={msg.id} message={msg.text} />;
                        }
                        const isLastMessageLoading = isLoading && index === messages.length - 1;
                        return <AIMessage key={msg.id} message={msg.text} isLoading={isLastMessageLoading} />;
                    })}
                    {error && <div className="text-center text-red-500 bg-red-100 p-3 rounded-lg">{error}</div>}
                </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 bg-surface">
                <div className="max-w-4xl mx-auto">
                    <div className="relative">
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Tell me what kind of report to create..."
                            className="w-full p-4 pr-32 border border-gray-700 bg-gray-900 text-white rounded-xl resize-none focus:ring-2 focus:ring-primary focus:outline-none placeholder-gray-400 disabled:bg-gray-800"
                            rows={2}
                            disabled={isLoading}
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                            <button
                                onClick={toggleListening}
                                disabled={isLoading || !SpeechRecognitionImpl}
                                className={`p-2 rounded-full hover:bg-gray-700 disabled:opacity-50 ${isListening ? 'text-red-500 animate-pulse' : 'text-gray-400'}`}
                                aria-label="Use Voice"
                            >
                                <Mic size={24} />
                            </button>
                            <button
                                onClick={handleGenerate}
                                disabled={isLoading || !prompt.trim()}
                                className="p-2 rounded-lg bg-primary text-white hover:bg-primary/90 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                                aria-label="Generate Report"
                            >
                                {isLoading ? <Loader2 size={24} className="animate-spin" /> : <Send size={24} />}
                            </button>
                        </div>
                    </div>
                    <p className="text-xs text-muted mt-2 ml-2 flex items-center gap-1">
                        <CornerDownLeft size={12} /> Shift + Enter for new line
                    </p>
                </div>
            </div>
        </div>
    );
};