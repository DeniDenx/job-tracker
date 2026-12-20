import { IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { STATUSES } from '../entities/application.entity.js';
import type { ApplicationStatus } from '../entities/application.entity.js';

export class CreateApplicationDto {
    @IsString() @MinLength(1)
    company: string;

    @IsString() @MinLength(1)
    position: string;

    @IsOptional() @IsString()
    url?: string;

    @IsOptional() @IsString()
    salary?: string;

    @IsOptional() @IsIn(STATUSES)
    status?: ApplicationStatus;

    @IsOptional() @IsString()
    notes?: string;
}