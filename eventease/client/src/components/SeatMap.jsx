import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { getUserId } from '../utils/getUserId';

const zoneColors = { VIP: 'bg-amber-500', Premium: 'bg-violet-500', Standard: 'bg-blue-500' };

export default function SeatMap({ event, selectedSeats, setSelectedSeats, seats, setSeats }) {
  const socket = useSocket();
  const { user } = useAuth();
  const userId = getUserId(user);

  const isSelected = (seat) =>
    selectedSeats.some((s) => s.row === seat.row && s.number === seat.number);

  const isLockedByOther = (seat) =>
    seat.status === 'locked' && String(seat.lockedBy) !== String(userId) && !isSelected(seat);

  const toggleSeat = (seat) => {
    if (seat.status === 'booked') return;
    if (isLockedByOther(seat)) return;

    const selected = isSelected(seat);

    if (selected) {
      setSelectedSeats(selectedSeats.filter((s) => !(s.row === seat.row && s.number === seat.number)));
      setSeats((prev) =>
        prev.map((s) =>
          s.row === seat.row && s.number === seat.number
            ? { ...s, status: 'available', lockedBy: undefined, lockExpires: undefined }
            : s
        )
      );
      socket?.emit('unlockSeat', { eventId: event._id, row: seat.row, number: seat.number, userId });
    } else {
      setSelectedSeats([...selectedSeats, { row: seat.row, number: seat.number, zone: seat.zone }]);
      setSeats((prev) =>
        prev.map((s) =>
          s.row === seat.row && s.number === seat.number
            ? { ...s, status: 'locked', lockedBy: userId }
            : s
        )
      );
      socket?.emit('lockSeat', { eventId: event._id, row: seat.row, number: seat.number, userId });
    }
  };

  const rows = [...new Set(seats.map((s) => s.row))].sort();

  return (
    <div className="overflow-x-auto rounded-xl border ee-border ee-surface p-4 transition-colors duration-300">
      <div className="mb-4 flex flex-wrap gap-3 text-xs">
        {event.zones?.map((z) => (
          <span key={z.name} className="flex items-center gap-1">
            <span className={`h-3 w-3 rounded ${zoneColors[z.name] || 'bg-slate-500'}`} />
            {z.name} (×{z.multiplier})
          </span>
        ))}
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-indigo-500 ring-2 ring-white" /> Selected</span>
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-slate-600" /> Booked</span>
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-yellow-500" /> Locked</span>
      </div>
      <div className="mx-auto mb-4 h-2 w-3/4 rounded bg-indigo-600/30 text-center text-xs text-slate-500">STAGE</div>
      {rows.map((row) => (
        <div key={row} className="mb-1 flex items-center gap-1">
          <span className="w-6 text-xs text-slate-500">{row}</span>
          {seats.filter((s) => s.row === row).map((seat) => {
            const sel = isSelected(seat);
            const lockedOther = isLockedByOther(seat);
            const cls =
              seat.status === 'booked' ? 'bg-slate-700 cursor-not-allowed opacity-60' :
              lockedOther ? 'bg-yellow-600/60 cursor-not-allowed' :
              sel ? 'bg-indigo-600 ring-2 ring-indigo-300 scale-105' :
              `${zoneColors[seat.zone] || 'bg-blue-500'} hover:opacity-80 cursor-pointer`;
            return (
              <button
                key={`${seat.row}-${seat.number}`}
                type="button"
                disabled={seat.status === 'booked' || lockedOther}
                onClick={() => toggleSeat(seat)}
                className={`h-7 w-7 rounded text-[10px] text-white transition-all ${cls}`}
                title={`${seat.row}${seat.number} - ${seat.zone}${sel ? ' (click to deselect)' : ''}`}
              >
                {seat.number}
              </button>
            );
          })}
        </div>
      ))}
      <p className="mt-3 text-xs text-slate-500">Click a seat to select; click again to release.</p>
    </div>
  );
}
