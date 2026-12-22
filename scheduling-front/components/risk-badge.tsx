import { TriangleAlert } from 'lucide-react';
import { Badge } from './ui/badge';
import { Tooltip } from './ui/tooltip';

interface Props {
  noShows90d: number;
}

export function RiskBadge({ noShows90d }: Props) {
  return (
    <Tooltip text={`${noShows90d} inasistencias en los últimos 90 días`}>
      <Badge tone="warn" className="max-w-full cursor-help whitespace-normal text-left">
        <TriangleAlert className="size-3" aria-hidden />
        Riesgo de inasistencia
      </Badge>
    </Tooltip>
  );
}
