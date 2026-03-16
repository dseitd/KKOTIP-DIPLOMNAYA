import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAddressDto, UpdateAddressDto } from './dto/addresses.dto';

@Injectable()
export class AddressesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.userAddress.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const addr = await this.prisma.userAddress.findUnique({
      where: { id },
    });
    if (!addr || addr.userId !== userId) {
      throw new NotFoundException('Address not found');
    }
    return addr;
  }

  async create(userId: string, dto: CreateAddressDto) {
    return this.prisma.userAddress.create({
      data: {
        userId,
        label: dto.label,
        recipientName: dto.recipientName,
        contactPhone: dto.contactPhone,
        street: dto.street,
        city: dto.city,
        state: dto.state,
        zip: dto.zip,
        country: dto.country,
      },
    });
  }

  async update(id: string, userId: string, dto: UpdateAddressDto) {
    await this.findOne(id, userId);
    return this.prisma.userAddress.update({
      where: { id },
      data: {
        ...(dto.label !== undefined && { label: dto.label }),
        ...(dto.recipientName !== undefined && { recipientName: dto.recipientName }),
        ...(dto.contactPhone !== undefined && { contactPhone: dto.contactPhone }),
        ...(dto.street !== undefined && { street: dto.street }),
        ...(dto.city !== undefined && { city: dto.city }),
        ...(dto.state !== undefined && { state: dto.state }),
        ...(dto.zip !== undefined && { zip: dto.zip }),
        ...(dto.country !== undefined && { country: dto.country }),
      },
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    await this.prisma.userAddress.delete({ where: { id } });
  }
}
