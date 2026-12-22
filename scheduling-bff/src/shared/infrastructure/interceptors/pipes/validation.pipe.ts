import { BadRequestException, ValidationPipe } from '@nestjs/common';

export const createValidationPipe = () =>
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors) => new BadRequestException(errors.map((error) => `Dato no válido: ${error.property}.`)),
  });
