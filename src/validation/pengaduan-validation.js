import Joi from "joi";

const insertPengaduanValidation = Joi.object({
    no_rm: Joi.string()
        .pattern(/^\d{6}$/)
        .required()
        .messages({
            'string.pattern.base': 'no_rm harus terdiri dari 6 digit angka',
            'string.empty': 'no_rm tidak boleh kosong',
            'any.required': 'no_rm wajib diisi'
        }),
    keluhan: Joi.string()
        .required()
        .messages({
            'string.empty': 'Keluhan tidak boleh kosong',
            'any.required': 'Keluhan wajib diisi'
        })
});

export {
    insertPengaduanValidation
};
