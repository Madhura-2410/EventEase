/** Client-side seat grid when API data is incomplete */
export const generateSeatsClient = (rows = 6, cols = 8) => {
  const zones = [
    { name: 'Standard', multiplier: 1, color: '#6366f1' },
    { name: 'Premium', multiplier: 1.25, color: '#8b5cf6' },
  ];
  const seats = [];
  const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  for (let r = 0; r < rows; r++) {
    for (let c = 1; c <= cols; c++) {
      seats.push({
        row: rowLabels[r],
        number: c,
        zone: r < 2 ? 'Premium' : 'Standard',
        status: 'available',
        price: 0,
      });
    }
  }

  return { seats, zones };
};
