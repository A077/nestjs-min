import { Injectable, Dependencies } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';

// Responsible for all persistence (DB/Mongoose) details for Users
// Service layer should depend on this repository instead of the Mongoose Model directly
@Injectable()
@Dependencies(getModelToken('User'))
export class UsersRepository {
  constructor(userModel) {
    this.userModel = userModel;
  }

  async create(data) {
    const created = new this.userModel(data);
    return created.save();
  }

  async findAll() {
    return this.userModel.find().lean();
  }

  async findById(id) {
    return this.userModel.findById(id).lean();
  }

  async updateById(id, data) {
    return this.userModel
      .findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true, context: 'query' })
      .lean();
  }

  async deleteById(id) {
    return this.userModel.findByIdAndDelete(id).lean();
  }
}
