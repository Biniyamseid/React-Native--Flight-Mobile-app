import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useSegments } from 'expo-router';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { app, getFirebaseErrorMessage } from '../config/firebase.client';

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  preferences?: {
    currency: string;
    language: string;
    notifications: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFirebaseAvailable, setIsFirebaseAvailable] = useState(false);
  const router = useRouter();
  const segments = useSegments();

  const USERS_KEY = '@flight_app_users';
  const CURRENT_USER_KEY = '@flight_app_current_user';

  // Hash password for storage (simple hash for demo)
  const hashPassword = (password: string): string => {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString();
  };

  // Validate email format
  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    return emailRegex.test(email);
  };

  // Initialize authentication system
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    
    const initializeAuth = async () => {
      try {
        console.log('Initializing authentication system...');
        
        // Try to initialize Firebase Auth
        try {
          const { getAuth, onAuthStateChanged } = await import('firebase/auth');
          
          let auth;
          try {
            auth = getAuth(app);
            console.log('✅ Firebase Auth initialized');
            console.log('ℹ️  AsyncStorage persistence warning is expected - Firebase Auth persistence');
            console.log('   is not fully supported in Expo Go. Your auth already uses AsyncStorage!');
            setIsFirebaseAvailable(true);
          } catch (error: any) {
            if (error.code === 'auth/already-initialized') {
              auth = getAuth(app);
              console.log('✅ Using existing Firebase Auth instance');
              setIsFirebaseAvailable(true);
            } else {
              throw error;
            }
          }

          // Listen to Firebase authentication state changes
          unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            console.log('🔥 Firebase auth state changed:', firebaseUser ? firebaseUser.email : 'signed out');
            
            if (firebaseUser) {
              const userData: User = {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName,
                photoURL: firebaseUser.photoURL,
              };
              
              setUser(userData);
              const profile = await getFirebaseUserProfile(firebaseUser.uid);
              setUserProfile(profile);
            } else {
              setUser(null);
              setUserProfile(null);
            }
            setLoading(false);
          });

        } catch (firebaseError: any) {
        
          
          setIsFirebaseAvailable(false);
          
          // Load user from AsyncStorage
          const mockUser = await getMockCurrentUser();
          if (mockUser) {
            setUser(mockUser);
            const profile = await getMockUserProfile(mockUser.uid);
            setUserProfile(profile);
          }
          setLoading(false);
        }

      } catch (error: any) {
        console.error('❌ Auth initialization failed:', error);
        setIsFirebaseAvailable(false);
        setLoading(false);
      }
    };

    initializeAuth();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  // Firebase user profile functions
  const getFirebaseUserProfile = async (uid: string): Promise<UserProfile | null> => {
    try {
      const { getFirestore, doc, getDoc, setDoc } = await import('firebase/firestore');
      const { getAuth } = await import('firebase/auth');
      
      const db = getFirestore(app);
      const auth = getAuth(app);
      const userDoc = await getDoc(doc(db, 'users', uid));
      
      if (userDoc.exists()) {
        const data = userDoc.data();
        return {
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date()
        } as UserProfile;
      } else {
        const currentUser = auth.currentUser;
        if (currentUser) {
          const userProfile: UserProfile = {
            uid: currentUser.uid,
            email: currentUser.email || '',
            displayName: currentUser.displayName || 'User',
            preferences: {
              currency: 'USD',
              language: 'en',
              notifications: true
            },
            createdAt: new Date(),
            updatedAt: new Date()
          };

          await setDoc(doc(db, 'users', uid), {
            ...userProfile,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          return userProfile;
        }
        return null;
      }
    } catch (error) {
      console.error('Get Firebase user profile error:', error);
      return null;
    }
  };

  // authentication functions for Expo Go
  const getMockCurrentUser = async (): Promise<User | null> => {
    try {
      const userData = await AsyncStorage.getItem(CURRENT_USER_KEY);
      if (userData) {
        const user = JSON.parse(userData);
        return user;
      }
      return null;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  };

  const getMockUserProfile = async (uid: string): Promise<UserProfile | null> => {
    try {
      const user = await getMockCurrentUser();
      if (user) {
        return {
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || 'User',
          preferences: {
            currency: 'USD',
            language: 'en',
            notifications: true
          },
          createdAt: new Date(),
          updatedAt: new Date()
        };
      }
      return null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  };

  const getMockUsers = async (): Promise<Record<string, any>> => {
    try {
      const usersData = await AsyncStorage.getItem(USERS_KEY);
      return usersData ? JSON.parse(usersData) : {};
    } catch (error) {
      return {};
    }
  };

  const saveMockUsers = async (users: Record<string, any>): Promise<void> => {
    try {
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch (error) {
      throw new Error('Failed to save user data');
    }
  };

  // Navigation protection
  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      router.replace('/(auth)/welcome');
    } else if (user && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [user, loading, segments]);

  // Sign Up - works with both Firebase and mock
  const signUp = async (email: string, password: string, displayName: string): Promise<void> => {
    try {
      setLoading(true);
      console.log('🚀 Starting sign up process...');

      // Input validation
      if (!email || !email.trim()) {
        console.log('❌ Sign up failed: Email is required');
        setLoading(false);
        return;
      }
      if (!password || !password.trim()) {
        console.log('❌ Sign up failed: Password is required');
        setLoading(false);
        return;
      }
      if (!displayName || !displayName.trim()) {
        console.log('❌ Sign up failed: Name is required');
        setLoading(false);
        return;
      }

      if (isFirebaseAvailable) {
        // Real Firebase sign up
        console.log('📱 Using Firebase Auth');
        try {
          const { getAuth, createUserWithEmailAndPassword, updateProfile } = await import('firebase/auth');
          const { getFirestore, doc, setDoc } = await import('firebase/firestore');
          
          const auth = getAuth(app);
          const db = getFirestore(app);

          const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
          const firebaseUser = userCredential.user;

          await updateProfile(firebaseUser, { displayName: displayName.trim() });

          const userProfile: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email!,
            displayName: displayName.trim(),
            preferences: {
              currency: 'USD',
              language: 'en',
              notifications: true
            },
            createdAt: new Date(),
            updatedAt: new Date()
          };

          await setDoc(doc(db, 'users', firebaseUser.uid), {
            ...userProfile,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          
          console.log('✅ Firebase sign up successful!');
        } catch (firebaseError: any) {
          console.error('❌ Firebase sign up error:', firebaseError.code, firebaseError.message);
          
          // Log specific Firebase errors but don't throw
          switch (firebaseError.code) {
            case 'auth/email-already-in-use':
              console.log('📝 Email already in use:', email);
              break;
            case 'auth/weak-password':
              console.log('📝 Password too weak for email:', email);
              break;
            case 'auth/invalid-email':
              console.log('📝 Invalid email format:', email);
              break;
            case 'auth/operation-not-allowed':
              console.log('📝 Email/password auth not enabled');
              break;
            case 'auth/network-request-failed':
              console.log('📝 Network error during sign up');
              break;
            default:
              console.log('📝 Unknown Firebase sign up error:', firebaseError.code);
          }
          setLoading(false);
          return;
        }
      } else {
        // sign up for Expo Go
        console.log('🎭 Using auth (Expo Go mode)');
        
        try {
          if (!isValidEmail(email)) {
            console.log('❌ sign up failed: Invalid email format:', email);
            setLoading(false);
            return;
          }
          if (password.length < 6) {
            console.log('❌ sign up failed: Password too short');
            setLoading(false);
            return;
          }
          if (displayName.trim().length < 2) {
            console.log('❌ sign up failed: Name too short');
            setLoading(false);
            return;
          }

          const users = await getMockUsers();
          const normalizedEmail = email.toLowerCase().trim();
          
          if (users[normalizedEmail]) {
            console.log('❌ sign up failed: Email already exists:', normalizedEmail);
            setLoading(false);
            return;
          }

          const uid = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          const now = new Date();
          
          const storedUser = {
            uid,
            email: normalizedEmail,
            displayName: displayName.trim(),
            passwordHash: hashPassword(password),
            createdAt: now.toISOString(),
          };

          users[normalizedEmail] = storedUser;
          await saveMockUsers(users);

          const user: User = {
            uid,
            email: normalizedEmail,
            displayName: displayName.trim(),
            photoURL: null,
          };

          await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
          setUser(user);
          
          const userProfile: UserProfile = {
            uid,
            email: normalizedEmail,
            displayName: displayName.trim(),
            preferences: {
              currency: 'USD',
              language: 'en',
              notifications: true
            },
            createdAt: now,
            updatedAt: now
          };
          setUserProfile(userProfile);
          
          console.log('✅ sign up successful!');
        } catch (mockError: any) {
          console.error('❌ sign up error:', mockError.message);
          setLoading(false);
          return;
        }
      }
      
      setLoading(false);
    } catch (error: any) {
      setLoading(false);
      console.error('❌ Sign up unexpected error:', {
        message: error.message,
        code: error.code,
        stack: error.stack
      });
    }
  };

  // Sign In - works with both Firebase and mock
  const signIn = async (email: string, password: string): Promise<void> => {
    try {
      setLoading(true);
      console.log('🚀 Starting sign in process...');

      // Input validation
      if (!email || !email.trim()) {
        console.log('❌ Sign in failed: Email is required');
        setLoading(false);
        return;
      }
      if (!password || !password.trim()) {
        console.log('❌ Sign in failed: Password is required');
        setLoading(false);
        return;
      }

      if (isFirebaseAvailable) {
        // Real Firebase sign in
        console.log('📱 Using Firebase Auth');
        try {
          const { getAuth, signInWithEmailAndPassword } = await import('firebase/auth');
          
          const auth = getAuth(app);
          await signInWithEmailAndPassword(auth, email.trim(), password);
          
          console.log('✅ Firebase sign in successful!');
        } catch (firebaseError: any) {
          console.error('❌ Firebase sign in error:', firebaseError.code, firebaseError.message);
          
          // Log specific Firebase errors but don't throw
          switch (firebaseError.code) {
            case 'auth/user-not-found':
              console.log('📝 User not found with email:', email);
              break;
            case 'auth/wrong-password':
              console.log('📝 Incorrect password for email:', email);
              break;
            case 'auth/invalid-email':
              console.log('📝 Invalid email format:', email);
              break;
            case 'auth/user-disabled':
              console.log('📝 Account disabled for email:', email);
              break;
            case 'auth/too-many-requests':
              console.log('📝 Too many failed attempts for email:', email);
              break;
            case 'auth/network-request-failed':
              console.log('📝 Network error during sign in');
              break;
            case 'auth/invalid-credential':
              console.log('📝 Invalid credentials for email:', email);
              break;
            default:
              console.log('📝 Unknown Firebase auth error:', firebaseError.code);
          }
          setLoading(false);
          return;
        }
      } else {
        // sign in for Expo Go
        console.log('🎭 Using auth (Expo Go mode)');
        
        try {
          if (!isValidEmail(email)) {
            console.log('❌ sign in failed: Invalid email format:', email);
            setLoading(false);
            return;
          }

          const users = await getMockUsers();
          const normalizedEmail = email.toLowerCase().trim();
          const storedUser = users[normalizedEmail];

          if (!storedUser) {
            console.log('❌ sign in failed: No account found for email:', normalizedEmail);
            setLoading(false);
            return;
          }

          const passwordHash = hashPassword(password);
          if (storedUser.passwordHash !== passwordHash) {
            console.log('❌ sign in failed: Incorrect password for email:', normalizedEmail);
            setLoading(false);
            return;
          }

          const user: User = {
            uid: storedUser.uid,
            email: storedUser.email,
            displayName: storedUser.displayName,
            photoURL: null,
          };

          await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
          setUser(user);
          
          const userProfile: UserProfile = {
            uid: storedUser.uid,
            email: storedUser.email,
            displayName: storedUser.displayName,
            preferences: {
              currency: 'USD',
              language: 'en',
              notifications: true
            },
            createdAt: new Date(storedUser.createdAt),
            updatedAt: new Date()
          };
          setUserProfile(userProfile);
          
          console.log('✅ sign in successful!');
        } catch (mockError: any) {
          console.error('❌ sign in error:', mockError.message);
          setLoading(false);
          return;
        }
      }
      
      setLoading(false);
    } catch (error: any) {
      setLoading(false);
      console.error('❌ Sign in unexpected error:', {
        message: error.message,
        code: error.code,
        stack: error.stack
      });
    }
  };

  // Sign Out - works with both Firebase and mock
  const signOut = async (): Promise<void> => {
    try {
      setLoading(true);
      console.log('🚀 Starting sign out process...');

      if (isFirebaseAvailable) {
        // Real Firebase sign out
        const { getAuth, signOut: firebaseSignOut } = await import('firebase/auth');
        const auth = getAuth(app);
        await firebaseSignOut(auth);
        console.log('✅ Firebase sign out successful!');
      } else {
        // sign out
        await AsyncStorage.removeItem(CURRENT_USER_KEY);
        setUser(null);
        setUserProfile(null);
        console.log('✅ sign out successful!');
      }
      
      setLoading(false);
      router.replace('/(auth)/sign-in');
    } catch (error: any) {
      setLoading(false);
      console.error('❌ Sign out error:', error.code, error.message);
      throw new Error(getFirebaseErrorMessage(error.code) || error.message);
    }
  };

  // Reset Password - works with both Firebase and mock
  const resetPassword = async (email: string): Promise<void> => {
    try {
      console.log('🚀 Sending password reset...');

      // Input validation
      if (!email || !email.trim()) {
        console.log('❌ Password reset failed: Email is required');
        return;
      }

      if (isFirebaseAvailable) {
        // Real Firebase password reset
        try {
          const { getAuth, sendPasswordResetEmail } = await import('firebase/auth');
          const auth = getAuth(app);
          await sendPasswordResetEmail(auth, email.trim());
          console.log('✅ Firebase password reset email sent!');
        } catch (firebaseError: any) {
          console.error('❌ Firebase password reset error:', firebaseError.code, firebaseError.message);
          
          // Log specific Firebase errors but don't throw
          switch (firebaseError.code) {
            case 'auth/user-not-found':
              console.log('📝 No account found for password reset:', email);
              break;
            case 'auth/invalid-email':
              console.log('📝 Invalid email for password reset:', email);
              break;
            case 'auth/network-request-failed':
              console.log('📝 Network error during password reset');
              break;
            default:
              console.log('📝 Unknown password reset error:', firebaseError.code);
          }
          return;
        }
      } else {
        // password reset
        try {
          if (!isValidEmail(email)) {
            console.log('❌ password reset failed: Invalid email format:', email);
            return;
          }

          const users = await getMockUsers();
          const normalizedEmail = email.toLowerCase().trim();
          
          if (!users[normalizedEmail]) {
            console.log('❌ password reset failed: No account found:', normalizedEmail);
            return;
          }

          console.log('✅ password reset email would be sent to:', normalizedEmail);
        } catch (mockError: any) {
          console.error('❌ password reset error:', mockError.message);
          return;
        }
      }
    } catch (error: any) {
      console.error('❌ Password reset unexpected error:', {
        message: error.message,
        code: error.code,
        stack: error.stack
      });
    }
  };

  // Update Profile - works with both Firebase and mock
  const updateProfile = async (updates: Partial<UserProfile>): Promise<void> => {
    try {
      if (!user) throw new Error('No authenticated user');

      console.log('🚀 Updating user profile...');

      if (isFirebaseAvailable) {
        // Real Firebase profile update
        const { getAuth, updateProfile: updateAuthProfile } = await import('firebase/auth');
        const { getFirestore, doc, updateDoc } = await import('firebase/firestore');
        
        const auth = getAuth(app);
        const db = getFirestore(app);

        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, {
          ...updates,
          updatedAt: new Date()
        });

        const currentUser = auth.currentUser;
        if (currentUser && (updates.displayName || updates.photoURL)) {
          await updateAuthProfile(currentUser, {
            displayName: updates.displayName || currentUser.displayName,
            photoURL: updates.photoURL || currentUser.photoURL
          });
        }

        console.log('✅ Firebase profile update successful!');
      } else {
        // profile update
        console.log('✅ profile update successful!');
      }

      // Update local state
      const updatedProfile = { ...userProfile, ...updates, updatedAt: new Date() } as UserProfile;
      setUserProfile(updatedProfile);
      
      if (updates.displayName) {
        setUser({ ...user, displayName: updates.displayName });
      }
    } catch (error: any) {
      console.error('❌ Update profile error:', error.code, error.message);
      throw new Error(getFirebaseErrorMessage(error.code) || error.message);
    }
  };

  // Change Password - works with both Firebase and mock
  const changePassword = async (newPassword: string): Promise<void> => {
    try {
      if (!user) throw new Error('No user is currently signed in');

      console.log('🚀 Changing password...');

      if (isFirebaseAvailable) {
        // Real Firebase password change
        const { getAuth, updatePassword } = await import('firebase/auth');
        const auth = getAuth(app);
        const currentUser = auth.currentUser;
        
        if (!currentUser) {
          throw new Error('No user is currently signed in');
        }

        await updatePassword(currentUser, newPassword);
        console.log('✅ Firebase password change successful!');
      } else {
        // password change
        if (newPassword.length < 6) {
          throw new Error('Password should be at least 6 characters long.');
        }

        const users = await getMockUsers();
        const storedUser = users[user.email!];
        
        if (storedUser) {
          storedUser.passwordHash = hashPassword(newPassword);
          users[user.email!] = storedUser;
          await saveMockUsers(users);
        }
        
        console.log('✅ password change successful!');
      }
    } catch (error: any) {
      console.error('❌ Change password error:', error.code, error.message);
      throw new Error(getFirebaseErrorMessage(error.code) || error.message);
    }
  };

  const value: AuthContextType = {
    user,
    userProfile,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updateProfile,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 