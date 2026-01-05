import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BandInvitation, Role } from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';
import { BandInvitationModel } from './models/band-invitation.model';

@Injectable()
export class InvitationsService {
  constructor(private readonly db: DatabaseService) {}

  async createInvitation(
    userId: string,
    bandId: string,
  ): Promise<BandInvitationModel> {
    // Verify if user is ADMIN of the band
    const membership = await this.db.client.member.findUnique({
      where: {
        userId_bandId: {
          userId,
          bandId,
        },
      },
    });

    if (!membership || membership.role !== Role.ADMIN) {
      throw new ForbiddenException(
        'Tylko administrator może zapraszać nowych członków zespołu',
      );
    }

    // Check for existing active invitation
    const activeInvitation = await this.db.client.bandInvitation.findFirst({
      where: {
        bandId,
        expiresAt: { gt: new Date() },
      },
    });

    if (activeInvitation) {
      return this.mapInvitationResponse(activeInvitation);
    }

    // Generate token
    const token = uuidv4();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    const newInvitation = await this.db.client.bandInvitation.create({
      data: {
        token,
        bandId,
        expiresAt,
      },
    });

    return this.mapInvitationResponse(newInvitation);
  }

  private mapInvitationResponse(
    invitation: BandInvitation,
  ): BandInvitationModel {
    const daysRemaining = Math.ceil(
      (new Date(invitation.expiresAt).getTime() - new Date().getTime()) /
        (1000 * 60 * 60 * 24),
    );

    return plainToInstance(
      BandInvitationModel,
      {
        ...invitation,
        daysRemaining,
      },
      { excludeExtraneousValues: true },
    );
  }

  async getInvitation(token: string) {
    const invitation = await this.db.client.bandInvitation.findUnique({
      where: { token },
      include: {
        band: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!invitation || invitation.expiresAt < new Date()) {
      throw new NotFoundException('Invitation not found or expired');
    }

    return invitation;
  }

  async acceptInvitation(userId: string, token: string) {
    const invitation = await this.getInvitation(token);

    // Check if already a member
    const existingMember = await this.db.client.member.findUnique({
      where: {
        userId_bandId: {
          userId,
          bandId: invitation.bandId,
        },
      },
    });

    if (existingMember) {
      return { status: 'already_member', bandId: invitation.bandId };
    }

    return this.db.client.$transaction(async (tx) => {
      // 1. Create membership
      await tx.member.create({
        data: {
          userId,
          bandId: invitation.bandId,
          role: Role.MEMBER,
        },
      });

      // 2. Increment usedCount
      await tx.bandInvitation.update({
        where: { id: invitation.id },
        data: { usedCount: { increment: 1 } },
      });

      return { status: 'success', bandId: invitation.bandId };
    });
  }
}
