import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import * as nodemailer from 'nodemailer';
import Redis from 'ioredis';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { REDIS_CLIENT } from '../../config/redis.module';
import { RegisterDto, LoginDto } from './dto/auth.dto';

const SALT_ROUNDS = 12;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 days in seconds
const BLACKLIST_PREFIX = 'bl:';
const RATE_PREFIX = 'rl:auth:';
const RESET_CODE_PREFIX = 'reset:';
const RESET_CODE_TTL = 15 * 60; // 15 minutes in seconds

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  async register(
    dto: RegisterDto,
    meta?: { ip?: string; userAgent?: string },
  ) {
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

    await this.writeAudit({
      userId: user.id,
      userEmail: user.email,
      action: 'REGISTER',
      entity: 'User',
      path: '/api/v1/auth/register',
      ipAddress: meta?.ip ?? null,
      userAgent: meta?.userAgent ?? null,
    });

    return this.generateTokenPair(user.id, user.email, user.role);
  }

  async login(
    dto: LoginDto,
    ip: string,
    userAgent?: string,
  ) {
    await this.checkRateLimit(ip);

    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user || !user.isActive) {
      await this.incrementRateLimit(ip);
      await this.writeAudit({
        userEmail: dto.email,
        action: 'LOGIN_FAILED',
        entity: 'Auth',
        path: '/api/v1/auth/login',
        details: { reason: 'user_not_found_or_inactive' },
        ipAddress: ip,
        userAgent: userAgent ?? null,
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      await this.writeAudit({
        userId: user.id,
        userEmail: user.email,
        action: 'LOGIN_FAILED',
        entity: 'Auth',
        path: '/api/v1/auth/login',
        details: { reason: 'account_locked' },
        ipAddress: ip,
        userAgent: userAgent ?? null,
      });
      throw new ForbiddenException(
        'Account locked due to too many failed attempts. Try again later.',
      );
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      await this.handleFailedLogin(user.id, user.failedAttempts);
      await this.incrementRateLimit(ip);
      await this.writeAudit({
        userId: user.id,
        userEmail: user.email,
        action: 'LOGIN_FAILED',
        entity: 'Auth',
        path: '/api/v1/auth/login',
        details: { reason: 'invalid_password' },
        ipAddress: ip,
        userAgent: userAgent ?? null,
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    // Require extra PIN only for admins (after verifying email+password)
    if (user.role === 'ADMIN') {
      const requiredPin = '15178';
      if (!dto.pin) {
        // Tell frontend to request PIN, but only after correct email+password
        throw new UnauthorizedException('ADMIN_PIN_REQUIRED');
      }
      if (String(dto.pin) !== requiredPin) {
        await this.incrementRateLimit(ip);
        await this.writeAudit({
          userId: user.id,
          userEmail: user.email,
          action: 'LOGIN_FAILED',
          entity: 'Auth',
          path: '/api/v1/auth/login',
          details: { reason: 'invalid_admin_pin' },
          ipAddress: ip,
          userAgent: userAgent ?? null,
        });
        throw new UnauthorizedException('Invalid credentials');
      }
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        failedAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });

    await this.writeAudit({
      userId: user.id,
      userEmail: user.email,
      action: 'LOGIN',
      entity: 'Auth',
      path: '/api/v1/auth/login',
      ipAddress: ip,
      userAgent: userAgent ?? null,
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

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // Always return success to avoid email enumeration
    if (!user || !user.isActive) {
      return { message: 'Если такой email зарегистрирован, код отправлен' };
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const key = `${RESET_CODE_PREFIX}${email.toLowerCase()}`;
    await this.redis.set(key, code, 'EX', RESET_CODE_TTL);

    await this.sendResetEmail(email, user.name ?? 'Пользователь', code);

    return { message: 'Если такой email зарегистрирован, код отправлен' };
  }

  async verifyResetCode(email: string, code: string) {
    const key = `${RESET_CODE_PREFIX}${email.toLowerCase()}`;
    const stored = await this.redis.get(key);
    if (!stored || stored !== code) {
      throw new BadRequestException('Неверный или устаревший код');
    }
    return { valid: true };
  }

  async resetPassword(email: string, code: string, newPassword: string) {
    const key = `${RESET_CODE_PREFIX}${email.toLowerCase()}`;
    const stored = await this.redis.get(key);
    if (!stored || stored !== code) {
      throw new BadRequestException('Неверный или устаревший код');
    }

    if (newPassword.length < 6) {
      throw new BadRequestException('Пароль должен содержать не менее 6 символов');
    }

    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    if (!user) throw new BadRequestException('Пользователь не найден');

    const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    await this.redis.del(key);

    return { message: 'Пароль успешно изменён' };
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

  private async sendResetEmail(email: string, name: string, code: string) {
    const smtpHost = this.config.get<string>('SMTP_HOST');
    if (!smtpHost) {
      // Dev mode: just log the code
      console.log(`[DEV] Password reset code for ${email}: ${code}`);
      return;
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: this.config.get<number>('SMTP_PORT') ?? 587,
      secure: false,
      auth: {
        user: this.config.get<string>('SMTP_USER'),
        pass: this.config.get<string>('SMTP_PASS'),
      },
    });

    await transporter.sendMail({
      from: this.config.get<string>('FROM_EMAIL') ?? `noreply@${smtpHost}`,
      to: email,
      subject: 'Сброс пароля MERCHWORK',
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px">
          <h2 style="margin-bottom:8px">Сброс пароля</h2>
          <p>Привет, ${name}!</p>
          <p>Ваш код для сброса пароля:</p>
          <div style="font-size:32px;font-weight:700;letter-spacing:8px;text-align:center;padding:16px;background:#f4f4f5;border-radius:12px;margin:16px 0">${code}</div>
          <p style="color:#71717a;font-size:14px">Код действует 15 минут. Если вы не запрашивали сброс пароля — просто проигнорируйте это письмо.</p>
        </div>
      `,
    });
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

  /** Пишет запись в аудит (пароли и секреты не передавать). */
  private async writeAudit(data: {
    userId?: string;
    userEmail?: string;
    action: string;
    entity: string;
    path?: string;
    details?: Record<string, unknown>;
    ipAddress?: string | null;
    userAgent?: string | null;
    deviceFingerprint?: string | null;
  }) {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: data.userId ?? null,
          userEmail: data.userEmail ?? null,
          action: data.action,
          entity: data.entity,
          path: data.path ?? null,
          details: (data.details ?? null) as Prisma.InputJsonValue,
          ipAddress: data.ipAddress ?? null,
          userAgent: data.userAgent ?? null,
          deviceFingerprint: data.deviceFingerprint ?? null,
        },
      });
    } catch {
      // audit must not break auth flow
    }
  }
}
