import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { API_URL } from '../config/api';
import { toast } from '@/hooks/use-toast';

// Define the data structures
interface Message {
  id: string; // Keep as string for frontend consistency
  chat_id: string;
  text: string;
  sender: 'user' | 'model';
  timestamp: string; // ISO format string
}

interface Chat {
  id: string; // Keep as string
  user_id: string;
  title: string;
  messages: Message[];
  created_at: string; // ISO format string
  pdf_id?: string; // Keep as string
}

// --- Type for the response from POST /api/chats (matches backend) ---
interface ChatCreateResponse extends Omit<Chat, 'messages'> {
    welcome_message: Message; // Expect the welcome message object
}


interface ChatContextType {
  chats: Chat[]; // List of chats for sidebar (might not need full messages here)
  currentChat: Chat | null; // The currently active chat, including messages
  isLoading: boolean; // General loading (e.g., switching chats)
  isSending: boolean; // Specific state for message sending spinner
  isUploading: boolean; // Specific state for PDF processing spinner
  error: string | null;
  createNewChat: () => Promise<void>;
  selectChat: (chatId: string) => Promise<void>;
  sendMessage: (text: string, model: 'rag' | 'gemini') => Promise<void>; // <-- MODIFIED
  uploadAndLinkPdf: (file: File) => Promise<void>;
  deleteCurrentChat: () => Promise<void>;
  deleteChat: (chatId: string) => Promise<void>;
  deleteAllChats: () => void;
}

