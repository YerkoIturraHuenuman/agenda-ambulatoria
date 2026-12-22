import { Badge } from '@/components/ui/badge';
import { type AppointmentStatus } from '@/utils/statuses';
import { STATUS_LABEL, STATUS_TONE } from '@/constants/statuses.constants';

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>;
}
