import {
  PasswordHasher,
  type TokenPair,
  TokenService,
} from '@nestjs/authentication';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  async register(dto: RegisterDto): Promise<{ userId: string; email: string }> {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException(
        `User with email ${dto.email} already exists`,
      );
    }

    const passwordHash = await this.passwordHasher.hash(dto.password);
    const user = await this.usersService.create({
      email: dto.email,
      passwordHash,
    });

    return {
      userId: user.publicId,
      email: user.email,
    };
  }

  async login(dto: LoginDto): Promise<TokenPair> {
    const user = await this.usersService.findByEmail(dto.email);
    const valid = await this.passwordHasher.verify(
      dto.password,
      user?.passwordHash,
    );
    if (!valid || !user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.tokenService.issue(String(user.publicId), {
      method: 'password',
      claims: { amr: ['pwd'] },
    });
  }

  async refreshTokens(refreshToken: string): Promise<TokenPair> {
    return this.tokenService.refresh(refreshToken);
  }

  async logout(refreshToken?: string): Promise<void> {
    if (refreshToken) {
      await this.tokenService.revoke(refreshToken);
    }
  }
}
