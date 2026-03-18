import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateSupportRequestDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(320)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  subject?: string;

  @IsString()
  @MaxLength(5000)
  message!: string;
}

export class UpdateSupportRequestStatusDto {
  @IsString()
  status!: 'NEW' | 'READ' | 'CLOSED';
}

