import mongoose from 'mongoose';
import Message from '../models/Message.js';
import Event from '../models/Event.js';
import { getGuestUserId } from '../utils/guestUser.js';

const LOCK_DURATION_MS = 5 * 60 * 1000;
const roomUsers = new Map();

const getOnlineInRoom = (room) => {
  const set = roomUsers.get(room);
  return set ? Array.from(set.values()) : [];
};

export const initSocket = (io) => {
  io.on('connection', (socket) => {
    socket.on('joinEvent', (eventId) => {
      socket.join(`event:${eventId}`);
    });

    socket.on('joinRoom', ({ room, userId, userName }) => {
      if (!room) return;
      socket.join(room);
      socket.data.chatRoom = room;
      socket.data.userId = userId;
      socket.data.userName = userName;

      if (!roomUsers.has(room)) roomUsers.set(room, new Map());
      if (userId) {
        roomUsers.get(room).set(socket.id, { userId, userName: userName || 'User', socketId: socket.id });
      }
      io.to(room).emit('onlineUsers', getOnlineInRoom(room));
    });

    socket.on('leaveRoom', (room) => {
      socket.leave(room);
      if (roomUsers.has(room)) {
        roomUsers.get(room).delete(socket.id);
        io.to(room).emit('onlineUsers', getOnlineInRoom(room));
      }
    });

    socket.on('lockSeat', async ({ eventId, row, number, userId }) => {
      try {
        const event = await Event.findById(eventId);
        if (!event) return socket.emit('seatError', { message: 'Event not found' });

        const seat = event.seats.find((s) => s.row === row && s.number === number);
        if (!seat || seat.status === 'booked') {
          return socket.emit('seatError', { row, number, message: 'Seat unavailable' });
        }
        if (seat.status === 'locked' && seat.lockExpires > new Date() && String(seat.lockedBy) !== String(userId)) {
          return socket.emit('seatError', { row, number, message: 'Seat locked by another user' });
        }

        seat.status = 'locked';
        seat.lockedBy = String(userId);
        seat.lockExpires = new Date(Date.now() + LOCK_DURATION_MS);
        await event.save();

        io.to(`event:${eventId}`).emit('seatLocked', { row, number, userId: String(userId), eventId });
        socket.emit('seatLockSuccess', { row, number });
      } catch (err) {
        socket.emit('seatError', { message: err.message });
      }
    });

    socket.on('unlockSeat', async ({ eventId, row, number, userId }) => {
      const event = await Event.findById(eventId);
      if (!event) return;
      const seat = event.seats.find((s) => s.row === row && s.number === number);
      if (seat && String(seat.lockedBy) === String(userId)) {
        seat.status = 'available';
        seat.lockedBy = undefined;
        seat.lockExpires = undefined;
        await event.save();
        io.to(`event:${eventId}`).emit('seatUnlocked', { row, number, eventId });
        socket.emit('seatUnlockSuccess', { row, number });
      }
    });

    socket.on('sendMessage', async ({ room, content, sender, senderName, eventId }) => {
      if (!room || !content?.trim()) return;
      let senderId = sender;
      if (!senderId || !mongoose.Types.ObjectId.isValid(senderId)) {
        senderId = await getGuestUserId();
      }
      const msg = await Message.create({
        room,
        content: content.trim(),
        sender: senderId,
        senderName: senderName || 'Guest',
        eventId,
      });
      const payload = {
        _id: msg._id.toString(),
        room,
        content: msg.content,
        sender: sender.toString(),
        senderName: msg.senderName,
        createdAt: msg.createdAt,
      };
      io.to(room).emit('newMessage', payload);
    });

    socket.on('requestAnalytics', async (eventId) => {
      const event = await Event.findById(eventId);
      if (event) {
        socket.emit('analyticsUpdate', {
          eventId,
          bookingsCount: event.bookingsCount,
          views: event.views,
          availableSeats: event.seats.filter((s) => s.status === 'available').length,
        });
      }
    });

    socket.on('disconnect', () => {
      const room = socket.data.chatRoom;
      if (room && roomUsers.has(room)) {
        roomUsers.get(room).delete(socket.id);
        io.to(room).emit('onlineUsers', getOnlineInRoom(room));
      }
    });
  });
};
