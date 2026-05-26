export const getUserId = (user) => {
  if (!user) return null;
  const id = user.id || user._id;
  return id ? String(id) : null;
};
