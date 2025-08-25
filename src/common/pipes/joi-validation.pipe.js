import { BadRequestException, Injectable } from '@nestjs/common';
import Joi from 'joi';

/**
 * A reusable pipe that validates incoming values (body, params, query) using a Joi schema.
 * - Sanitizes/normalizes fields using Joi rules (e.g., trim, lowercase)
 * - Whitelists by default (strip unknown)
 */
@Injectable()
export class JoiValidationPipe {
  /**
   * @param {Joi.Schema} schema
   * @param {{ stripUnknown?: boolean, label?: string }} options
   */
  constructor(schema, options = {}) {
    this.schema = schema;
    this.options = { stripUnknown: true, ...options };
  }

  transform(value) {
    const { error, value: validated } = this.schema.validate(value, {
      abortEarly: false,
      convert: true,
      stripUnknown: this.options.stripUnknown,
    });

    if (error) {
      const messages = error.details?.map(d => d.message.replace(/\"/g, '"')) || [error.message];
      const label = this.options.label ? `${this.options.label}: ` : '';
      throw new BadRequestException(messages.map(m => label + m));
    }

    return validated;
  }
}
