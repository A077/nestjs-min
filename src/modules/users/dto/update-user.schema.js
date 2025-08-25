import Joi from 'joi';

export const updateUserSchema = Joi.object({
  name: Joi.string().trim().min(1).messages({
    'string.base': 'name must be a string',
    'string.empty': 'name must be a non-empty string',
  }),
  email: Joi.string().trim().lowercase().email().messages({
    'string.base': 'email must be a string',
    'string.email': 'email must be a valid email string',
    'string.empty': 'email must be a valid email string',
  }),
})
  .or('name', 'email')
  .messages({ 'object.missing': 'At least one of name or email must be provided' });
