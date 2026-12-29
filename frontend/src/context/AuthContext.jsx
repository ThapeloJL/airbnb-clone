import { useState } from 'react';
import { AuthContext } from './AuthContextState';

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
  const [session, setSession] = useState(readStoredSession);
  const { user, token } = session;

  const login = (userData, userToken) => {
    setSession({ user: userData, token: userToken });
    localStorage.setItem('airbnb_user', JSON.stringify(userData));
    localStorage.setItem('airbnb_token', userToken);
  };

  const logout = () => {
    setSession({ user: null, token: null });
    localStorage.removeItem('airbnb_user');
    localStorage.removeItem('airbnb_token');
  };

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
