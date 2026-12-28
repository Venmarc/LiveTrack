import test from 'node:test';
import assert from 'node:assert/strict';
import { getLandingChipStatus, normalizeLandingShipments } from './landing-shipments.mjs';

test('maps every shipment lifecycle status to its truthful label and variant', () => {
  assert.deepEqual(getLandingChipStatus('in_transit'), { label: 'In transit', variant: 'live' });
  assert.deepEqual(getLandingChipStatus('delayed'), { label: 'Delayed', variant: 'delayed' });
  assert.deepEqual(getLandingChipStatus('delivered'), { label: 'Delivered', variant: 'done' });
  assert.deepEqual(getLandingChipStatus('pending'), { label: 'Pending', variant: 'active' });
  assert.deepEqual(getLandingChipStatus('assigned'), { label: 'Assigned', variant: 'active' });
  assert.deepEqual(getLandingChipStatus('picked_up'), { label: 'Picked up', variant: 'active' });
  assert.deepEqual(getLandingChipStatus('cancelled'), { label: 'Cancelled', variant: 'neutral' });
});

test('falls back to neutral variant without throwing for unknown statuses', () => {
  assert.deepEqual(getLandingChipStatus('custom_hold'), {
    label: 'custom hold',
    variant: 'neutral',
  });
  assert.deepEqual(getLandingChipStatus(null), {
    label: 'unknown',
    variant: 'neutral',
  });
});

test('normalizes, deduplicates, filters malformed rows, and caps to 4 shipments', () => {
  const rows = [
    { tracking_number: ' LTK-111111111 ', status: 'in_transit' },
    { tracking_number: 'LTK-111111111', status: 'delivered' },
    { tracking_number: '', status: 'pending' },
    null,
    { tracking_number: 'LTK-222222222', status: 'delayed' },
    { tracking_number: 'LTK-333333333', status: 'pending' },
    { tracking_number: 'LTK-444444444', status: 'delivered' },
    { tracking_number: 'LTK-555555555', status: 'assigned' },
  ];

  assert.deepEqual(normalizeLandingShipments(rows), [
    { trackingNumber: 'LTK-111111111', status: 'in_transit', label: 'In transit', variant: 'live' },
    { trackingNumber: 'LTK-222222222', status: 'delayed', label: 'Delayed', variant: 'delayed' },
    { trackingNumber: 'LTK-333333333', status: 'pending', label: 'Pending', variant: 'active' },
    { trackingNumber: 'LTK-444444444', status: 'delivered', label: 'Delivered', variant: 'done' },
  ]);
});

test('returns an empty list when shipment input is null or not an array', () => {
  assert.deepEqual(normalizeLandingShipments(null), []);
  assert.deepEqual(normalizeLandingShipments(undefined), []);
});
