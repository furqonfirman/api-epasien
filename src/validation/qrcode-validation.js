import Joi from "joi";

const getQRValidation = Joi.string()
  .pattern(/^\d{6}$/)
  .required();

export {
  getQRValidation
};
