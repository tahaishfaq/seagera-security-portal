import * as yup from "yup";

export const serviceReportCreateSchema = yup.object({
  customerId: yup.string().required(),
  bookingId: yup.string().nullable(),
  technicianId: yup.string().nullable(),
  serviceDate: yup.date().required(),
  systemType: yup.string().required(),
  checklistData: yup.object().required(),
  faultsFound: yup.string().nullable(),
  actionsPerformed: yup.string().required(),
  partsReplaced: yup.string().nullable(),
  technicianNotes: yup.string().nullable(),
  customerNotes: yup.string().nullable(),
  sendToCustomer: yup.boolean().default(false),
  storeOnly: yup.boolean().default(true),
});
