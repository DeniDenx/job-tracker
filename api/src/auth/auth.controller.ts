import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { CredentialsDto } from './dto/credentials.dto.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly auth: AuthService) { }

    @Post('register')
    register(@Body() dto: CredentialsDto) {
        return this.auth.register(dto.email, dto.password);
    }

    @HttpCode(200)
    @Post('login')
    login(@Body() dto: CredentialsDto) {
        return this.auth.login(dto.email, dto.password);
    }
}