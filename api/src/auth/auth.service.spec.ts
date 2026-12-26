import { UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
    const users = { create: vi.fn(), findByEmail: vi.fn() };
    const jwt = { signAsync: vi.fn() };
    let service: AuthService;

    beforeEach(() => {
        vi.resetAllMocks();
        jwt.signAsync.mockResolvedValue('signed-token');
        service = new AuthService(
            users as unknown as UsersService,
            jwt as unknown as JwtService,
        );
    });

    it('register: creates the user and returns a token with id and email', async () => {
        users.create.mockResolvedValue({ id: 7, email: 'a@b.co' });

        const result = await service.register('a@b.co', 'password123');

        expect(users.create).toHaveBeenCalledWith('a@b.co', 'password123');
        expect(jwt.signAsync).toHaveBeenCalledWith({ sub: 7, email: 'a@b.co' });
        expect(result).toEqual({ accessToken: 'signed-token' });
    });

    it('login: returns a token when the password is correct', async () => {
        const passwordHash = await bcrypt.hash('password123', 4);
        users.findByEmail.mockResolvedValue({ id: 1, email: 'a@b.co', passwordHash });

        const result = await service.login('a@b.co', 'password123');

        expect(result).toEqual({ accessToken: 'signed-token' });
    });

    it('login: rejects a wrong password', async () => {
        const passwordHash = await bcrypt.hash('password123', 4);
        users.findByEmail.mockResolvedValue({ id: 1, email: 'a@b.co', passwordHash });

        await expect(service.login('a@b.co', 'wrong-password')).rejects.toThrow(UnauthorizedException);
        expect(jwt.signAsync).not.toHaveBeenCalled();
    });

    it('login: gives the same error for an unknown email', async () => {
        users.findByEmail.mockResolvedValue(null);

        await expect(service.login('nobody@b.co', 'password123')).rejects.toThrow(
            'Invalid email or password',
        );
        expect(jwt.signAsync).not.toHaveBeenCalled();
    });
});