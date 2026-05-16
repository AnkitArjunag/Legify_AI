import React, { useState } from 'react';
import { Plus, MessageSquare, Clock, Trash2 } from 'lucide-react';
import { useChat } from '../hooks/useChat';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
// Badge import is no longer needed unless used elsewhere, but safe to keep
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const Sidebar: React.FC = () => {
  const { chats, currentChat, createNewChat, selectChat, deleteChat } = useChat();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [chatToDelete, setChatToDelete] = useState<string | null>(null);

  const handleDeleteClick = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation(); // Prevent triggering the chat selection
    setChatToDelete(chatId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (chatToDelete) {
      deleteChat(chatToDelete);
      setDeleteDialogOpen(false);
      setChatToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setChatToDelete(null);
  };

  const formatDate = (timestamp: string) => {
    // --- START OF FIX ---
    // Ensure the timestamp from the server is treated as UTC
    let date: Date;
    if (timestamp?.endsWith('Z')) { // Add null/undefined check for safety
      date = new Date(timestamp);
    } else if (timestamp) { // Only append Z if timestamp exists
      date = new Date(timestamp + 'Z');
    } else {
      return 'Invalid date'; // Handle case where timestamp is missing
    }
    // --- END OF FIX ---

    const now = new Date();

    // Check if date is valid before calculating difference
    if (isNaN(date.getTime())) {
        return 'Invalid date';
    }

    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) {
      // It's today, show the time in local format
      return new Intl.DateTimeFormat('en-IN', {
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
    } else if (diffInDays === 1) {
      return 'Yesterday';
    } else if (diffInDays < 7) {
      return new Intl.DateTimeFormat('en-IN', {
        weekday: 'short'
      }).format(date);
    } else {
      return new Intl.DateTimeFormat('en-IN', {
        month: 'short',
        day: 'numeric'
      }).format(date);
    }
  };


  const truncateTitle = (title: string, maxLength: number = 30) => {
    return title.length > maxLength ? title.substring(0, maxLength) + '...' : title;
  };

  return (
    <div className="w-1/4 min-w-[300px] bg-gradient-to-b from-white/80 via-blue-50/60 to-purple-50/60 dark:from-gray-800/60 dark:via-gray-800/60 dark:to-gray-800/60 backdrop-blur-xl border-r border-blue-200/50 dark:border-gray-700/50 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-blue-200/50 dark:border-gray-700/50 bg-gradient-to-r from-white/50 to-blue-50/50 dark:from-gray-800/50 dark:to-gray-800/50">
        <Button
          onClick={createNewChat}
          className="w-full bg-gradient-to-r from-blue-500 via-purple-500 to-blue-600 hover:from-blue-600 hover:via-purple-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          size="lg"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Legal Chat
        </Button>
      </div>

      {/* Chat History */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="p-4 pb-2 bg-gradient-to-r from-white/30 to-blue-50/30 dark:from-gray-800/30 dark:to-gray-800/30">
          {/* --- BADGE REMOVED FROM HERE --- */}
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-300 flex items-center">
              <MessageSquare className="w-4 h-4 mr-2 text-blue-600 dark:text-blue-400" />
              Recent Chats
            </h3>
            {/* The Badge component displaying chats.length was here */}
          </div>
        </div>

        <ScrollArea className="flex-1 px-4">
          <TooltipProvider>
            <div className="space-y-2 pb-4">
              {chats.map((chat, index) => {
                if (!chat?.id) {
                  console.warn(`Chat at index ${index} has no ID:`, chat);
                  return null;
                }

                const isActive = currentChat?.id === chat.id;
                // messageCount calculation removed as it wasn't used visually anymore
                // const messageCount = chat.messages?.length || 0;

                return (
                  <Tooltip key={chat.id} delayDuration={500}>
                    <TooltipTrigger asChild>
                      <Card
                        className={`p-3 cursor-pointer transition-all duration-200 hover:shadow-lg group border-0 ${
                          isActive
                            ? 'bg-gradient-to-r from-blue-100 via-purple-50 to-blue-100 dark:from-blue-900/30 dark:to-purple-900/30 shadow-lg ring-2 ring-blue-300/50 dark:ring-blue-700/50'
                            : 'bg-gradient-to-r from-white/70 to-blue-50/30 dark:from-gray-700/50 dark:to-gray-600/50 hover:from-blue-50/70 hover:to-purple-50/50 dark:hover:from-gray-600/70 dark:hover:to-gray-500/70 shadow-sm hover:shadow-md'
                        }`}
                        onClick={() => {
                          if (!chat.id) {
                            console.error('No chat ID available for chat:', chat);
                            return;
                          }
                          selectChat(chat.id);
                        }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <div className={`w-2 h-2 rounded-full ${
                                isActive ? 'bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg' : 'bg-gray-400 dark:bg-gray-600'
                              }`} />
                              <h4 className={`text-sm font-medium truncate ${
                                isActive
                                  ? 'text-blue-700 dark:text-blue-300'
                                  : 'text-gray-900 dark:text-white'
                              }`}>
                                {truncateTitle(chat.title || 'Untitled Chat')}
                              </h4>
                            </div>

                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400">
                                <Clock className="w-3 h-3" />
                                <span>
                                  {/* Ensure created_at exists before formatting */}
                                  {chat.created_at ? formatDate(chat.created_at) : 'No date'}
                                </span>
                              </div>
                               {/* Message count badge removed from here too */}
                            </div>
                          </div>

                          {/* Delete button */}
                          {isActive && (
                            <div className="ml-2 flex-shrink-0">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={(e) => handleDeleteClick(e, chat.id)}
                                    className="h-6 w-6 text-red-500 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Delete this chat</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          )}
                        </div>
                      </Card>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="max-w-xs">
                       {/* Tooltip content adjusted slightly */}
                      <div className="space-y-1">
                        <p className="font-medium">{chat.title || 'Untitled Chat'}</p>
                        {/* <p className="text-xs text-gray-500">{messageCount} {messageCount === 1 ? 'message' : 'messages'}</p> */}
                        <p className="text-xs text-gray-500">
                          Created {chat.created_at ? formatDate(chat.created_at) : 'Unknown'}
                        </p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </TooltipProvider>

          {chats.length === 0 && (
            <Card className="p-6 text-center bg-gradient-to-br from-white via-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-700 border-0 shadow-lg">
              <MessageSquare className="w-12 h-12 text-gradient bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-3 opacity-70" />
              <p className="text-sm text-gray-700 dark:text-gray-400 mb-2 font-medium">
                No conversations yet
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-500">
                Start your first legal consultation above
              </p>
            </Card>
          )}
        </ScrollArea>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Chat</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this chat? This action cannot be undone and all messages in this conversation will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleDeleteCancel}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete Chat
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Sidebar;