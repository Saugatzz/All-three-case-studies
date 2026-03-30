import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../Entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepo: Repository<User>,
  ) {}

  async create(username: string, email: string, password: string): Promise<User> {
    const existing = await this.usersRepo.findOne({ where: [{ email }, { username }] });
    if (existing) throw new ConflictException('Username or email already taken');

    const hashed = await bcrypt.hash(password, 10);
    const user = this.usersRepo.create({ username, email, password: hashed });
    return this.usersRepo.save(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepo.findOne({ where: { email } });
  }

  async findById(id: number): Promise<User | null> {
    return this.usersRepo.findOne({ where: { id } });
  }

  // Updated findAll to include post count
  async findAll(): Promise<User[]> {
    return this.usersRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.posts', 'post')
      .loadRelationCountAndMap('user.postCount', 'user.posts') // <-- adds postCount
      .select(['user.id', 'user.username', 'user.email', 'user.role'])
      .getMany();
  }
  async deleteUser(id: number): Promise<{ message: string }> {
  const user = await this.usersRepo.findOne({ where: { id } });
  if (!user) throw new NotFoundException('User not found');

  await this.usersRepo.remove(user);
  return { message: 'User deleted successfully' };
}
}