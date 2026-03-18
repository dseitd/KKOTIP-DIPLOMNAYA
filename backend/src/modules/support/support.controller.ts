import { Body, Controller, Get, Param, Patch, Post, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreateSupportRequestDto, UpdateSupportRequestStatusDto } from './dto/support.dto';
import { SupportService } from './support.service';

@Controller('support')
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Public()
  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  create(
    @Body() dto: CreateSupportRequestDto,
    @CurrentUser('sub') userId?: string,
  ) {
    return this.support.create(dto, userId);
  }

  @Roles('ADMIN')
  @Get()
  list(
    @Query('status') status?: 'NEW' | 'READ' | 'CLOSED',
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.support.list({
      status,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
    });
  }

  @Roles('ADMIN')
  @Patch(':id/status')
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  updateStatus(@Param('id') id: string, @Body() dto: UpdateSupportRequestStatusDto) {
    return this.support.updateStatus(id, dto.status);
  }
}

