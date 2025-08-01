import { FirebaseApp, initializeApp } from 'firebase/app';

// Firebase Configuration for Flight Booking App
// Using your new Firebase project: react-native-flight-app
export const firebaseConfig = {
  apiKey: "AIzaSyCcpi-_CJOsoydHPbRYaMwQmomDIjobMOk",
  authDomain: "react-native-flight-app.firebaseapp.com",
  projectId: "react-native-flight-app",
  storageBucket: "react-native-flight-app.firebasestorage.app",
  messagingSenderId: "63221673460",
  appId: "1:63221673460:android:d9fbe7191b69f08a8c5da1"
};

// Initialize Firebase
let app: FirebaseApp;
try {
  app = initializeApp(firebaseConfig);
  console.log('Firebase initialized successfully with new project:', firebaseConfig.projectId);
} catch (error) {
  console.error('Firebase initialization error:', error);
  throw error;
}

export { app };

// Helper function to get error messages
export const getFirebaseErrorMessage = (errorCode: string): string => {
  switch (errorCode) {
    case 'auth/user-not-found':
      return 'No account found with this email address. Please sign up first.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection.';
    case 'auth/too-many-requests':
      return 'Too many failed login attempts. Please try again later.';
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please check your credentials.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/operation-not-allowed':
      return 'Email/password accounts are not enabled.';
    case 'auth/requires-recent-login':
      return 'Please sign in again to complete this action.';
    default:
      return 'An error occurred. Please try again.';
  }
};

export default app; 