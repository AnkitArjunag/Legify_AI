
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useChat } from '../hooks/useChat';
import { useTheme } from '../contexts/ThemeContext';
import { ArrowLeft, Edit, Moon, Sun, Camera, Shield, Trash2, Key, Mail, ChevronDown, ChevronUp, User } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { API_URL } from '../config/api';
import { Label } from '@/components/ui/label';
import EditProfileModal from '../components/EditProfileModal';
import ChangePasswordModal from '../components/ChangePasswordModal';

const ProfilePage: React.FC = () => {
  const { user, logout, deleteAccount, deleteAllChats } = useAuth();
  const { deleteAllChats: clearChatState, chats } = useChat();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDeleteChatsConfirm, setShowDeleteChatsConfirm] = useState(false);
  const [showDangerZone, setShowDangerZone] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);

  // Calculate total chats
  const totalChats = chats.length;

  // Helper functions to format dates
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long'
    });
  };

  const formatLastLogin = (dateString?: string) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`;
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Real data from user object
  const memberSince = formatDate(user?.createdAt);
  const lastLogin = formatLastLogin(user?.lastLogin);
  const isEmailVerified = true; // This would need to be added to backend if needed
  const userRole = "Premium User"; // This would need to be added to backend if needed

  // Load profile picture on component mount
  useEffect(() => {
    const loadProfilePicture = async () => {
      if (user?.profilePicture) {
        setProfileImage(`${API_URL}/api/users/profile-picture/${user.profilePicture}`);
      }
    };

    loadProfilePicture();
  }, [user?.profilePicture]);

  const handleLogout = () => {
    logout();
    toast({
      title: "Logged out",
      description: "You have been successfully logged out.",
    });
    navigate('/');
  };

  const handleProfileImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_URL}/api/users/profile-picture`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        // Update the profile image URL
        setProfileImage(`${API_URL}/api/users/profile-picture/${result.file_id}`);
        toast({
          title: "Profile picture updated",
          description: "Your profile picture has been updated successfully.",
        });
      } else {
        const error = await response.json();
        toast({
          title: "Upload failed",
          description: error.detail || "Failed to upload profile picture.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "An error occurred while uploading the image.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const success = await deleteAccount();
      if (success) {
        toast({
          title: "Account deleted",
          description: "Your account has been permanently deleted.",
          variant: "destructive",
        });
        navigate('/auth');
      } else {
        toast({
          title: "Error",
          description: "Failed to delete account. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    }
    setShowDeleteConfirm(false);
  };

  const handleDeleteProfilePicture = async () => {
    try {
      const response = await fetch(`${API_URL}/api/users/profile-picture`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        setProfileImage(null);
        toast({
          title: "Profile picture removed",
          description: "Your profile picture has been removed successfully.",
        });
      } else {
        const error = await response.json();
        toast({
          title: "Delete failed",
          description: error.detail || "Failed to delete profile picture.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Delete failed",
        description: "An error occurred while deleting the image.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAllChats = async () => {
    try {
      const success = await deleteAllChats();
      if (success) {
        // Clear the frontend chat state
        clearChatState();
        toast({
          title: "All chats deleted",
          description: "All your chat history has been permanently deleted.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to delete chats. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    }
    setShowDeleteChatsConfirm(false);
  };

  const handleResendVerification = () => {
    toast({
      title: "Verification email sent",
      description: "Please check your inbox for the verification email.",
    });
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-purple-900">
      {/* Animated Background Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-4 -left-4 w-72 h-72 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute -top-4 -right-4 w-72 h-72 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-gradient-to-r from-pink-400 to-red-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
        <div className="absolute top-1/2 right-1/4 w-60 h-60 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-3000"></div>
      </div>

      {/* Navigation Header */}
      <div className="relative z-10 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-200/50 dark:border-gray-700/50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/chat')}
              className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-all duration-200 hover:scale-105"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="font-medium">Back to Chat</span>
            </button>
            
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="hover:bg-gray-100/50 dark:hover:bg-gray-700/50 backdrop-blur-sm transition-all duration-200 hover:scale-105"
              >
                {theme === 'light' ? (
                  <Moon className="w-5 h-5" />
                ) : (
                  <Sun className="w-5 h-5" />
                )}
              </Button>
              
              <Button
                variant="destructive"
                onClick={handleLogout}
                className="bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Profile Card */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
        <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl border border-white/20 dark:border-gray-700/50 shadow-2xl rounded-3xl overflow-hidden hover:shadow-3xl transition-all duration-500 hover:scale-[1.01]">
          {/* Card Header with Gradient */}
          <CardHeader className="bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 dark:from-blue-600/20 dark:via-purple-600/20 dark:to-pink-600/20 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <CardTitle className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Profile
              </CardTitle>
              <Button
                onClick={() => setShowEditModal(true)}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 rounded-xl w-full sm:w-auto"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 sm:space-y-8 p-4 sm:p-6 lg:p-8">
            {/* Profile Header with Enhanced Design and Statistics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Profile Information Card */}
              <div className="bg-gradient-to-br from-blue-50/50 to-purple-50/50 dark:from-gray-800/50 dark:to-gray-700/50 rounded-2xl p-4 sm:p-6 backdrop-blur-sm border border-white/20 dark:border-gray-700/30 shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="flex items-center space-x-4">
                  <div className="relative group flex-shrink-0">
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
                    <Avatar className="relative w-16 h-16 sm:w-20 sm:h-20 border-4 border-white dark:border-gray-700 shadow-2xl">
                      <AvatarImage src={profileImage || undefined} alt="Profile" className="object-cover" />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-lg sm:text-xl font-bold">
                        {user?.username?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    
                    {/* Camera Upload Button */}
                    <label htmlFor="profile-upload" className="absolute bottom-0 right-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full p-1.5 cursor-pointer hover:from-blue-600 hover:to-purple-700 transition-all duration-200 hover:scale-110 shadow-lg">
                      <Camera className="w-3 h-3 text-white" />
                      <input
                        id="profile-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleProfileImageUpload}
                        className="hidden"
                        title="Upload profile picture"
                        aria-label="Upload profile picture"
                      />
                    </label>
                    
                    {/* Delete Picture Button */}
                    {profileImage && (
                      <button
                        onClick={handleDeleteProfilePicture}
                        className="absolute top-0 right-0 bg-gradient-to-r from-red-500 to-pink-600 rounded-full p-1 cursor-pointer hover:from-red-600 hover:to-pink-700 transition-all duration-200 hover:scale-110 shadow-lg"
                        title="Remove profile picture"
                      >
                        <Trash2 className="w-2.5 h-2.5 text-white" />
                      </button>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent mb-1">
                      {user?.username}
                    </h2>
                    <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 font-medium">{user?.email}</p>
                  </div>
                </div>
              </div>

              {/* Statistics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-4 border border-purple-200/30 dark:border-purple-700/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-gray-800 dark:text-gray-200">Chat Sessions</h3>
                  </div>
                  <p className="text-xl sm:text-2xl font-bold text-purple-600 dark:text-purple-400 mb-1">{totalChats}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Total conversations</p>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4 border border-green-200/30 dark:border-green-700/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-gray-800 dark:text-gray-200">Join Date</h3>
                  </div>
                  <p className="text-lg sm:text-xl font-bold text-green-600 dark:text-green-400 mb-1">{memberSince}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Member since</p>
                </div>
              </div>
            </div>

            <Separator className="bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent h-px" />

            {/* Account Information Section */}
            <div className="bg-gradient-to-br from-blue-50/50 to-purple-50/50 dark:from-gray-800/50 dark:to-gray-700/50 rounded-2xl p-4 sm:p-6 backdrop-blur-sm border border-white/20 dark:border-gray-700/30">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6 flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                  <User className="w-4 h-4 text-white" />
                </div>
                Account Information
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center space-x-2">
                    <User className="w-4 h-4" />
                    <span>Username</span>
                  </Label>
                  <div className="px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-gradient-to-r from-gray-50 to-white dark:from-gray-700 dark:to-gray-600 text-gray-900 dark:text-white shadow-inner font-medium">
                    {user?.username}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center space-x-2">
                    <Mail className="w-4 h-4" />
                    <span>Email</span>
                  </Label>
                  <div className="px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-gradient-to-r from-gray-50 to-white dark:from-gray-700 dark:to-gray-600 text-gray-900 dark:text-white flex items-center justify-between shadow-inner">
                    <span className="font-medium break-all">{user?.email}</span>
                    {!isEmailVerified && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleResendVerification}
                        className="ml-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0 hover:from-blue-600 hover:to-purple-700 transition-all duration-200 hover:scale-105 flex-shrink-0"
                      >
                        <Mail className="w-3 h-3 mr-1" />
                        Verify
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <Separator className="bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent h-px" />

            {/* Security and Danger Zone Side by Side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Security Section */}
              <div className="bg-gradient-to-br from-green-50/50 to-blue-50/50 dark:from-gray-800/50 dark:to-gray-700/50 rounded-2xl p-4 sm:p-6 backdrop-blur-sm border border-white/20 dark:border-gray-700/30">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6 flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg flex items-center justify-center mr-3">
                    <Key className="w-4 h-4 text-white" />
                  </div>
                  Security
                </h3>
                <Button
                  variant="outline"
                  onClick={() => setShowChangePasswordModal(true)}
                  className="bg-gradient-to-r from-green-500 to-blue-600 text-white border-0 hover:from-green-600 hover:to-blue-700 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 rounded-xl w-full"
                >
                  <Key className="w-4 h-4 mr-2" />
                  Change Password
                </Button>
              </div>

              {/* Danger Zone */}
              <div className="bg-gradient-to-br from-red-50/50 to-pink-50/50 dark:from-red-900/20 dark:to-pink-900/20 rounded-2xl p-4 sm:p-6 backdrop-blur-sm border border-red-200/30 dark:border-red-800/30">
                <div 
                  className="flex items-center justify-between cursor-pointer group"
                  onClick={() => setShowDangerZone(!showDangerZone)}
                >
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-pink-600 rounded-lg flex items-center justify-center mr-3 group-hover:scale-110 transition-transform duration-200">
                      <Trash2 className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold text-red-700 dark:text-red-400 group-hover:text-red-800 dark:group-hover:text-red-300 transition-colors">
                        Danger Zone
                      </h3>
                      <p className="text-sm text-red-600 dark:text-red-500">Irreversible actions</p>
                    </div>
                  </div>
                  {showDangerZone ? (
                    <ChevronUp className="w-5 h-5 text-red-600 dark:text-red-400 group-hover:scale-110 transition-transform duration-200" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-red-600 dark:text-red-400 group-hover:scale-110 transition-transform duration-200" />
                  )}
                </div>
                
                {showDangerZone && (
                  <div className="mt-6 space-y-4 animate-in slide-in-from-top-2 duration-300">
                    <div className="flex flex-col gap-3">
                      <Button
                        variant="outline"
                        onClick={() => setShowDeleteChatsConfirm(true)}
                        className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 hover:from-orange-600 hover:to-red-600 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 rounded-xl"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete All Chats
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => setShowDeleteConfirm(true)}
                        className="w-full bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 rounded-xl"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Account
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Edit Profile Modal */}
      <EditProfileModal 
        open={showEditModal} 
        onOpenChange={setShowEditModal}
        user={user}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal 
        open={showChangePasswordModal} 
        onOpenChange={setShowChangePasswordModal}
      />

      {/* Delete Account Confirmation */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-red-600">Delete Account</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete your account and remove all your data from our servers.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end space-x-2 mt-6">
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteAccount}>
              Delete Account
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete All Chats Confirmation */}
      <Dialog open={showDeleteChatsConfirm} onOpenChange={setShowDeleteChatsConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-red-600">Delete All Chats</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete all your chat history and conversations.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end space-x-2 mt-6">
            <Button variant="outline" onClick={() => setShowDeleteChatsConfirm(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteAllChats}>
              Delete All Chats
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProfilePage;
