import User from '../models/User.js';

let cachedGuestId = null;

export const getGuestUserId = async () => {
  if (cachedGuestId) return cachedGuestId;
  let guest = await User.findOne({ email: 'guest@eventease.com' });
  if (!guest) {
    guest = await User.create({
      name: 'Guest User',
      email: 'guest@eventease.com',
      password: 'guest123456',
      role: 'user',
    });
  }
  cachedGuestId = guest._id;
  return cachedGuestId;
};
