import Message from '../models/Message.js';
import { asyncHandler } from '../utils/errorHandler.js';

export const getRoomMessages = asyncHandler(async (req, res) => {
  const messages = await Message.find({ room: req.params.room })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('sender', 'name');
  res.json({ success: true, messages: messages.reverse() });
});
