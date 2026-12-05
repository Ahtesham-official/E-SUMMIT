import React, { createContext, useContext, useCallback, useEffect, useRef } from 'react';
import { useUser, useClerk, useAuth as useClerkAuth } from '@clerk/react';
import { apiService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const { user: clerkUser, isLoaded: clerkLoaded, isSignedIn } = useUser();
  const { openSignIn, signOut } = useClerk();
  const { getToken } = useClerkAuth();
  const syncedUserIdRef = useRef(null);

  useEffect(() => {
    if (!clerkLoaded || !isSignedIn || !clerkUser?.id) {
      if (!isSignedIn) syncedUserIdRef.current = null;
      return;
    }
    if (syncedUserIdRef.current === clerkUser.id) return;
    syncedUserIdRef.current = clerkUser.id;

    getToken()
      .then((token) => (token ? apiService.syncUser(token) : null))
      .catch((err) => console.warn('[Auth] User sync skipped:', err.message));
  }, [clerkLoaded, isSignedIn, clerkUser?.id, getToken]);

  // Derive email & name directly from Clerk — no localStorage fallback needed
  const currentUserEmail = clerkUser?.primaryEmailAddress?.emailAddress || '';
  const currentUserName =
    clerkUser?.fullName ||
    clerkUser?.firstName ||
    currentUserEmail.split('@')[0] ||
    '';

  /**
   * isTCETStudent is derived on the frontend ONLY from the Clerk user object.
   * The real security check still happens server-side.
   * We only apply the TCET domain check when the user signed in via Google OAuth
   * (externalAccounts contains a google entry).
   */
  const signedInWithGoogle = clerkUser?.externalAccounts?.some(
    (a) => a.provider === 'google' || a.provider === 'oauth_google'
  ) ?? false;

  const isTCETStudent = signedInWithGoogle
    ? currentUserEmail.toLowerCase().trim().endsWith('@tcetmumbai.in')
    : false; // Manual sign-in → no TCET restriction check on frontend

  const loginWithClerk = () => {
    if (openSignIn) openSignIn();
  };

  const logout = () => {
    if (signOut) signOut();
  };

  /**
   * Returns a fresh Clerk session JWT to attach to backend requests.
   * Uses skipCache when needed to prevent expired tokens.
   */
  const getClerkToken = useCallback(async (options = {}) => {
    try {
      return await getToken(options);
    } catch {
      return null;
    }
  }, [getToken]);

  return (
    <AuthContext.Provider value={{
      clerkUser,
      isLoaded: clerkLoaded,
      isSignedIn: isSignedIn ?? false,
      currentUserEmail,
      currentUserName,
      isTCETStudent,
      signedInWithGoogle,
      loginWithClerk,
      logout,
      getClerkToken,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
