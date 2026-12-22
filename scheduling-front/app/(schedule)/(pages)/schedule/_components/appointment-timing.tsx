import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/utils/cn';
import { TIMING_COLOR, TIMING_TEXT } from '../../../_constants/schedule.constants';

interface Props {
  timing: 'remind' | 'soon' | 'overdue';
}

export function AppointmentTiming({ timing }: Props) {
  const color = TIMING_COLOR[timing];
  return (
    <Tooltip text={TIMING_TEXT[timing]}>
      <span role="img" aria-label={TIMING_TEXT[timing]} className="relative flex size-2.5 shrink-0 cursor-help">
        <span className={cn('absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:animate-none', color)} />
        <span className={cn('relative inline-flex size-2.5 rounded-full', color)} />
      </span>
    </Tooltip>
  );
}
