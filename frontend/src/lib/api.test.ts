import { describe, it, expect, beforeEach } from 'vitest';
import { setAccessToken, getAccessToken } from './api';

describe('API Client', () => {
  beforeEach(() => {
    setAccessToken(null);
  });

  describe('token management', () => {
    it('should store and retrieve access token', () => {
      setAccessToken('test-token');
      expect(getAccessToken()).toBe('test-token');
    });

    it('should clear access token', () => {
      setAccessToken('test-token');
      setAccessToken(null);
      expect(getAccessToken()).toBeNull();
    });
  });

  describe('security', () => {
    it('should not expose token in global scope', () => {
      setAccessToken('secret-token');
      expect((globalThis as Record<string, unknown>).accessToken).toBeUndefined();
    });
  });
});
