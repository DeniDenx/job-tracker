import {
    Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';

export const STATUSES = ['applied', 'interview', 'offer', 'rejected'] as const;
export type ApplicationStatus = (typeof STATUSES)[number];


@Entity()
export class Application {
    @PrimaryGeneratedColumn()
    id: number;

    @Index()
    @Column()
    userId: number;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId' })
    user: User;

    @Column()
    company: string;

    @Column()
    position: string;

    @Column({ type: 'varchar', nullable: true })
    url?: string;

    @Column({ type: 'varchar', nullable: true })
    salary?: string;

    @Column({ type: 'varchar', default: 'applied' })
    status: ApplicationStatus;

    @Column({ type: 'text', nullable: true })
    notes?: string;

    @CreateDateColumn()
    createdAt: Date;
}