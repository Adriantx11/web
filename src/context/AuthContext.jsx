import React, { createContext, useState, useEffect } from 'react';

// Create auth context
const AuthContext = createContext();

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on initial render
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Login function
  const login = (email, password) => {
    // For demo purposes, we'll use a simple check
    // In a real app, this would validate against a backend
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      const userData = { ...user, password: undefined }; // Don't store password in state
      setCurrentUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      return true;
    }
    return false;
  };

  // Register function
  const register = (name, email, password, numericId) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if user already exists
    if (users.some(u => u.email === email)) {
      return false;
    }

    // Create new user
    const newUser = { 
      id: Date.now().toString(),
      name, 
      email, 
      password,
      numericId, // Add numericId for Telegram bot integration
      role: 'user', // Default role
      subscriptionStatus: 'free', // Default subscription status
      subscriptionExpiry: null
    };

    // Save to localStorage
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Log in the new user
    const userData = { ...newUser, password: undefined }; // Don't store password in state
    setCurrentUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    
    return true;
  };

  // Logout function
  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('user');
  };

  // Update subscription status
  const updateSubscription = (status, expiryDate = null) => {
    if (!currentUser) return false;
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    
    if (userIndex !== -1) {
      users[userIndex].subscriptionStatus = status;
      users[userIndex].subscriptionExpiry = expiryDate;
      localStorage.setItem('users', JSON.stringify(users));
      
      const updatedUser = { 
        ...currentUser, 
        subscriptionStatus: status, 
        subscriptionExpiry: expiryDate 
      };
      setCurrentUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      return true;
    }
    
    return false;
  };

  // Check if user is admin
  const isAdmin = () => {
    return currentUser?.role === 'admin';
  };

  // Auth context value
  const value = {
    currentUser,
    loading,
    login,
    register,
    logout,
    updateSubscription,
    isAdmin
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Export the context for the separate hook file
export { AuthContext };