import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import Loader from '../components/Loader';
import { cacheTicket } from '../utils/offlineStorage';
import { useCurrency } from '../context/CurrencyContext';

export default function BookingDetail() {
  const { formatPrice } = useCurrency();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/bookings/${id}`).then((r) => {
      setData(r.data);
      if (r.data.ticket) cacheTicket({ ...r.data.ticket, booking: r.data.booking });
    }).finally(() => setLoading(false));
  }, [id]);

  const downloadTicket = () => {
    if (!data?.ticket?.qrImage) return;
    const a = document.createElement('a');
    a.href = data.ticket.qrImage;
    a.download = `ticket-${id}.png`;
    a.click();
  };

  if (loading) return <Loader />;
  if (!data) return <p>Not found</p>;

  const { booking, ticket } = data;

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-6 text-2xl font-bold">Your Ticket</h1>
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
        <h2 className="text-xl font-semibold">{booking.event?.title}</h2>
        <p className="text-slate-400">{booking.event?.venue}</p>
        <p className="mt-2">{new Date(booking.event?.date).toLocaleString()}</p>
        <p className="mt-4">Seats: {booking.seats?.map((s) => `${s.row}${s.number}`).join(', ')}</p>
        <p className="mt-2 text-2xl font-bold text-emerald-400">{formatPrice(booking.totalAmount)}</p>
        <p className="text-xs text-slate-500">Payment summary (converted from USD)</p>
        {ticket?.qrImage && (
          <>
            <img src={ticket.qrImage} alt="QR Code" className="mx-auto mt-6 h-48 w-48 rounded-lg bg-white p-2" />
            <p className="mt-2 text-xs text-slate-500">Code: {ticket.qrCode}</p>
          </>
        )}
        <button onClick={downloadTicket} className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 hover:bg-indigo-500">
          Download Ticket
        </button>
      </div>
    </div>
  );
}
