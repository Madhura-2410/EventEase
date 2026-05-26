const ASSISTANT_NAME = 'EventEase Assistant';

export const ASSISTANT_SENDER = 'eventease-assistant';

export function generateChatReply(userMessage, context = {}) {
  const msg = (userMessage || '').toLowerCase().trim();
  const { eventTitle, venue, category, price } = context;

  if (!msg) return "Hi! I'm here to help with tickets, seats, payments, and event info. What would you like to know?";

  if (/hello|hi|hey|sup/.test(msg)) {
    return `Hello! 👋 Welcome${eventTitle ? ` to **${eventTitle}**` : ''}. Ask me about tickets, seating, parking, or payment options.`;
  }

  if (/price|cost|ticket|how much|fee/.test(msg)) {
    if (price) return `Tickets for this event start around **${price}** (dynamic pricing may apply). Select your seats and click Pay Now to complete booking.`;
    return 'Pricing depends on seat zone (VIP, Premium, Standard). You’ll see the exact total in the booking panel before payment.';
  }

  if (/seat|row|zone|vip|premium/.test(msg)) {
    return 'Tap available seats on the map — selected seats highlight in indigo. Click again to deselect. VIP and Premium zones cost more but offer better views.';
  }

  if (/pay|payment|upi|card|wallet|refund/.test(msg)) {
    return 'We support UPI, cards, net banking, and wallets. Use **Pay Now** to open checkout — no redirect to login required in demo mode.';
  }

  if (/park|reach|venue|location|where/.test(msg)) {
    if (venue) return `The event is at **${venue}**. Arrive 30–45 minutes early for security and seating.`;
    return 'Check the venue and location on the event page. We recommend arriving early for the best experience.';
  }

  if (/time|when|date|start/.test(msg)) {
    return 'See the event date at the top of this page. Doors typically open 1 hour before showtime.';
  }

  if (/food|drink|amenit/.test(msg)) {
    return 'Most venues offer concessions and restrooms. Specific amenities vary — check the event description for details.';
  }

  if (/cancel|refund|policy/.test(msg)) {
    return 'Refunds depend on organizer policy. For demo bookings, contact support via your **My Bookings** page.';
  }

  if (/book|buy|reserve/.test(msg)) {
    return 'Choose seats → click **Pay Now** → pick a payment method → confirm. Your ticket appears instantly under My Bookings.';
  }

  if (/review|rating|feedback/.test(msg)) {
    return 'Scroll to Reviews below to rate booking or event experience. Your feedback helps improve EventEase!';
  }

  if (/help|support|problem|issue/.test(msg)) {
    return "I'm happy to help! Try asking about prices, seats, payments, or venue. For account issues, visit Profile → Settings.";
  }

  if (category && msg.includes(category.toLowerCase())) {
    return `Great choice — this is a **${category}** event. ${eventTitle ? `"${eventTitle}"` : 'It'} should be an amazing experience!`;
  }

  const snippets = [
    `Thanks for your message! For "${userMessage.slice(0, 40)}${userMessage.length > 40 ? '…' : ''}" — I'd suggest checking seat availability and completing payment via Pay Now.`,
    `Got it! If you're planning to attend${eventTitle ? ` ${eventTitle}` : ''}, secure seats soon — popular events sell fast.`,
    'Feel free to ask about tickets, seating zones, payment methods, or venue details anytime.',
  ];
  return snippets[Math.floor(Math.random() * snippets.length)];
}

export { ASSISTANT_NAME };
