import { Injectable, NotFoundException, Dependencies } from '@nestjs/common';
import { isValidObjectId } from 'mongoose';
import { UsersRepository } from './users.repository';

@Injectable()
@Dependencies(UsersRepository)
export class UsersService {
  constructor(usersRepository) {
    /** @type {UsersRepository} */
    this.usersRepository = usersRepository;
  }

  async create(data) {
    return this.usersRepository.create(data);
  }

  async findAll() {
    return this.usersRepository.findAll();
  }

  async findOne(id) {
    if (!isValidObjectId(id)) throw new NotFoundException('User not found');
    const user = await this.usersRepository.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async update(id, data) {
    if (!isValidObjectId(id)) throw new NotFoundException('User not found');
    const updated = await this.usersRepository.updateById(id, data);
    if (!updated) throw new NotFoundException('User not found');
    return updated;
  }

  async remove(id) {
    if (!isValidObjectId(id)) throw new NotFoundException('User not found');
    const res = await this.usersRepository.deleteById(id);
    if (!res) throw new NotFoundException('User not found');
    return { deleted: true };
  }
}
