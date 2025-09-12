import Joi from "joi";

const loginAdminValidation = Joi.object({
    USER_NAME: Joi.string().max(100).required(),
    PWD: Joi.string().max(100).required()
});

export{
    loginAdminValidation
}