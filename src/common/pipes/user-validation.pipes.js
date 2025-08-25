import { BadRequestException, Injectable } from '@nestjs/common';

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function isValidEmail(v) {
  if (typeof v !== 'string') return false;
  // Simple email pattern; sufficient for basic validation without dependencies
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(v.trim());
}

/**
 * Validates body for creating a User: requires name and email as non-empty strings, email format.
 */
@Injectable()
export class CreateUserValidationPipe {
  transform(value) {
    const errors = [];
    if (!value || typeof value !== 'object') {
      throw new BadRequestException('Request body must be a JSON object');
    }
    const { name, email, ...rest } = value;

    if (!isNonEmptyString(name)) {
      errors.push('name must be a non-empty string');
    }
    if (!isNonEmptyString(email) || !isValidEmail(email)) {
      errors.push('email must be a valid email string');
    }

    if (errors.length) {
      throw new BadRequestException(errors);
    }

    // Optionally strip unknown fields (whitelist behavior)
    return { name: String(name).trim(), email: String(email).trim().toLowerCase() };
  }
}

/**
 * Validates body for updating a User: name/email are optional but if present must be correct types.
 */
@Injectable()
export class UpdateUserValidationPipe {
  transform(value) {
    if (!value || typeof value !== 'object') {
      throw new BadRequestException('Request body must be a JSON object');
    }

    const out = {};
    const errors = [];

    if ('name' in value) {
      if (!isNonEmptyString(value.name)) {
        errors.push('name must be a non-empty string');
      } else {
        out.name = String(value.name).trim();
      }
    }

    if ('email' in value) {
      if (!isNonEmptyString(value.email) || !isValidEmail(value.email)) {
        errors.push('email must be a valid email string');
      } else {
        out.email = String(value.email).trim().toLowerCase();
      }
    }

    if (!('name' in value) && !('email' in value)) {
      errors.push('At least one of name or email must be provided');
    }

    if (errors.length) {
      throw new BadRequestException(errors);
    }

    return out;
  }
}
