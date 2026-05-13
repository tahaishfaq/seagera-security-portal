import { prisma } from "@/lib/prisma";

const listSelect = {
  id: true,
  companyName: true,
  contactPerson: true,
  email: true,
  phone: true,
  source: true,
  status: true,
  followUpDate: true,
  updatedAt: true,
  convertedCustomerId: true,
};

export async function listAdminLeads() {
  return prisma.lead.findMany({
    orderBy: { updatedAt: "desc" },
    take: 500,
    select: listSelect,
  });
}

/**
 * @param {string} id
 */
export async function getAdminLeadById(id) {
  return prisma.lead.findUnique({
    where: { id },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      convertedCustomer: {
        select: { id: true, customerNumber: true, companyName: true },
      },
      _count: {
        select: { tickets: true, bookings: true, contracts: true },
      },
    },
  });
}
