import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import Redis from 'ioredis';
import { PrismaService } from '../../prisma/prisma.service';
import { REDIS_CLIENT } from '../../config/redis.module';
import { RegisterDto, LoginDto } from './dto/auth.dto';

const SALT_ROUNDS = 12;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 days in seconds
const BLACKLIST_PREFIX = 'bl:';
const RATE_PREFIX = 'rl:auth:';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        passwordHash,
        name: dto.name,
      },
    });

    return this.generateTokenPair(user.id, user.email, user.role);
  }

  async login(dto: LoginDto, ip: string) {
    await this.checkRateLimit(ip);

    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user || !user.isActive) {
      await this.incrementRateLimit(ip);
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new ForbiddenException(
        'Account locked due to too many failed attempts. Try again later.',
      );
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      await this.handleFailedLogin(user.id, user.failedAttempts);
      await this.incrementRateLimit(ip);
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        failedAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });

    return this.generateTokenPair(user.id, user.email, user.role);
  }

  async refreshTokens(refreshToken: string) {
    const isBlacklisted = await this.redis.get(
      `${BLACKLIST_PREFIX}${refreshToken}`,
    );
    if (isBlacklisted) {
      throw new UnauthorizedException('Token has been revoked');
    }

    const stored = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!stored || stored.isRevoked || stored.expiresAt < new Date()) {
      if (stored?.family) {
        await this.revokeTokenFamily(stored.family);
      }
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Revoke the used token (rotation)
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { isRevoked: true },
    });
    await this.redis.set(
      `${BLACKLIST_PREFIX}${refreshToken}`,
      '1',
      'EX',
      REFRESH_TOKEN_TTL,
    );

    return this.generateTokenPair(
      stored.user.id,
      stored.user.email,
      stored.user.role,
      stored.family,
    );
  }

  async logout(refreshToken: string) {
    const stored = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
    });
    if (stored) {
      await this.revokeTokenFamily(stored.family);
      await this.redis.set(
        `${BLACKLIST_PREFIX}${refreshToken}`,
        '1',
        'EX',
        REFRESH_TOKEN_TTL,
      );
    }
  }

  private async generateTokenPair(
    userId: string,
    email: string,
    role: string,
    family?: string,
  ) {
    const tokenFamily = family ?? uuidv4();

    const accessToken = await this.jwt.signAsync(
      { sub: userId, email, role },
      {
        secret: this.config.get<string>('JWT_SECRET'),
        expiresIn: '15m',
      },
    );

    const refreshTokenValue = uuidv4();
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL * 1000);

    await this.prisma.refreshToken.create({
      data: {
        token: refreshTokenValue,
        userId,
        family: tokenFamily,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken: refreshTokenValue,
      expiresIn: 900, // 15 minutes
    };
  }

  private async revokeTokenFamily(family: string) {
    await this.prisma.refreshToken.updateMany({
      where: { family, isRevoked: false },
      data: { isRevoked: true },
    });
  }

  private async handleFailedLogin(userId: string, currentAttempts: number) {
    const attempts = currentAttempts + 1;
    const data: Record<string, unknown> = { failedAttempts: attempts };

    if (attempts >= MAX_FAILED_ATTEMPTS) {
      data.lockedUntil = new Date(Date.now() + LOCK_DURATION_MS);
    }

    await this.prisma.user.update({ where: { id: userId }, data });
  }

  private async checkRateLimit(ip: string) {
    const key = `${RATE_PREFIX}${ip}`;
    const attempts = await this.redis.incr(key);
    if (attempts === 1) {
      await this.redis.expire(key, 300); // 5 minute window
    }
    if (attempts > 10) {
      throw new ForbiddenException('Too many login attempts. Try again later.');
    }
  }

  private async incrementRateLimit(ip: string) {
    const key = `${RATE_PREFIX}${ip}`;
    await this.redis.incr(key);
  }
}
