import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  auth, 
  db, 
  googleProvider, 
  OperationType, 
  handleFirestoreError 
} from '../lib/firebase';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  error: string | null;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, name: string, phone: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (profileUpdates: Partial<UserProfile>) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            setUserProfile(userDoc.data() as UserProfile);
          } else {
            // New user signed in via social login (Google) - create default client profile
            const profile: UserProfile = {
              uid: user.uid,
              name: user.displayName || '고객',
              phone: user.phoneNumber || '010-0000-0000',
              email: user.email || '',
              role: 'client', // Default to client
              createdAt: new Date().toISOString()
            };

            // Set role as admin if user's email matches the current user email in system metadata (e.g., system admin test)
            // The instructions say "Bootstrapped Admin: Include User email from runtime as an admin if the application has an admin feature."
            // The user's email is kimseonku98@gmail.com (from the prompt metadata).
            if (user.email === 'kimseonku98@gmail.com') {
              profile.role = 'admin';
            }

            try {
              await setDoc(doc(db, 'users', user.uid), {
                ...profile,
                createdAt: serverTimestamp() // Set rules_version timestamp requirement
              });
              setUserProfile(profile);
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
            }
          }
        } catch (err: any) {
          console.error("Error fetching user profile:", err);
          setError("프로필 데이터를 불러오는 중 오류가 발생했습니다.");
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const loginWithGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error(err);
      setError("구글 로그인에 실패했습니다. " + err.message);
      setLoading(false);
      throw err;
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      console.error("Sign-in error:", err);
      if (err.code === 'auth/operation-not-allowed') {
        setError("이메일/로그인이 Firebase에서 활성화되지 않았습니다. 관리자 제어판에서 설정해주시거나 구글 소셜 로인을 이용해주세요.");
      } else {
        setError("이메일 또는 비밀번호가 올바르지 않습니다.");
      }
      setLoading(false);
      throw err;
    }
  };

  const registerWithEmail = async (email: string, password: string, name: string, phone: string) => {
    setLoading(true);
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Update display name
      await updateProfile(user, { displayName: name });

      // Create profile in Firestore
      const profile: UserProfile = {
        uid: user.uid,
        name,
        phone,
        email,
        role: email === 'kimseonku98@gmail.com' ? 'admin' : 'client',
        createdAt: new Date().toISOString()
      };

      try {
        await setDoc(doc(db, 'users', user.uid), {
          ...profile,
          createdAt: serverTimestamp()
        });
        setUserProfile(profile);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
      }
    } catch (err: any) {
      console.error("Registration error:", err);
      if (err.code === 'auth/operation-not-allowed') {
        setError("이메일/가입 기능이 Firebase에서 활성화되지 않았습니다. 구글 소셜 로그인을 사용해주시기 바랍니다.");
      } else if (err.code === 'auth/email-already-in-use') {
        setError("이미 가입된 이메일 주소입니다.");
      } else {
        setError(err.message || "회원가입 중 오류가 발생했습니다.");
      }
      setLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setUserProfile(null);
      setCurrentUser(null);
    } catch (err: any) {
      console.error(err);
      setError("로그아웃에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const updateUserProfile = async (profileUpdates: Partial<UserProfile>) => {
    if (!currentUser) return;
    try {
      const updatedProfile = {
        ...userProfile,
        ...profileUpdates,
        uid: currentUser.uid,
        email: currentUser.email || userProfile?.email || ''
      } as UserProfile;

      await setDoc(doc(db, 'users', currentUser.uid), {
        ...updatedProfile,
        // Preserve createdAt
        createdAt: userProfile?.createdAt ? Timestamp.fromDate(new Date(userProfile.createdAt)) : serverTimestamp()
      }, { merge: true });

      setUserProfile(updatedProfile);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`);
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider value={{
      currentUser,
      userProfile,
      loading,
      error,
      loginWithGoogle,
      loginWithEmail,
      registerWithEmail,
      logout,
      updateUserProfile,
      clearError
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
