import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import {
  getSavedAccounts,
  upsertSavedAccount,
  removeSavedAccount,
  findSavedAccount,
  setActiveAccountId,
  getActiveAccountId,
} from '../utils/accountStorage';

const AuthContext = createContext(null);

const normalizeUser = (user) => ({
  ...user,
  id: user.id || user._id,
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [savedAccounts, setSavedAccounts] = useState(() => getSavedAccounts());
  const [loading, setLoading] = useState(true);

  const refreshAccounts = useCallback(() => {
    setSavedAccounts(getSavedAccounts());
  }, []);

  const applySession = useCallback((token, userData) => {
    localStorage.setItem('token', token);
    const u = normalizeUser(userData);
    setUser(u);
    const saved = upsertSavedAccount({
      name: u.name,
      email: u.email,
      token,
      role: u.role,
    });
    refreshAccounts();
    return { user: u, account: saved };
  }, [refreshAccounts]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get('/auth/profile')
      .then((r) => {
        const u = normalizeUser(r.data.user);
        setUser(u);
        upsertSavedAccount({ name: u.name, email: u.email, token, role: u.role });
        refreshAccounts();
      })
      .catch(() => {
        const activeId = getActiveAccountId();
        const fallback = activeId ? findSavedAccount(activeId) : null;
        if (fallback?.token) {
          localStorage.setItem('token', fallback.token);
          setUser(
            normalizeUser({
              id: fallback.id,
              name: fallback.name,
              email: fallback.email,
              role: fallback.role,
            })
          );
        } else {
          localStorage.removeItem('token');
          setUser(null);
        }
      })
      .finally(() => setLoading(false));
  }, [refreshAccounts]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    return applySession(data.token, data.user);
  };

  const register = async (form) => {
    const { data } = await api.post('/auth/register', form);
    return applySession(data.token, data.user);
  };

  const switchAccount = async (accountId) => {
    const account = findSavedAccount(accountId);
    if (!account) throw new Error('Account not found');

    localStorage.setItem('token', account.token);
    setActiveAccountId(account.id);

    try {
      const { data } = await api.get('/auth/profile');
      const u = normalizeUser(data.user);
      setUser(u);
      upsertSavedAccount({ ...account, name: u.name, role: u.role, token: account.token });
    } catch {
      setUser(
        normalizeUser({
          id: account.id,
          name: account.name,
          email: account.email,
          role: account.role,
        })
      );
    }
    refreshAccounts();
    return account;
  };

  const addAccount = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    applySession(data.token, data.user);
    return data;
  };

  const removeAccount = async (accountId) => {
    const remaining = removeSavedAccount(accountId);
    refreshAccounts();

    const activeId = getActiveAccountId();
    const stillActive = remaining.find((a) => a.id === activeId);

    if (!stillActive) {
      if (remaining.length > 0) {
        await switchAccount(remaining[0].id);
        return findSavedAccount(remaining[0].id);
      }
      logout();
      return null;
    }
    return stillActive;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setActiveAccountId(null);
    setUser(null);
  };

  const activeAccountId = getActiveAccountId();

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        setUser,
        isAuthenticated: !!user,
        savedAccounts,
        activeAccountId,
        switchAccount,
        addAccount,
        removeAccount,
        refreshAccounts,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
