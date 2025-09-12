import Joi from "joi";

const loginPasienValidation = Joi.object({
  no_rm: Joi.string()
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      'string.pattern.base': 'Nomor rekam medis tidak valid harus terdiri dari 6 digit angka',
      'string.empty': 'Nomor rekam medis wajib diisi',
    }),
  no_ktp: Joi.string()
    .pattern(/^\d{16}$/)
    .required()
    .messages({
      'string.pattern.base': 'Nomor KTP tidak valid harus terdiri dari 16 digit angka!',
      'string.empty': 'Nomor KTP wajib diisi',
    }),
});

const getKartuPasienValidation = Joi.string()
  .pattern(/^\d+$/)   // hanya angka
  .required();

const getPasienValidation = Joi.string().max(100).required();

export {
    loginPasienValidation,
    getKartuPasienValidation
}