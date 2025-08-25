import Joi from 'joi';

export const createUserSchema = Joi.object({
    name: Joi.string().trim().min(1).required().messages({
    'string.base': 'name must be a string',
    'string.empty': 'name must be a non-empty string',
    'any.required': 'name is required',
    }),
    // tlds: { allow: false } will allow emails domains with any custom Top-Level Domains
    email: Joi.string().trim().lowercase().email({ tlds: { allow: false } }).required().messages({
    'string.base': 'email must be a string',
    'string.email': 'email must be a valid email string',
    'string.empty': 'email must be a valid email string',
    'any.required': 'email is required',
}),
}).required();
