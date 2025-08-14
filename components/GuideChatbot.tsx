
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Bot, User, Send, Mic, X, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { streamGuideResponse } from '../services/geminiService';
import { Message, SpeechRecognition } from '../types';

const SpeechRecognitionImpl = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition: SpeechRecognition | null = null;
if (SpeechRecognitionImpl) {
    recognition = new SpeechRecognitionImpl();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
}

interface GuideChatbotProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuideChatbot: React.FC<GuideChatbotProps> = ({ isOpen, onClose }) => {
    const [messages, setMessages] = useState<Message[]>([
        { id: 'initial', role: 'model', text: "Hello! How can I help you use ReportMate today?" }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [isListening, setIsListening] = useState(false);
    const [isTtsEnabled, setIsTtsEnabled] = useState(true);
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    const [selectedVoiceURI, setSelectedVoiceURI] = useState<string | null>(null);

    const chatContainerRef = useRef<HTMLDivElement>(null);
    const lastSpokenTextRef = useRef<string | null>(null);

    useEffect(() => {
        const loadVoices = () => {
            const availableVoices = window.speechSynthesis.getVoices();
            if (availableVoices.length > 0) {
                setVoices(availableVoices);
                const defaultVoice = availableVoices.find(v => v.lang.includes('en') && v.name.includes('Google')) || availableVoices[0];
                if (defaultVoice) {
                    setSelectedVoiceURI(defaultVoice.voiceURI);
                }
            }
        };
        window.speechSynthesis.onvoiceschanged = loadVoices;
        loadVoices();
        return () => {
            window.speechSynthesis.onvoiceschanged = null;
            window.speechSynthesis.cancel(); // Clean up speech on component unmount
        };
    }, []);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages, isLoading]);

    const speak = useCallback((text: string) => {
        // Always track the text that should be spoken.
        lastSpokenTextRef.current = text; 

        if (!isTtsEnabled || !text) {
            window.speechSynthesis.cancel();
            return;
        }
        
        window.speechSynthesis.cancel(); // Stop any previous speech
        const utterance = new SpeechSynthesisUtterance(text);
        const selectedVoice = voices.find(v => v.voiceURI === selectedVoiceURI);
        if (selectedVoice) {
            utterance.voice = selectedVoice;
        }
        window.speechSynthesis.speak(utterance);
    }, [isTtsEnabled, voices, selectedVoiceURI]);

