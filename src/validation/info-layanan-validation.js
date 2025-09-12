import Joi from "joi";

const insertInfoLayananValidation = Joi.object({
    judul_layanan: Joi.string().max(500).required(),
    deskripsi_layanan: Joi.string().required(),
    kategori_layanan: Joi.string().max(100).required()
});
const updateInfoLayananValidation = Joi.object({
    judul_layanan: Joi.string().max(500).required(),
    deskripsi_layanan: Joi.string().required(),
    kategori_layanan: Joi.string().max(100).required()
});
const searchInfoLayananValidation = Joi.object({
  page: Joi.number().min(1).default(1),
  size: Joi.number().min(1).max(100).default(10),
  search: Joi.string().allow('').optional() 
});


export {
    insertInfoLayananValidation,
    updateInfoLayananValidation,
    searchInfoLayananValidation
};
