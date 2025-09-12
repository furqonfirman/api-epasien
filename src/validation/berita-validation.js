import Joi from "joi";

const beritaValidation = Joi.object({
    judul: Joi.string().max(500).required(),
    deskripsi: Joi.string().required(),
    penulis: Joi.string().max(100).required(),
    kategori: Joi.string().max(50).optional()
});
const updateBeritaValidation = Joi.object({
    judul: Joi.string().max(500).required(),
    deskripsi: Joi.string().required(),
    penulis: Joi.string().max(100).required(),
    kategori: Joi.string().max(50).optional()
});
const searchBeritaValidation = Joi.object({
  page: Joi.number().min(1).default(1),
  size: Joi.number().min(1).max(100).default(10),
  search: Joi.string().allow('').optional() 
});


export {
    beritaValidation,
    updateBeritaValidation,
    searchBeritaValidation
};
