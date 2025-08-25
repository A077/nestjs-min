import { Injectable } from '@nestjs/common';
import Joi from 'joi';
import { JoiValidationPipe } from './joi-validation.pipe';

/**
 * Validates a MongoDB ObjectId formatted string using Joi (24 hex chars)
 */
@Injectable()
export class JoiObjectIdPipe extends JoiValidationPipe {
  constructor() {
    super(Joi.string().hex().length(24).required().messages({
      'string.length': 'id must be a 24-character hex string',
      'string.hex': 'id must be a hex string',
      'any.required': 'id is required',
      'string.base': 'id must be a string',
    }), { label: 'id' });
  }
}
