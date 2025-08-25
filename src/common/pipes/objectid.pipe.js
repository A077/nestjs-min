import { BadRequestException, Injectable } from '@nestjs/common';
import { isValidObjectId } from 'mongoose';

/**
 * Pipe to validate MongoDB ObjectId route params.
 * Throws 400 Bad Request if the value isn't a valid ObjectId.
 */
@Injectable()
export class ParseObjectIdPipe {
  transform(value) {
    if (!isValidObjectId(value)) {
      throw new BadRequestException('Invalid id format');
    }
    return value;
  }
}
