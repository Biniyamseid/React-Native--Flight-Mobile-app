// AuthService is now handled directly in AuthContext
// This file is kept for compatibility but authentication logic has moved to contexts/AuthContext.tsx

export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
  lastLoginAt: Date;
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

class AuthService {
  // Note: Authentication is now handled directly in AuthContext
  // This service is kept for compatibility but all auth logic has moved to contexts/AuthContext.tsx
  
  constructor() {
    console.log('AuthService initialized - authentication logic is in AuthContext');
  }
}

export default new AuthService(); 