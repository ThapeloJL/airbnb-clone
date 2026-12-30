import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './AuthContextState';
import api from '../services/api';

function readStoredSession() {
  const savedUser = localStorage.getItem('airbnb_user');
  const savedToken = localStorage.getItem('airbnb_token');

  if (!savedUser || !savedToken) {
    return { user: null, token: null };
  }

  try {
    return {
      user: JSON.parse(savedUser),
      token: savedToken
    };
  } catch {
    localStorage.removeItem('airbnb_user');
    localStorage.removeItem('airbnb_token');
    return { user: null, token: null };
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStoredSession());
  const { user, token } = session;

  const clearLocalSession = useCallback(() => {
    localStorage.removeItem('airbnb_user');
    localStorage.removeItem('airbnb_token');
    setSession({ user: null, token: null });
  }, []);

  const login = useCallback((userData, userToken) => {
    setSession({ user: userData, token: userToken });
    localStorage.setItem('airbnb_user', JSON.stringify(userData));
    localStorage.setItem('airbnb_token', userToken);
  }, []);

  const logout = useCallback(() => {
    clearLocalSession();
    // Best-effort server-side revocation of the refresh token / token version.
    api.post('/users/logout').catch(() => {});
  }, [clearLocalSession]);

  useEffect(() => {
    const onSession = (event) => {
      login(event.detail.user, event.detail.token);
    };
    const onExpired = () => clearLocalSession();

    window.addEventListener('airbnb:session', onSession);
    window.addEventListener('airbnb:session-expired', onExpired);
    return () => {
      window.removeEventListener('airbnb:session', onSession);
      window.removeEventListener('airbnb:session-expired', onExpired);
    };
  }, [login, clearLocalSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
      ready: true,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
