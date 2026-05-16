import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Square, X, FileText, Loader2, BrainCircuit, Bot } from 'lucide-react'; // Added icons
import { useChat } from '../hooks/useChat';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
// --- 1. IMPORT SHADCN SELECT ---
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const ChatInput: React.FC = () => {
  const [message, setMessage] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  // State for model choice (already here, perfect)
  const [selectedModel, setSelectedModel] = useState<'rag' | 'gemini'>('rag');
  
  const { uploadAndLinkPdf, sendMessage, currentChat, isSending, isUploading } = useChat();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.max(44, scrollHeight)}px`;
    }
  }, [message]);

  // handleSend (already updated, perfect)
  const handleSend = async () => {
    if (!currentChat || isSending || isUploading) return;
    const textToSend = message.trim();

    if (selectedFile) {
        try {
            await uploadAndLinkPdf(selectedFile);
            setMessage('');
            removeFile();
        } catch (error) {
            console.error('Upload/Link failed in component:', error);
        }
    } else if (textToSend) {
        try {
            // Pass the selected model to sendMessage
            await sendMessage(textToSend, selectedModel);
            setMessage('');
        } catch (error) {
            console.error('Send message failed in component:', error);
        }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast({ title: "Invalid file type", description: "Only PDF files allowed.", variant: "destructive" });
        return;
      }
      if (file.size > 20 * 1024 * 1024) {
        toast({ title: "File too large", description: "PDF size must be less than 20MB.", variant: "destructive" });
        return;
      }
      setSelectedFile(file);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !isSending && !isUploading) {
      e.preventDefault();
      handleSend();
    }
  };

  // Placeholder logic (unchanged)
  const placeholderTexts = [ "Ask about contract law...", "Explain Section 302 of the IPC...", "What is a writ petition?" ];
  const [placeholder, setPlaceholder] = useState(placeholderTexts[0]);
  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholder(prev => {
        const currentIndex = placeholderTexts.indexOf(prev);
        return placeholderTexts[(currentIndex + 1) % placeholderTexts.length];
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);


  if (!currentChat) return null;

  const isSendDisabled = (!message.trim() && !selectedFile) || isSending || isUploading;
  const isLoading = isSending || isUploading;

  return (
    <div className="p-4">
      <Card className="p-4 bg-gradient-to-r from-white/95 via-blue-50/80 to-white/95 dark:from-gray-800/95 dark:via-gray-800/95 dark:to-gray-800/95 backdrop-blur-xl border border-blue-200/50 dark:border-gray-700/50 shadow-lg">
        {/* File preview (unchanged) */}
        {selectedFile && (
          <div className="mb-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-200/50 dark:border-blue-700/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 min-w-0">
                <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-red-600 rounded-lg flex items-center justify-center shadow-sm flex-shrink-0">
                  <FileText className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={removeFile}
                className="h-6 w-6 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 flex-shrink-0"
                disabled={isUploading}
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
            {isUploading && (
               <div className="mt-2 flex items-center justify-center text-xs text-blue-600 dark:text-blue-400">
                   <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                   Processing PDF...
               </div>
            )}
          </div>
        )}

        <TooltipProvider>
          {/* --- 2. DELETE THE OLD MODEL SELECTOR (it was here) --- */}

          <div className="flex items-end space-x-3">
            {/* Message input (unchanged) */}
            <div className="flex-1 relative">
              <Textarea
                ref={textareaRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder={ selectedFile ? "Optionally add a question about the PDF..." : placeholder}
                className="min-h-[44px] max-h-32 resize-none border-0 bg-gradient-to-r from-gray-50 to-blue-50/50 dark:from-gray-700/50 dark:to-gray-700/50 rounded-xl px-4 py-3 text-sm placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 dark:focus:ring-blue-400/50 transition-all duration-200 text-gray-900 dark:text-white"
                disabled={isLoading}
                rows={1}
              />
            </div>

            {/* Action buttons */}
            <div className="flex items-center space-x-2">
            
              {/* --- 3. ADD THE NEW SHADCN SELECT --- */}
              <Tooltip>
                <TooltipTrigger asChild>
                  {/* The Select component will be the trigger */}
                  <Select 
                    value={selectedModel} 
                    onValueChange={(value) => setSelectedModel(value as 'rag' | 'gemini')}
                    disabled={isLoading}
                  >
                    <SelectTrigger 
                      className="h-10 w-10 rounded-xl hover:bg-blue-100 dark:hover:bg-gray-700 text-gray-600 hover:text-blue-700 dark:text-gray-400 dark:hover:text-gray-200 transition-all duration-200 shadow-sm hover:shadow-md p-0 flex items-center justify-center"
                      aria-label="Select Model"
                    >
                      {/* Show an icon based on the selected model */}
                      <SelectValue asChild>
                         {selectedModel === 'rag' ? <BrainCircuit className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rag">
                        <div className="flex items-center">
                          <BrainCircuit className="w-4 h-4 mr-2 text-purple-600" />
                          <span>Custom RAG</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="gemini">
                         <div className="flex items-center">
                           <Bot className="w-4 h-4 mr-2 text-blue-600" />
                           <span>Gemini</span>
                         </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Select AI Model</p>
                </TooltipContent>
              </Tooltip>
              {/* --- END NEW MODEL SELECTOR --- */}

              {/* File attachment button (unchanged) */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                className="hidden"
                aria-label="Upload PDF file"
                disabled={isLoading}
              />
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-10 w-10 rounded-xl hover:bg-blue-100 dark:hover:bg-gray-700 text-gray-600 hover:text-blue-700 dark:text-gray-400 dark:hover:text-gray-200 transition-all duration-200 shadow-sm hover:shadow-md"
                    disabled={isLoading}
                  >
                    <Paperclip className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Attach PDF file (Max 20MB)</p>
                </TooltipContent>
              </Tooltip>

              {/* Send button (unchanged) */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={handleSend}
                    disabled={isSendDisabled}
                    className={`h-10 w-10 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                      isSendDisabled
                       ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                       : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg'
                    }`}
                  >
                    {isUploading ? ( <Loader2 className="w-4 h-4 animate-spin" /> )
                     : isSending ? ( <Square className="w-4 h-4" /> )
                     : ( <Send className="w-4 h-4" /> )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                   <p>{isUploading ? 'Processing PDF...' : isSending ? 'Sending...' : 'Send message (Enter)'}</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>

          {/* Help text (unchanged) */}
          <div className="mt-3 flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
            <span>
              Press <kbd className="px-1.5 py-0.5 bg-gradient-to-r from-gray-100 to-blue-100 dark:from-gray-700 dark:to-gray-600 rounded text-xs font-medium">Enter</kbd> to send,{' '}
              <kbd className="px-1.5 py-0.5 bg-gradient-to-r from-gray-100 to-blue-100 dark:from-gray-700 dark:to-gray-600 rounded text-xs font-medium">Shift + Enter</kbd> for new line
              {selectedFile && <span className="ml-2 text-blue-600 dark:text-blue-400">• PDF attached</span>}
            </span>
            {currentChat && (
              <span className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full shadow-sm"></div>
                <span className="text-green-600 dark:text-green-400 font-medium">Connected</span>
              </span>
            )}
          </div>
        </TooltipProvider>
      </Card>
    </div>
  );
};

export default ChatInput; 