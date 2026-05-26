export const generateSeats = (rows = 8, cols = 10, zones = []) => {
  const defaultZones = zones.length
    ? zones
    : [
        { name: 'VIP', multiplier: 2, color: '#f59e0b' },
        { name: 'Premium', multiplier: 1.5, color: '#8b5cf6' },
        { name: 'Standard', multiplier: 1, color: '#3b82f6' },
      ];

  const seats = [];
  const zoneRows = Math.ceil(rows / defaultZones.length);

  for (let r = 0; r < rows; r++) {
    const zoneIdx = Math.min(Math.floor(r / zoneRows), defaultZones.length - 1);
    const zone = defaultZones[zoneIdx];
    const rowLabel = String.fromCharCode(65 + r);
    for (let c = 1; c <= cols; c++) {
      seats.push({
        row: rowLabel,
        number: c,
        zone: zone.name,
        price: 0,
        status: 'available',
      });
    }
  }
  return { seats, zones: defaultZones };
};