export const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, isAuthenticated } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChat, setCurrentChat] = useState<Chat | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const authHeader = useCallback(() => ({ 'Authorization': `Bearer ${token}` }), [token]);
  const jsonAuthHeader = useCallback(() => ({ ...authHeader(), 'Content-Type': 'application/json' }), [authHeader]);

  // Fetch all chats for sidebar
  const fetchChats = useCallback(async () => {
     // ... (fetchChats logic remains the same) ...
      if (!token) return;
      try {
          const response = await fetch(`${API_URL}/api/chats`, { headers: jsonAuthHeader() });
          if (!response.ok) throw new Error("Failed fetch chats.");
          const data = await response.json();
          // Ensure IDs are strings from the start
          const transformedData = data.map((chat: any) => ({
              ...chat,
              id: chat.id ?? chat._id, // Prefer id if already stringified by Pydantic
              pdf_id: chat.pdf_id // Already stringified by Pydantic
          }));
          setChats(transformedData);
      } catch (err: any) { setError(err.message); }
  }, [token, jsonAuthHeader]);

  useEffect(() => {
    if (isAuthenticated) fetchChats();
    else { setChats([]); setCurrentChat(null); }
  }, [isAuthenticated, fetchChats]);

  // Fetch messages for a specific chat
   const fetchMessagesForChat = useCallback(async (chatId: string): Promise<Message[]> => {
       // ... (fetchMessagesForChat logic remains the same) ...
        if (!chatId || !token) return [];
       try {
           const response = await fetch(`${API_URL}/api/chats/${chatId}/messages`, { headers: jsonAuthHeader() });
           if (!response.ok) {
               if (response.status === 404) { setChats(prev => prev.filter(c => c.id !== chatId)); if(currentChat?.id === chatId) setCurrentChat(null); toast({ title: "Chat not found", variant: "destructive" }); }
               throw new Error(`HTTP ${response.status}`);
           }
           const messagesFromServer = await response.json();
           // Ensure IDs are strings
           const transformedMessages = messagesFromServer.map((msg: any) => ({ ...msg, id: msg.id ?? msg._id, chat_id: msg.chat_id })); // Map chat_id too
           console.log(`💬 Fetched ${transformedMessages.length} msgs for ${chatId}`);
           return transformedMessages;
       } catch (err) { console.error('❌ Error fetchMessages:', err); setError(`Failed load msgs`); return []; }
   }, [token, jsonAuthHeader, currentChat?.id]);

  // --- MODIFIED: createNewChat now handles welcome message ---
  const createNewChat = async () => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/api/chats`, { method: 'POST', headers: jsonAuthHeader() });
      if (!response.ok) {
          const errData = await response.json().catch(() => ({ detail: "Failed create chat" })); // Try to get error detail
          throw new Error(errData.detail || "Failed to create chat.");
      }

      // --- FIX: Expect the combined response (ChatCreateResponse) ---
      const responseData: ChatCreateResponse = await response.json();

      // --- FIX: Validate and transform the welcome message ---
       const welcomeMessage: Message = {
         ...responseData.welcome_message,
         // Ensure IDs are strings (Pydantic should handle this, but double-check)
         id: responseData.welcome_message.id ?? (responseData.welcome_message as any)._id,
         chat_id: responseData.id ?? (responseData as any)._id // Use the main chat ID
       };

      // --- FIX: Create the chat object WITH the welcome message ---
      const newChat: Chat = {
        // Ensure main chat ID is string
        id: responseData.id ?? (responseData as any)._id,
        user_id: responseData.user_id, // Already string from Pydantic
        title: responseData.title,
        created_at: responseData.created_at, // Already string from Pydantic
        pdf_id: responseData.pdf_id, // Already string or null
        messages: [welcomeMessage] // Start state WITH the welcome message
      };

      if (!newChat.id || !welcomeMessage.id) {
        console.error("Invalid data received:", responseData);
        throw new Error("Invalid chat or message data received from server");
      }

      setChats(prev => [newChat, ...prev]); // Add to sidebar list
      setCurrentChat(newChat); // Select immediately WITH the welcome message
      console.log('✅ New chat created instantly with welcome msg:', newChat);
      // No need to call selectChat immediately after anymore

    } catch (err: any) {
      setError(err.message);
      toast({ title: "Error creating chat", description: err.message, variant: "destructive" });
      console.error("❌ Create Chat Error:", err)
    } finally {
      setIsLoading(false);
    }
  };

  // Select a chat from the sidebar
  const selectChat = useCallback(async (chatId: string) => {
     // ... (selectChat logic mostly unchanged, ensures messages are fetched if needed) ...
      if (!chatId || !token || currentChat?.id === chatId) return;
     const chatFromList = chats.find(c => c.id === chatId);
      if (!chatFromList) { console.error(`Chat ${chatId} not found.`); setError(`Chat ${chatId} not found.`); return; }
     console.log('🔍 Selecting chat:', chatFromList);
     setIsLoading(true); setError(null);
     // If chat already has messages (e.g., from createNewChat), keep them briefly? Or always clear for fetch? Let's clear and fetch.
     // Check if messages already exist from createNewChat optimization
     const initialMessages = chatFromList.id === currentChat?.id ? currentChat.messages : []; // Keep if already selected, otherwise start empty
     setCurrentChat({ ...chatFromList, messages: initialMessages });

     // Fetch messages regardless, to ensure consistency and get any updates
     const messages = await fetchMessagesForChat(chatId);
     setCurrentChat(prev => (prev?.id === chatId ? { ...prev, messages } : prev));
     setIsLoading(false);
  }, [token, chats, currentChat, fetchMessagesForChat]); // Added currentChat as dependency

  // ---
  // --- THIS IS THE MODIFIED FUNCTION ---
  // ---
  const sendMessage = async (text: string, model: 'rag' | 'gemini' = 'rag') => { // <-- 1. ADD 'model' ARGUMENT
     if (!currentChat?.id || !token) { toast({ title: "No Chat Selected", variant: "destructive" }); return; }
     const trimmedText = text.trim(); if (!trimmedText) return;
     
     setIsSending(true); setError(null);
     
     const optimisticUserMessage: Message = { id: `temp_${Date.now()}`, chat_id: currentChat.id, text: trimmedText, sender: 'user', timestamp: new Date().toISOString() };
     setCurrentChat(prev => ({ ...prev!, messages: [...(prev?.messages || []), optimisticUserMessage] }));
     
     try {
       console.log(`📡 Sending msg to chat ${currentChat.id} using model: ${model}`);
       
       // --- 2. ADD 'model' TO THE REQUEST BODY ---
       const body = { 
         message: trimmedText, 
         model: model 
       };

       const response = await fetch(`${API_URL}/api/chats/${currentChat.id}/messages`, { 
         method: 'POST', 
         headers: jsonAuthHeader(), 
         body: JSON.stringify(body) // <-- Use the new body
       });

       if (!response.ok) { const d = await response.json(); throw new Error(d.detail || `Send failed: ${response.statusText}`); }
       
       console.log('✅ Sent. Refetching msgs...');
       const updatedMessages = await fetchMessagesForChat(currentChat.id); // Refetch
       setCurrentChat(prev => (prev?.id === currentChat.id ? { ...prev, messages: updatedMessages } : prev));
       console.log('🔄 Chat updated.');

     } catch (err: any) { 
       setError(err.message); 
       toast({ title: "Error sending", description: err.message, variant: "destructive" }); 
       console.error('❌ Send fail:', err); 
       setCurrentChat(prev => ({ ...prev!, messages: prev!.messages.filter(msg => msg.id !== optimisticUserMessage.id) })); // Remove optimistic on error
     }
     finally { setIsSending(false); }
  };
  // --- END OF MODIFIED FUNCTION ---

  // Handle PDF Upload and Linking
  const uploadAndLinkPdf = async (file: File) => {
     // ... (uploadAndLinkPdf logic remains the same) ...
      if (!currentChat?.id || !token) { toast({ title: "No Chat Selected", variant: "destructive" }); return; }
     setIsUploading(true); setError(null); console.log(`📄 Uploading PDF for chat ${currentChat.id}`);
     try {
       const formData = new FormData(); formData.append('file', file);
       console.log('📡 Uploading PDF...');
       const upRes = await fetch(`${API_URL}/api/pdfs/upload`, { method: 'POST', headers: authHeader(), body: formData });
       if (!upRes.ok) { const d = await upRes.json(); throw new Error(d.detail || `Upload fail: ${upRes.statusText}`); }
       const upResult = await upRes.json(); const pdfId = upResult.pdf_id; console.log(`✅ Uploaded PDF ID: ${pdfId}`);
       console.log(`🔗 Linking PDF to chat ${currentChat.id}...`);
       // Ensure request body has pdf_id as string
       const linkRes = await fetch(`${API_URL}/api/chats/${currentChat.id}/link_pdf`, { method: 'POST', headers: jsonAuthHeader(), body: JSON.stringify({ pdf_id: pdfId }) });
       if (!linkRes.ok) { const d = await linkRes.json(); throw new Error(d.detail || `Link fail: ${linkRes.statusText}`); }
       const linkResult = await linkRes.json(); console.log('✅ PDF linked:', linkResult);
       // Use correct field name from backend response
       const confirmMsgFromServer = linkResult.confirmation_message; // Make sure backend sends this name
       // Ensure IDs are strings
       const confirmMsg: Message = { ...confirmMsgFromServer, id: confirmMsgFromServer.id ?? (confirmMsgFromServer as any)._id, chat_id: currentChat.id };
       console.log('🤖 Adding bot confirm msg:', confirmMsg);
       setCurrentChat(prev => ({...prev!, pdf_id: pdfId, messages: [...(prev?.messages || []), confirmMsg]}));
       setChats(prev => prev.map(c => c.id === currentChat.id ? {...c, pdf_id: pdfId} : c));
       toast({ title: "PDF Processed", description: `"${file.name}" ready.` });
     } catch (err: any) { setError(err.message); toast({ title: "PDF Fail", description: err.message, variant: "destructive" }); console.error('❌ PDF process error:', err); }
     finally { setIsUploading(false); }
  };

 // Delete a specific chat
  const deleteChat = async (chatId: string) => {
    // ... (deleteChat logic remains the same) ...
     if (!chatId || !token) return;
    const chatsBefore = chats; const currentBefore = currentChat;
    setChats(prev => prev.filter(c => c.id !== chatId)); if (currentChat?.id === chatId) setCurrentChat(null);
    setError(null);
    try {
      console.log(`🗑️ Deleting chat ${chatId}...`);
      const response = await fetch(`${API_URL}/api/chats/${chatId}`, { method: 'DELETE', headers: authHeader() });
      if (!response.ok && response.status !== 204) { setChats(chatsBefore); setCurrentChat(currentBefore); throw new Error(`Delete fail: ${response.statusText}`); }
      console.log(`✅ Chat ${chatId} deleted.`); toast({ title: "Chat Deleted" });
    } catch (err: any) { setError(err.message); setChats(chatsBefore); setCurrentChat(currentBefore); toast({ title: "Delete Error", description: err.message, variant: "destructive" }); console.error('❌ Delete chat error:', err); }
  };

  const deleteCurrentChat = async () => { if (currentChat?.id) await deleteChat(currentChat.id); };
  const deleteAllChats = () => { setChats([]); setCurrentChat(null); console.log('🧹 Cleared chats frontend.'); };

  const value = { chats, currentChat, isLoading, isSending, isUploading, error, createNewChat, selectChat, sendMessage, uploadAndLinkPdf, deleteCurrentChat, deleteChat, deleteAllChats };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

// Custom hook to use the chat context
export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};