// API Configuration for different environments
const getApiUrl = (): string => {
  // Check if we're in development or production
  if (import.meta.env.DEV) {
    // Development environment
    return 'http://localhost:3001';
  }
  
  // Production environment - use new Railway backend
  return 'https://backend-production-d232.up.railway.app';
};

export const API_URL = getApiUrl();

// API endpoints
export const API_ENDPOINTS = {
  auth: {
    login: '/api/auth/token',
    register: '/api/auth/register',
  },
  users: {
    me: '/api/users/me',
    changePassword: '/api/users/change-password',
  },
  chats: {
    base: '/api/chats',
    messages: (chatId: string) => `/api/chats/${chatId}/messages`,
    delete: (chatId: string) => `/api/chats/${chatId}`,
  },
  pdfs: {
    upload: '/api/pdfs/upload',
    list: '/api/pdfs',
    text: (pdfId: string) => `/api/pdfs/${pdfId}/text`,
    analyze: (pdfId: string) => `/api/pdfs/${pdfId}/analyze`,
    delete: (pdfId: string) => `/api/pdfs/${pdfId}`,
  },
  health: '/api/health',
} as const;

// Helper function to build full URL
export const buildApiUrl = (endpoint: string): string => {
  return `${API_URL}${endpoint}`;
};

export default API_URL;
