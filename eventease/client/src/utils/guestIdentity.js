const GUEST_KEY = 'eventease_guest';
const GUEST_NAME_KEY = 'eventease_guest_name';

export const getGuestSession = () => {
  let g = localStorage.getItem(GUEST_KEY);
  if (!g) {
    g = `guest-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(GUEST_KEY, g);
  }
  let name = localStorage.getItem(GUEST_NAME_KEY);
  if (!name) {
    name = `Guest ${g.slice(-4).toUpperCase()}`;
    localStorage.setItem(GUEST_NAME_KEY, name);
  }
  return { guestId: g, guestName: name };
};

export const setGuestName = (name) => {
  localStorage.setItem(GUEST_NAME_KEY, name.trim() || 'Guest');
};
