import React, { useRef, useEffect } from 'react';
import { useChat } from '../hooks/useChat'; // Import useChat
import { useAuth } from '../hooks/useAuth';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Scale, User, Clock } from 'lucide-react';
import { API_URL } from '../config/api';
import ReactMarkdown from 'react-markdown'; // <-- 1. IMPORT ADDED

const ChatWindow: React.FC = () => {
  // --- Get isSending state ---
  const { currentChat, isSending } = useChat(); // Changed isLoading to isSending for clarity
  const { user } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Scroll to bottom when messages change OR when sending starts/stops
  useEffect(() => {
    scrollToBottom();
  }, [currentChat?.messages, isSending]);

  const formatTimestamp = (timestamp: string | undefined): string => {
    if (!timestamp) return 'Sending...'; // Handle potential undefined timestamp during optimistic update

    let date: Date;
    if (timestamp.endsWith('Z')) {
      date = new Date(timestamp);
    } else {
      // Attempt to parse anyway, add 'Z' if it looks like UTC missing it
      // A more robust library like date-fns might be better long-term
      if (timestamp.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/)) {
          date = new Date(timestamp + 'Z');
      } else {
          // Fallback parsing, might be inaccurate if format is unexpected
          date = new Date(timestamp);
      }
    }

     if (isNaN(date.getTime())) {
        return 'Invalid date';
    }

    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;

    return new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit' }).format(date);
  };


  // Welcome message / No chat selected state
  if (!currentChat) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        {/* ... (Welcome card remains the same) ... */}
         <Card className="p-8 text-center max-w-md mx-auto bg-gradient-to-br from-white via-blue-50 to-purple-100 dark:from-gray-800 dark:to-gray-700 border-0 shadow-2xl backdrop-blur-sm">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 via-purple-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Scale className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 bg-clip-text text-transparent mb-3">
            Welcome to Legify AI
          </h2>
          <p className="text-gray-700 dark:text-gray-400 mb-4 leading-relaxed">
            Your intelligent legal assistant is ready to help you with legal questions, document analysis, and professional guidance.
          </p>
          <Badge variant="secondary" className="bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 text-blue-700 dark:text-blue-300 border-0 shadow-sm">
            Select a chat or start a new conversation
          </Badge>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Render existing messages */}
        {(currentChat.messages || []).map((message, index) => {
          // console.log(`🔍 Rendering message ${index}:`, message); // Keep for debugging if needed
          // Basic validation
          if (!message || !message.id || !message.sender) {
               console.warn("Skipping invalid message object:", message);
               return null;
           }
          return (
            <div
              key={message.id} // Use ID as key
              className={`flex items-start space-x-3 mb-6 ${
                message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
              }`}
            >
              {/* Avatar */}
              <Avatar className={`w-8 h-8 flex-shrink-0 ${ // Added flex-shrink-0
                message.sender === 'user'
                  ? 'bg-gradient-to-br from-blue-500 to-purple-600'
                  : 'bg-gradient-to-br from-emerald-500 to-teal-600'
              }`}>
                {message.sender === 'user' ? (
                  <>
                    {user?.profilePicture ? ( <AvatarImage src={`${API_URL}/api/users/profile-picture/${user.profilePicture}`} alt="User"/> ) : null}
                    <AvatarFallback className="text-white text-xs bg-gradient-to-br from-blue-500 to-purple-600"><User className="w-4 h-4" /></AvatarFallback>
                  </>
                ) : (
                  <AvatarFallback className="text-white text-xs bg-gradient-to-br from-emerald-500 to-teal-600"><Scale className="w-4 h-4" /></AvatarFallback>
                )}
              </Avatar>

              {/* Message bubble & Timestamp */}
              <div className={`max-w-[70%] flex flex-col ${ message.sender === 'user' ? 'items-end' : 'items-start' }`}>
                <Card className={`p-4 shadow-sm transition-all duration-200 hover:shadow-md ${
                  message.sender === 'user'
                    ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white border-0 shadow-lg'
                    : 'bg-gradient-to-br from-white to-blue-50/50 dark:from-gray-800 dark:to-gray-700 border border-blue-200/50 dark:border-gray-700 shadow-md hover:shadow-lg'
                }`}>
                  
                  {/* --- 2. THIS BLOCK IS REPLACED --- */}
                  <div className={`text-sm leading-relaxed break-words ${
                    message.sender === 'user' ? 'text-white' : 'text-gray-900 dark:text-white'
                  }`}>
                    <ReactMarkdown
                      components={{
                        // This removes the default bottom margin from <p> tags
                        p: ({ node, ...props }) => <p style={{ margin: 0 }} {...props} />,
                        
                        // You can add more custom components here if needed
                        // h3: ({ node, ...props }) => <h3 className="text-lg font-bold mb-2" {...props} />,
                        // ul: ({ node, ...props }) => <ul className="list-disc list-inside ml-4" {...props} />,
                        // ol: ({ node, ...props }) => <ol className="list-decimal list-inside ml-4" {...props} />,
                      }}
                    >
                      {message.text}
                    </ReactMarkdown>
                  </div>
                  {/* --- END OF REPLACEMENT --- */}

                </Card>
                <div className={`flex items-center space-x-1 mt-1 px-2 ${ message.sender === 'user' ? 'text-right' : 'text-left' }`}>
                  <Clock className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {formatTimestamp(message.timestamp)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {/* --- NEW: Loading Animation --- */}
        {/* Show this block ONLY when isSending is true */}
        {isSending && (
          <div className="flex items-start space-x-3 mb-6">
             {/* AI Avatar */}
            <Avatar className="w-8 h-8 flex-shrink-0 bg-gradient-to-br from-emerald-500 to-teal-600">
              <AvatarFallback className="text-white text-xs bg-gradient-to-br from-emerald-500 to-teal-600">
                <Scale className="w-4 h-4" />
              </AvatarFallback>
            </Avatar>

            {/* Loading Bubble */}
            <div className="max-w-[70%] flex flex-col items-start">
               <Card className="p-4 bg-gradient-to-br from-white to-emerald-50/50 dark:from-gray-800 dark:to-gray-700 border border-emerald-200/50 dark:border-gray-700 shadow-md">
                 <div className="flex items-center space-x-3">
                   {/* Bouncing Dots Animation */}
                   <div className="flex space-x-1">
                     <div className="w-2 h-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full animate-bounce"></div>
                     <div className="w-2 h-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full animate-bounce [animation-delay:0.1s]"></div>
                     <div className="w-2 h-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                   </div>
                   {/* Text */}
                   <span className="text-sm text-gray-700 dark:text-gray-400 font-medium">
                     Legify AI is analyzing...
                   </span>
                 </div>
               </Card>
            </div>
          </div>
        )}
        {/* --- End Loading Animation --- */}

        {/* Invisible div to target for scrolling */}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

export default ChatWindow;