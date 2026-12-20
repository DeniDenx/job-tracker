import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class AuthService {
    constructor(
        private readonly users: UsersService,
        private readonly jwt: JwtService,
    ) { }

    async register(email: string, password: string) {
        const user = await this.users.create(email, password);
        return this.issueToken(user.id, user.email);
    }

    async login(email: string, password: string) {
        const user = await this.users.findByEmail(email);
        const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
        if (!user || !valid) {
            throw new UnauthorizedException('Invalid email or password');
        }
        return this.issueToken(user.id, user.email);
    }

    private async issueToken(userId: number, email: string) {
        const accessToken = await this.jwt.signAsync({ sub: userId, email });
        return { accessToken };
    }
}