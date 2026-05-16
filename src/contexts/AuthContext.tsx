import React, { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import { API_URL } from '../config/api';

// Define the shape of the User object
interface User {
  id: string;
  email: string;
  username: string;
  createdAt?: string;
  lastLogin?: string;
  profilePicture?: string;
}

// Define the shape of the data for updating a user
interface UpdateUserData {
  username?: string;
  email?: string;
  password?: string;
}

// Define the shape of the context data
interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  user: User | null;
  login: (email, password) => Promise<boolean>;
  register: (username, email, password) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  updateUser: (data: UpdateUserData) => Promise<boolean>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  deleteAllChats: () => Promise<boolean>;
  deleteAccount: () => Promise<boolean>;
}

// Export the context itself so the custom hook can use it
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // --- STATE MANAGEMENT ---
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // --- HELPER FUNCTION TO FETCH USER DATA ---
  const fetchUser = useCallback(async (authToken: string) => {
    try {
      const response = await fetch(`${API_URL}/api/users/me`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        setIsAuthenticated(true);
      } else {
        logout();
      }
    } catch (e) {
      console.error("Failed to fetch user", e);
      logout();
    }
  }, []);

  // --- EFFECT TO CHECK FOR TOKEN ON APP LOAD ---
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      fetchUser(storedToken);
    }
  }, [fetchUser]);

  // --- LOGIN FUNCTION ---
  const login = async (email, password) => {
    try {
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);

      const response = await fetch(`${API_URL}/api/auth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString(),
      });

      if (!response.ok) return false;

      const data = await response.json();
      const newToken = data.access_token;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      await fetchUser(newToken);
      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };
  
  // --- REGISTER FUNCTION ---
  const register = async (username, email, password) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });
      
      if (response.ok) {
        return { success: true, message: "Registration successful! Please log in." };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.detail || "Registration failed." };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: "An unexpected error occurred." };
    }
  };

  // --- LOGOUT FUNCTION ---
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  // --- UPDATE USER FUNCTION ---
  const updateUser = async (data: UpdateUserData) => {
    if (!token) return false;
    try {
      const response = await fetch(`${API_URL}/api/users/me`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        const updatedUserData = await response.json();
        setUser(updatedUserData);
        return true;
      }
      return false;
    } catch (e) {
      console.error("Failed to update user", e);
      return false;
    }
  };

  // --- CHANGE PASSWORD FUNCTION ---
  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!token) return false;
    
    try {
      const response = await fetch(`${API_URL}/api/users/change-password`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword
        })
      });

      return response.ok;
    } catch (e) {
      console.error("Failed to change password", e);
      return false;
    }
  };

  // --- DELETE ALL CHATS FUNCTION ---
  const deleteAllChats = async () => {
    if (!token) return false;
    
    try {
      const response = await fetch(`${API_URL}/api/users/chats`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      return response.ok;
    } catch (e) {
      console.error("Failed to delete all chats", e);
      return false;
    }
  };

  // --- DELETE ACCOUNT FUNCTION ---
  const deleteAccount = async () => {
    if (!token) return false;
    
    try {
      const response = await fetch(`${API_URL}/api/users/me`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Auto logout after successful account deletion
        logout();
        return true;
      }
      return false;
    } catch (e) {
      console.error("Failed to delete account", e);
      return false;
    }
  };

  // --- VALUE PROVIDED TO CHILDREN ---
  const value = useMemo(() => ({ 
    isAuthenticated, 
    token, 
    user, 
    login, 
    register, 
    logout, 
    updateUser, 
    changePassword, 
    deleteAllChats, 
    deleteAccount 
  }), [isAuthenticated, token, user]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
