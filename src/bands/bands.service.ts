import { Injectable, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { DatabaseService } from '../database/database.service';
import { CreateBandDto } from './dto/create-band.dto';
import { Role } from '@prisma/client';
import { BandModel } from './models/band.model';

@Injectable()
export class BandsService {
  constructor(private readonly db: DatabaseService) {}

  async create(
    userId: string,
    createBandDto: CreateBandDto,
  ): Promise<BandModel> {
    const band = await this.db.client.$transaction(async (tx) => {
      // 1. Create the band
      const band = await tx.band.create({
        data: {
          name: createBandDto.name,
        },
      });

      // 2. Add the creator as an ADMIN member
      await tx.member.create({
        data: {
          userId,
          bandId: band.id,
          role: Role.ADMIN,
        },
      });

      return band;
    });

    return plainToInstance(BandModel, band, { excludeExtraneousValues: true });
  }

  async findAllForUser(userId: string): Promise<BandModel[]> {
    const bands = await this.db.client.band.findMany({
      where: {
        members: {
          some: {
            userId,
          },
        },
      },
      // No include needed, we just want the Band data
    });

    return plainToInstance(BandModel, bands, { excludeExtraneousValues: true });
  }

  async findOne(userId: string, bandId: string): Promise<BandModel> {
    const band = await this.db.client.band.findFirst({
      where: {
        id: bandId,
        members: {
          some: {
            userId,
          },
        },
      },
      include: {
        members: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!band) {
      throw new NotFoundException(
        'Zespół nie został znaleziony lub nie jesteś jego członkiem',
      );
    }

    return plainToInstance(BandModel, band, { excludeExtraneousValues: true });
  }
}