    const handleSendMessage = useCallback(async () => {
        if (!input.trim() || isLoading) return;

        setIsLoading(true);
        setError(null);
        const userMessage: Message = { id: Date.now().toString(), role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        const currentInput = input;
        setInput('');

        const modelMessageId = (Date.now() + 1).toString();
        setMessages(prev => [...prev, { id: modelMessageId, role: 'model', text: '' }]);

        try {
            const stream = await streamGuideResponse(currentInput);
            let fullResponse = '';
            for await (const chunk of stream) {
                fullResponse += chunk.text;
                setMessages(prev =>
                    prev.map(msg =>
                        msg.id === modelMessageId ? { ...msg, text: fullResponse } : msg
                    )
                );
            }
            speak(fullResponse);
        } catch (e: any) {
            const errorMessage = e.message || "An unknown error occurred.";
            setError(errorMessage);
            setMessages(prev => prev.filter(msg => msg.id !== modelMessageId));
        } finally {
            setIsLoading(false);
        }
    }, [input, isLoading, speak]);

    // Effect to handle mute/unmute actions.
    useEffect(() => {
        if (!isTtsEnabled) {
            window.speechSynthesis.cancel();
        } else {
            // If unmuted, there's text to speak, and it's not already speaking, then speak.
            if (lastSpokenTextRef.current && !window.speechSynthesis.speaking) {
                speak(lastSpokenTextRef.current);
            }
        }
    }, [isTtsEnabled, speak]);

    // Effect to handle voice changes during active speech.
    useEffect(() => {
        if (isTtsEnabled && window.speechSynthesis.speaking && lastSpokenTextRef.current) {
            speak(lastSpokenTextRef.current);
        }
    }, [selectedVoiceURI, isTtsEnabled, speak]);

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
            setInput(transcript);
            setIsListening(false);
        };
        recognition.onerror = (event: any) => {
            setError(`Speech recognition error: ${event.error}`);
            setIsListening(false);
        };
        recognition.onend = () => setIsListening(false);
    }, []);

    if (!isOpen) return null;

    return (
        <div className="fixed bottom-24 right-6 w-full max-w-md h-[70vh] max-h-[600px] bg-surface rounded-xl shadow-2xl flex flex-col z-50 transition-all duration-300 origin-bottom-right animate-fade-in-up">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0">
                <div className="flex items-center gap-2">
                    <Bot size={20} className="text-primary" />
                    <h3 className="font-bold text-lg text-on-surface">ReportMate Guide</h3>
                </div>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100 text-muted">
                    <X size={20} />
                </button>
            </div>

            <div ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                        {msg.role === 'model' && (
                            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                                <Bot size={16} className="text-on-surface" />
                            </div>
                        )}
                        <div className={`p-3 rounded-lg max-w-xs text-sm shadow-sm ${msg.role === 'user' ? 'bg-primary text-white rounded-br-none' : 'bg-gray-100 text-on-surface rounded-bl-none'}`}>
                            <p className="whitespace-pre-wrap">{msg.text}</p>
                        </div>
                         {msg.role === 'user' && (
                            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                                <User size={16} className="text-primary" />
                            </div>
                        )}
                    </div>
                ))}
                {isLoading && messages[messages.length-1].role !== 'user' && (
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                            <Bot size={16} className="text-on-surface" />
                        </div>
                        <div className="p-3 rounded-lg bg-gray-100 flex items-center gap-1">
                             <span className="inline-block w-2 h-2 bg-on-surface rounded-full animate-bounce" style={{animationDelay: '0s'}}></span>
                             <span className="inline-block w-2 h-2 bg-on-surface rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></span>
                             <span className="inline-block w-2 h-2 bg-on-surface rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></span>
                        </div>
                    </div>
                )}
                 {error && <div className="text-center text-sm text-red-500 bg-red-100 p-2 rounded-lg">{error}</div>}
            </div>

            <div className="p-4 border-t border-gray-200 flex-shrink-0">
                 <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                         <button onClick={() => setIsTtsEnabled(p => !p)} className="p-1 rounded-full hover:bg-gray-100 text-muted">
                            {isTtsEnabled ? <Volume2 size={16}/> : <VolumeX size={16} />}
                        </button>
                        <select
                            value={selectedVoiceURI || ''}
                            onChange={(e) => setSelectedVoiceURI(e.target.value)}
                            disabled={!isTtsEnabled || voices.length === 0}
                            className="text-xs bg-transparent border-none focus:ring-0 p-1 text-muted disabled:opacity-50 max-w-[150px] truncate"
                        >
                            {voices.map(voice => (
                                <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} ({voice.lang})</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Ask a question..."
                        disabled={isLoading}
                        className="w-full p-3 pr-24 bg-gray-900 text-white border border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none placeholder-gray-400 disabled:bg-gray-800"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
                         <button onClick={toggleListening} disabled={isLoading || !SpeechRecognitionImpl} className={`p-2 rounded-full hover:bg-gray-700 disabled:opacity-50 ${isListening ? 'text-red-500 animate-pulse' : 'text-gray-400'}`}>
                            <Mic size={20} />
                        </button>
                        <button onClick={handleSendMessage} disabled={isLoading || !input.trim()} className="p-2 rounded-lg bg-primary text-white hover:bg-primary/90 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors">
                            {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                        </button>
                    </div>
                </div>
            </div>
             <style>{`
                @keyframes fade-in-up {
                    0% { opacity: 0; transform: translateY(20px) scale(0.95); }
                    100% { opacity: 1; transform: translateY(0) scale(1); }
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.3s ease-out forwards;
                }
             `}</style>
        </div>
    );
};
