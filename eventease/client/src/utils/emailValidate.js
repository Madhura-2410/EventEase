/** Login email must be a Gmail address */
export const isValidGmail = (value) => {
  const email = (value || '').trim().toLowerCase();
  return /^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(email);
};
