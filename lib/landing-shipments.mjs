import { getShipmentStatusPresentation } from './shipment-status.mjs';

const MAX_LANDING_SHIPMENTS = 4;

const VARIANT_BY_STATUS = {
  in_transit: 'live',
  delayed: 'delayed',
  delivered: 'done',
  pending: 'active',
  assigned: 'active',
  picked_up: 'active',
  cancelled: 'neutral',
};

export function getLandingChipStatus(status) {
  const normalized = typeof status === 'string' ? status.trim().toLowerCase() : '';
  const presentation = getShipmentStatusPresentation(normalized || 'unknown');
  return {
    label: presentation.label,
    variant: VARIANT_BY_STATUS[normalized] ?? 'neutral',
  };
}

export function normalizeLandingShipments(rows) {
  if (!Array.isArray(rows)) return [];
  const seen = new Set();
  const result = [];

  for (const row of rows) {
    const trackingNumber =
      typeof row?.tracking_number === 'string' ? row.tracking_number.trim() : '';
    if (!trackingNumber || seen.has(trackingNumber)) continue;
    seen.add(trackingNumber);
    const { label, variant } = getLandingChipStatus(row?.status);
    result.push({
      trackingNumber,
      status: typeof row?.status === 'string' ? row.status : 'unknown',
      label,
      variant,
    });
    if (result.length >= MAX_LANDING_SHIPMENTS) break;
  }

  return result;
}
