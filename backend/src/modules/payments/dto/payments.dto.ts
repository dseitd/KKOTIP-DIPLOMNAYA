import { IsString, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreatePaymentSessionDto {
  @IsString()
  orderId!: string;

  @IsNumber()
  @Min(0.01)
  @Type(() => Number)
  amount!: number;
}
