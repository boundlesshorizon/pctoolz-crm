export const STATUS_OPTIONS = [
  { value: 'received', label: 'Received', color: 'bg-graphite-600 text-graphite-100' },
  { value: 'diagnosing', label: 'Diagnosing', color: 'bg-signal-blue/20 text-signal-blue' },
  { value: 'awaiting_parts', label: 'Awaiting Parts', color: 'bg-signal-amber/20 text-signal-amber' },
  { value: 'in_repair', label: 'In Repair', color: 'bg-signal-violet/20 text-signal-violet' },
  { value: 'ready_for_pickup', label: 'Ready for Pickup', color: 'bg-signal-green/20 text-signal-green' },
  { value: 'completed', label: 'Completed', color: 'bg-signal-green/30 text-signal-green' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-signal-red/20 text-signal-red' },
];

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low', color: 'text-graphite-400' },
  { value: 'normal', label: 'Normal', color: 'text-graphite-200' },
  { value: 'high', label: 'High', color: 'text-signal-amber' },
  { value: 'urgent', label: 'Urgent', color: 'text-signal-red' },
];

export function statusMeta(value) {
  return STATUS_OPTIONS.find((s) => s.value === value) || STATUS_OPTIONS[0];
}

export function priorityMeta(value) {
  return PRIORITY_OPTIONS.find((p) => p.value === value) || PRIORITY_OPTIONS[1];
}

export default function StatusBadge({ status }) {
  const meta = statusMeta(status);
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${meta.color}`}>
      {meta.label}
    </span>
  );
}
