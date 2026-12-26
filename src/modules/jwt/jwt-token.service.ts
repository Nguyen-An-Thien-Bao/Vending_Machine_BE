import { Injectable } from '@nestjs/common';
import { JwtPayload } from 'src/common/types/jwt-payload.type';

interface TokenValidationResult {
  isValid: boolean;
  isExpired: boolean;
  payload?: JwtPayload;
  expiresAt?: Date;
}

@Injectable()
export class JwtTokenService {
  private readonly validationCache = new Map<string, { result: TokenValidationResult; timestamp: number }>();
  private readonly CACHE_TTL = 60000; // Cache for 1 minute

  /**
   * Decode JWT token without verification (for third-party tokens)
   * This is safe for checking expiration as expiration is part of the payload
   */
  private decodeToken(token: string): JwtPayload | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }

      // Decode payload (second part)
      const payload = parts[1];
      const decoded = Buffer.from(payload, 'base64url').toString('utf-8');
      const parsed = JSON.parse(decoded);
      
      // Validate required fields for ThingsBoard token
      if (!parsed.sub || !parsed.userId || !parsed.exp) {
        return null;
      }
      
      return parsed as JwtPayload;
    } catch (error) {
      return null;
    }
  }

  /**
   * Validate token expiration
   * Uses caching to avoid repeated decoding
   */
  validateToken(token: string): TokenValidationResult {
    // Check cache first
    const cached = this.validationCache.get(token);
    const now = Date.now();
    
    if (cached && (now - cached.timestamp) < this.CACHE_TTL) {
      return cached.result;
    }

    // Decode token
    const payload = this.decodeToken(token);
    
    if (!payload) {
      // Token is invalid/malformed (not expired - we can't determine expiration if we can't decode)
      const result: TokenValidationResult = {
        isValid: false,
        isExpired: false,
      };
      this.cacheResult(token, result);
      return result;
    }

    // Check expiration
    const currentTime = Math.floor(Date.now() / 1000); // Convert to seconds
    const exp = payload.exp;
    
    if (!exp) {
      // Token doesn't have expiration claim
      const result: TokenValidationResult = {
        isValid: true,
        isExpired: false,
        payload,
      };
      this.cacheResult(token, result);
      return result;
    }

    const isExpired = exp < currentTime;
    const expiresAt = new Date(exp * 1000);

    const result: TokenValidationResult = {
      isValid: !isExpired,
      isExpired,
      payload,
      expiresAt,
    };

    this.cacheResult(token, result);
    return result;
  }

  /**
   * Get token payload
   */
  getTokenPayload(token: string): JwtPayload | null {
    const validation = this.validateToken(token);
    return validation.payload || null;
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(token: string): boolean {
    return this.validateToken(token).isExpired;
  }

  /**
   * Cache validation result
   */
  private cacheResult(token: string, result: TokenValidationResult): void {
    this.validationCache.set(token, {
      result,
      timestamp: Date.now(),
    });

    // Clean up old cache entries periodically (simple cleanup)
    if (this.validationCache.size > 1000) {
      const cutoff = Date.now() - this.CACHE_TTL;
      for (const [key, value] of this.validationCache.entries()) {
        if (value.timestamp < cutoff) {
          this.validationCache.delete(key);
        }
      }
    }
  }

  /**
   * Clear cache for a specific token (useful when token is refreshed)
   */
  clearCache(token: string): void {
    this.validationCache.delete(token);
  }

  /**
   * Clear all cache
   */
  clearAllCache(): void {
    this.validationCache.clear();
  }
}

