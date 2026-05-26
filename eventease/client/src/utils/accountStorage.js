const ACCOUNTS_KEY = 'eventease_saved_accounts';
const ACTIVE_ACCOUNT_KEY = 'eventease_active_account_id';

export const getSavedAccounts = () => {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

const persistAccounts = (accounts) => {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
};

export const getActiveAccountId = () => localStorage.getItem(ACTIVE_ACCOUNT_KEY);

export const setActiveAccountId = (id) => {
  if (id) localStorage.setItem(ACTIVE_ACCOUNT_KEY, id);
  else localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
};

export const upsertSavedAccount = ({ name, email, token, role, id }) => {
  const accounts = getSavedAccounts();
  const normalizedEmail = email?.toLowerCase()?.trim();
  const existingIdx = accounts.findIndex((a) => a.email === normalizedEmail);

  const entry = {
    id: id || (existingIdx >= 0 ? accounts[existingIdx].id : `acc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`),
    name: name || normalizedEmail?.split('@')[0] || 'User',
    email: normalizedEmail,
    token,
    role: role || 'user',
    lastUsed: Date.now(),
  };

  if (existingIdx >= 0) {
    accounts[existingIdx] = { ...accounts[existingIdx], ...entry };
  } else {
    accounts.push(entry);
  }

  persistAccounts(accounts);
  setActiveAccountId(entry.id);
  return entry;
};

export const removeSavedAccount = (accountId) => {
  const accounts = getSavedAccounts().filter((a) => a.id !== accountId);
  persistAccounts(accounts);
  if (getActiveAccountId() === accountId) {
    setActiveAccountId(accounts[0]?.id || null);
  }
  return accounts;
};

export const findSavedAccount = (accountId) =>
  getSavedAccounts().find((a) => a.id === accountId) || null;
