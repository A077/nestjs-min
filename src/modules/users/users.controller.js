import { Body, Controller, Dependencies, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { UsersService } from './users.service';
import { JoiValidationPipe } from '../../common/pipes/joi-validation.pipe';
import { JoiObjectIdPipe } from '../../common/pipes/joi-objectid.pipe';
import { createUserSchema } from './dto/create-user.schema';
import { updateUserSchema } from './dto/update-user.schema';

@Controller('users')
@Dependencies(UsersService)
export class UsersController {
  constructor(usersService) {
    this.usersService = usersService;
  }

  @Post()
  create(@Body(new JoiValidationPipe(createUserSchema)) body) {
    return this.usersService.create(body);
  }

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', new JoiObjectIdPipe()) id) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', new JoiObjectIdPipe()) id, @Body(new JoiValidationPipe(updateUserSchema)) body) {
    return this.usersService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', new JoiObjectIdPipe()) id) {
    return this.usersService.remove(id);
  }
}
