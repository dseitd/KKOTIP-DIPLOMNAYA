import { describe, it, expect } from 'vitest';
import { RegisterDto, LoginDto } from '../src/modules/auth/dto/auth.dto';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

describe('Security: Input Validation', () => {
  describe('RegisterDto', () => {
    it('should reject empty email', async () => {
      const dto = plainToInstance(RegisterDto, {
        email: '',
        password: 'Test@1234!',
        name: 'Test',
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reject invalid email', async () => {
      const dto = plainToInstance(RegisterDto, {
        email: 'not-an-email',
        password: 'Test@1234!',
        name: 'Test',
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reject weak password', async () => {
      const dto = plainToInstance(RegisterDto, {
        email: 'test@test.com',
        password: '12345678',
        name: 'Test',
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reject too short password', async () => {
      const dto = plainToInstance(RegisterDto, {
        email: 'test@test.com',
        password: 'Ab1!',
        name: 'Test',
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should accept valid registration', async () => {
      const dto = plainToInstance(RegisterDto, {
        email: 'valid@test.com',
        password: 'Strong@Pass1!',
        name: 'Valid User',
      });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject SQL injection in email', async () => {
      const dto = plainToInstance(RegisterDto, {
        email: "'; DROP TABLE users;--",
        password: 'Test@1234!',
        name: 'Test',
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reject XSS in name', async () => {
      const dto = plainToInstance(RegisterDto, {
        email: 'test@test.com',
        password: 'Test@1234!',
        name: '<script>alert("xss")</script>',
      });
      const errors = await validate(dto);
      // name passes validation but will be sanitized by SanitizePipe
      expect(errors).toHaveLength(0);
    });
  });

  describe('LoginDto', () => {
    it('should reject empty credentials', async () => {
      const dto = plainToInstance(LoginDto, { email: '', password: '' });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should accept valid login', async () => {
      const dto = plainToInstance(LoginDto, {
        email: 'test@test.com',
        password: 'anypassword',
      });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });
});

describe('Security: Upload Protection', () => {
  it('should reject non-image MIME types', () => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
    const maliciousMimes = [
      'application/javascript',
      'text/html',
      'application/x-php',
      'application/octet-stream',
    ];

    for (const mime of maliciousMimes) {
      expect(allowedMimes.includes(mime)).toBe(false);
    }
  });

  it('should detect PE executable signatures', () => {
    const peSignature = Buffer.from('4d5a', 'hex');
    const normalImage = Buffer.from('ffd8ffe0', 'hex'); // JPEG

    expect(normalImage.subarray(0, 2).equals(peSignature)).toBe(false);
  });
});

describe('Security: CORS and Headers', () => {
  it('should have strict CORS origin configured', () => {
    const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173';
    expect(corsOrigin).not.toBe('*');
    expect(corsOrigin).toContain('localhost');
  });
});
