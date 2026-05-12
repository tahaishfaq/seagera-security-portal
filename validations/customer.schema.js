import * as yup from "yup";

export const customerCreateSchema = yup.object({
  companyName: yup.string().required(),
  contactPerson: yup.string().required(),
  email: yup.string().email().required(),
  phone: yup.string().required(),
});

export const customerUpdateSchema = customerCreateSchema;
