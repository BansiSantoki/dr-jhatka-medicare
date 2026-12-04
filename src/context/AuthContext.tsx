import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserModel } from '../types/models';
import { LocalStorage, defaultUser } from '../services/storage';

interface AuthContextType {
  user: UserModel;
  isLoggedIn: boolean;
  hasOnboarded: boolean;
  isLoading: boolean;
  login: (identifier: string, isPhone: boolean) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (profile: Partial<UserModel>) => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserModel>(defaultUser);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [hasOnboarded, setHasOnboarded] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadInitialState();
  }, []);

  const loadInitialState = async () => {
    try {
      const [storedUser, storedLoggedIn, storedOnboarded] = await Promise.all([
        LocalStorage.getUser(),
        LocalStorage.getIsLoggedIn(),
        LocalStorage.getHasOnboarded(),
      ]);
      setUser(storedUser);
      setIsLoggedIn(storedLoggedIn);
      setHasOnboarded(storedOnboarded);
    } catch (e) {
      console.error('Failed to load auth state', e);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (identifier: string, isPhone: boolean) => {
    const updatedUser: UserModel = {
      ...user,
      phone: isPhone ? (identifier.startsWith('+91') ? identifier : `+91 ${identifier}`) : user.phone,
      email: !isPhone ? identifier : user.email,
    };
    setUser(updatedUser);
    setIsLoggedIn(true);
    await Promise.all([
      LocalStorage.saveUser(updatedUser),
      LocalStorage.setIsLoggedIn(true),
    ]);
  };

  const logout = async () => {
    setIsLoggedIn(false);
    await LocalStorage.setIsLoggedIn(false);
  };

  const updateUserProfile = async (profile: Partial<UserModel>) => {
    const updated = { ...user, ...profile };
    setUser(updated);
    await LocalStorage.saveUser(updated);
  };

  const completeOnboarding = async () => {
    setHasOnboarded(true);
    await LocalStorage.setHasOnboarded(true);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn,
        hasOnboarded,
        isLoading,
        login,
        logout,
        updateUserProfile,
        completeOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
