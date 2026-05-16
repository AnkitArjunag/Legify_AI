// API Configuration
const isDevelopment = import.meta.env.DEV;
const API_BASE_URL = isDevelopment 
  ? 'http://localhost:3001' 
  : 'https://legify-ai-backend-production.up.railway.app';

export { API_BASE_URL };
