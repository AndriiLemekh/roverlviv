import { useEffect, useState } from 'react';
import { setAccessToken } from '../api/client.js';
import { getMe } from '../api/me.js';
import { toAppError } from '../lib/authErrors.js';
import { supabase } from '../lib/supabase.js';
import { AuthContext } from './AuthContext.js';

async function signIn({ email, password }) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw toAppError(error);
}

async function signUp({ fullName, email, password }) {
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (error) throw toAppError(error);
}

async function signOut() {
  await supabase.auth.signOut({ scope: 'local' });
}

export default function AuthProvider({ children }) {
  // undefined: the saved session is still being read, null: guest
  const [session, setSession] = useState(undefined);
  const [profileState, setProfileState] = useState({ userId: null, profile: null, error: null });

  const user = session?.user ?? null;
  const userId = user?.id;

  // Runs on page load, sign in, sign out and every token refresh.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, newSession) => {
      setAccessToken(newSession?.access_token ?? null);
      setSession(newSession);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    let isCancelled = false;

    function finish(result) {
      if (!isCancelled) setProfileState({ userId, profile: null, error: null, ...result });
    }

    getMe()
      .then((profile) => finish({ profile }))
      .catch((error) => finish({ error }));

    return () => {
      isCancelled = true;
    };
  }, [userId]);

  // The loaded profile may still belong to the previous user.
  const isProfileLoaded = Boolean(userId) && profileState.userId === userId;

  const value = {
    user,
    profile: isProfileLoaded ? profileState.profile : null,
    profileError: isProfileLoaded ? profileState.error : null,
    isLoading: session === undefined || (user !== null && !isProfileLoaded),
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}
