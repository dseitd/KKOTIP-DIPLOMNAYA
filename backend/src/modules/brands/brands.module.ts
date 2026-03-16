import { Module } from '@nestjs/common';
import { BrandsController } from './brands.controller';
import { BrandsOrdersController } from './brands-orders.controller';
import { BrandsService } from './brands.service';

@Module({
  controllers: [BrandsController, BrandsOrdersController],
  providers: [BrandsService],
  exports: [BrandsService],
})
export class BrandsModule {}
