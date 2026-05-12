import * as yup from "yup";

export const leadCreateSchema = yup.object({
  companyName: yup.string().required(),
  contactPerson: yup.string().required(),
  email: yup.string().email().required(),
  phone: yup.string().nullable(),
  address: yup.string().nullable(),
  source: yup.string().required(),
  note: yup.string().nullable(),
  photoUrl: yup.string().url().nullable(),
  followUpDate: yup.date().nullable(),
  status: yup.string().required(),
});
