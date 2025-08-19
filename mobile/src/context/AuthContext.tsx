import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

// Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isVerified: boolean;
  riskTier: string;
  investorProfile?: {
    riskScore: number;
    suitabilityLevel: string;
    investmentLimit: number;
    totalInvested: number;
  };
  kycProfile?: {
    status: string;
    documentType: string;
    documentNumber: string;
  };
  wallet?: {
    balance: number;
    availableAmount: number;
  };
}

export interface AuthState {
  isAuthenticated: boolean;
  isKYCComplete: boolean;
  user: User | null;
  token: string | null;
  isLoading: boolean;
}

export interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  refreshToken: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: string;
}

// API base URL
const API_BASE_URL = 'http://localhost:3000/api';

// Auth Context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth Provider
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    isKYCComplete: false,
    user: null,
    token: null,
    isLoading: true,
  });

  // Check authentication status on app start
  useEffect(() => {
    checkAuthStatus();
  }, []);

  // Check if user is authenticated and KYC is complete
  const checkKYCStatus = (user: User): boolean => {
    return user.kycProfile?.status === 'APPROVED';
  };

  // Store auth data in AsyncStorage
  const storeAuthData = async (token: string, user: User) => {
    try {
      await AsyncStorage.setItem('authToken', token);
      await AsyncStorage.setItem('userData', JSON.stringify(user));
    } catch (error) {
      console.error('Error storing auth data:', error);
    }
  };

  // Clear auth data from AsyncStorage
  const clearAuthData = async () => {
    try {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userData');
    } catch (error) {
      console.error('Error clearing auth data:', error);
    }
  };

  // Check authentication status
  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const userData = await AsyncStorage.getItem('userData');

      if (token && userData) {
        const user = JSON.parse(userData);
        const isKYCComplete = checkKYCStatus(user);

        setAuthState({
          isAuthenticated: true,
          isKYCComplete,
          user,
          token,
          isLoading: false,
        });
      } else {
        setAuthState({
          isAuthenticated: false,
          isKYCComplete: false,
          user: null,
          token: null,
          isLoading: false,
        });
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      setAuthState({
        isAuthenticated: false,
        isKYCComplete: false,
        user: null,
        token: null,
        isLoading: false,
      });
    }
  };

  // Login function
  const login = async (email: string, password: string) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      const { token, user } = data;
      const isKYCComplete = checkKYCStatus(user);

      // Store auth data
      await storeAuthData(token, user);

      // Update state
      setAuthState({
        isAuthenticated: true,
        isKYCComplete,
        user,
        token,
        isLoading: false,
      });
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      Alert.alert('Login Error', error instanceof Error ? error.message : 'An error occurred during login');
      throw error;
    }
  };

  // Register function
  const register = async (userData: RegisterData) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      Alert.alert(
        'Registration Successful',
        'Please check your email to verify your account before logging in.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      Alert.alert('Registration Error', error instanceof Error ? error.message : 'An error occurred during registration');
      throw error;
    } finally {
      setAuthState(prev => ({ ...prev, isLoading: false }));
    }
  };

  // Logout function
  const logout = async () => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));

      // Call logout API if token exists
      if (authState.token) {
        try {
          await fetch(`${API_BASE_URL}/auth/logout`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${authState.token}`,
              'Content-Type': 'application/json',
            },
          });
        } catch (error) {
          console.error('Error calling logout API:', error);
        }
      }

      // Clear stored data
      await clearAuthData();

      // Update state
      setAuthState({
        isAuthenticated: false,
        isKYCComplete: false,
        user: null,
        token: null,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error during logout:', error);
      setAuthState(prev => ({ ...prev, isLoading: false }));
    }
  };

  // Update user data
  const updateUser = (userData: Partial<User>) => {
    if (authState.user) {
      const updatedUser = { ...authState.user, ...userData };
      const isKYCComplete = checkKYCStatus(updatedUser);

      setAuthState(prev => ({
        ...prev,
        user: updatedUser,
        isKYCComplete,
      }));

      // Update stored user data
      AsyncStorage.setItem('userData', JSON.stringify(updatedUser));
    }
  };

  // Refresh token
  const refreshToken = async () => {
    try {
      if (!authState.token) return;

      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authState.token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const user = data.user;
        const isKYCComplete = checkKYCStatus(user);

        setAuthState(prev => ({
          ...prev,
          user,
          isKYCComplete,
        }));

        // Update stored user data
        await AsyncStorage.setItem('userData', JSON.stringify(user));
      } else {
        // Token expired or invalid, logout user
        await logout();
      }
    } catch (error) {
      console.error('Error refreshing token:', error);
      // Network error, logout user
      await logout();
    }
  };

  // Context value
  const contextValue: AuthContextType = {
    ...authState,
    login,
    register,
    logout,
    updateUser,
    refreshToken,
    checkAuthStatus,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
