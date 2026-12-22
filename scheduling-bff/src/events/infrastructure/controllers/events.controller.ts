import { Controller, MessageEvent, Sse } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Observable } from 'rxjs';
import { SessionClaims } from '@/shared/application/dto/sessionClaims';
import { CurrentActor } from '@/shared/infrastructure/interceptors/guards/currentActor.decorator';
import { StreamChangesUseCase } from '../../application/useCases/streamChanges.useCase';

@ApiTags('events')
@ApiBearerAuth()
@Controller('events')
export class EventsController {
  constructor(private readonly changes: StreamChangesUseCase) {}

  @Sse()
  @ApiOperation({ summary: 'Stream of changes made by other users in the same center (Server-Sent Events)' })
  stream(@CurrentActor() actor: SessionClaims): Observable<MessageEvent> {
    return this.changes.execute(actor.centerId, actor.exp);
  }
}
