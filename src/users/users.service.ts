import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  // ✅ REGISTER
  async register(name: string, email: string, password: string) {
    const existingUser = await this.usersRepository.findOne({ where: { email } });
    if (existingUser) throw new BadRequestException('Email already exists');

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = this.usersRepository.create({
      name,
      email,
      password: hashedPassword,
      role: 'user',
    });

    await this.usersRepository.save(user);

    return { message: 'User registered successfully' };
  }

  // ✅ LOGIN
  async login(email: string, password: string) {
    const user = await this.usersRepository.findOne({ where: { email } });

    if (!user) throw new UnauthorizedException('Invalid email');

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new UnauthorizedException('Invalid password');

    const payload = { userId: user.id, email: user.email, role: user.role };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  // ✅ Admin: list all users (no password)
  async findAllUsers() {
    return this.usersRepository.find({
      select: ['id', 'name', 'email', 'role'],
      order: { name: 'ASC' },
    });
  }

  // ✅ Admin: update a user's role
  async updateUserRole(id: number, role: 'user' | 'admin') {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    user.role = role;
    await this.usersRepository.save(user);

    return { message: 'Role updated ✅', userId: user.id, role: user.role };
  }

  // delete user 
  async deleteUser(id: number) {
  const user = await this.usersRepository.findOne({
    where: { id },
  });

  if (!user) {
    throw new NotFoundException('User not found');
  }

  await this.usersRepository.remove(user);

  return { message: 'User deleted successfully' };
}
}