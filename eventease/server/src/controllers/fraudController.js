import FraudAlert from '../models/FraudAlert.js';
import { asyncHandler } from '../utils/errorHandler.js';

export const getFraudAlerts = asyncHandler(async (req, res) => {
  const alerts = await FraudAlert.find()
    .populate('user', 'name email')
    .populate('event', 'title')
    .sort({ createdAt: -1 })
    .limit(50);
  const stats = {
    total: alerts.length,
    unresolved: alerts.filter((a) => !a.resolved).length,
    byType: {
      duplicate: alerts.filter((a) => a.type === 'duplicate_booking').length,
      fakeQr: alerts.filter((a) => a.type === 'fake_qr').length,
      suspicious: alerts.filter((a) => a.type === 'suspicious_activity').length,
    },
  };
  res.json({ success: true, alerts, stats });
});

export const resolveAlert = asyncHandler(async (req, res) => {
  const alert = await FraudAlert.findByIdAndUpdate(req.params.id, { resolved: true }, { new: true });
  res.json({ success: true, alert });
});
