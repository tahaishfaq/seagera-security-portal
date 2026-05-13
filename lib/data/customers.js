import { prisma } from "@/lib/prisma";

const customerListSelect = {
  id: true,
  customerNumber: true,
  companyName: true,
  status: true,
  city: true,
  email: true,
};

export async function listAdminCustomers() {
  return prisma.customer.findMany({
    orderBy: { companyName: "asc" },
    take: 500,
    select: customerListSelect,
  });
}

/**
 * Full customer row for admin detail + API.
 * @param {string} id
 */
export async function getAdminCustomerById(id) {
  return prisma.customer.findUnique({
    where: { id },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      contacts: {
        orderBy: [{ isPrimary: "desc" }, { name: "asc" }],
        take: 50,
      },
      _count: {
        select: {
          tickets: true,
          bookings: true,
          serviceReports: true,
          documents: true,
          contracts: true,
        },
      },
    },
  });
}
