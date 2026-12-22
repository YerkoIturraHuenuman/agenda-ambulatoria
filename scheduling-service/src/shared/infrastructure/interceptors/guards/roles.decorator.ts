import { SetMetadata } from '@nestjs/common';
import { ROLES_KEY, SERVICE_ROLE } from '../../constants/token.constants';

export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

export const ServiceOnly = () => Roles(SERVICE_ROLE);
