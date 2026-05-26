export const isValidGmail = (email) => {
  const e = (email || '').trim().toLowerCase();
  return /^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(e);
};
