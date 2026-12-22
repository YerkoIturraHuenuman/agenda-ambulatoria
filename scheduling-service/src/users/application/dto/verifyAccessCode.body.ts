import { IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class VerifyAccessCodeBody {
  @IsOptional()
  @IsString()
  @MaxLength(20)
  userId?: string;

  @IsString()
  @Length(4, 32)
  code: string;
}
