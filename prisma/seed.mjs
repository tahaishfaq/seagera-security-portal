/* eslint-disable no-console */
import "dotenv/config";
import { addDays, subDays } from "date-fns";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "./generated/client/client.ts";

function getDatabaseUrl() {
  const raw = process.env.DATABASE_URL;
  const url =
    typeof raw === "string"
      ? raw.trim()
      : raw != null && typeof raw === "object" && "url" in raw && typeof raw.url === "string"
        ? raw.url.trim()
        : "";
  if (!url) {
    throw new Error(
      "DATABASE_URL must be set to a PostgreSQL connection string (see .env.example).",
    );
  }
  return url;
}

const poolConfig = {
  connectionString: getDatabaseUrl(),
  max: 10,
  ssl:
    process.env.DATABASE_SSL_REJECT_UNAUTHORIZED === "false"
      ? { rejectUnauthorized: false }
      : undefined,
};

const adapter = new PrismaPg(poolConfig);
const prisma = new PrismaClient({ adapter });

const DEMO_PASSWORD = "Password123!";

async function hashPassword(plain) {
  return bcrypt.hash(plain, 12);
}

async function wipe() {
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.ticketReply.deleteMany();
  await prisma.ticketInternalNote.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.serviceReport.deleteMany();
  await prisma.document.deleteMany();
  await prisma.inboxMessage.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.communicationTimeline.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.customerContact.deleteMany();
  await prisma.user.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.verificationToken.deleteMany();
}

function d(isoDate) {
  return new Date(isoDate);
}

function checklistSample(faults = false) {
  return {
    alarmPanelChecked: true,
    cameraSystemChecked: true,
    batteryStatusChecked: true,
    communicationTested: true,
    signalTested: true,
    sensorsChecked: true,
    faultsFound: faults,
  };
}

async function main() {
  console.log("Seeding Seagera Security Portal demo data…");
  await wipe();
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  const admin = await prisma.user.create({
    data: {
      name: "Anna Andersson",
      email: "admin@seagera.test",
      passwordHash,
      role: "ADMIN",
      status: "ACTIVE",
      locale: "en",
    },
  });

  const technician = await prisma.user.create({
    data: {
      name: "Erik Eriksson",
      email: "technician@seagera.test",
      passwordHash,
      role: "TECHNICIAN",
      status: "ACTIVE",
      locale: "sv",
    },
  });

  const customersData = [
    {
      customerNumber: "CUST-0001",
      companyName: "Nordic Retail AB",
      contactPerson: "Lars Nilsson",
      email: "lars.nilsson@nordicretail.se",
      phone: "+46 8 123 45 01",
      address: "Drottninggatan 42",
      city: "Stockholm",
      postalCode: "111 51",
      systemType: "ALARM_AND_CAMERA",
      monitoringCenterCustomerNumber: "MC-77821",
      monitoringCenterPartner: "Verisure",
      patrolCompany: "Securitas",
      status: "ACTIVE",
      lastServiceDate: d("2025-11-20"),
      nextServiceDate: d("2026-05-20"),
      serviceIntervalMonths: 6,
      internalNotes: "Stort butikslarm, kameraövervakning i lagerdel.",
      createdById: admin.id,
    },
    {
      customerNumber: "CUST-0002",
      companyName: "Stockholm Lager & Logistik",
      contactPerson: "Maria Svensson",
      email: "maria.svensson@sthlmlager.se",
      phone: "+46 8 765 43 02",
      address: "Industrigatan 5",
      city: "Spånga",
      postalCode: "163 53",
      systemType: "CAMERA",
      monitoringCenterCustomerNumber: "MC-44102",
      monitoringCenterPartner: "Sector Alarm",
      patrolCompany: null,
      status: "ACTIVE",
      lastServiceDate: d("2026-01-10"),
      nextServiceDate: d("2026-07-10"),
      serviceIntervalMonths: 6,
      internalNotes: "Fokus på kameradörrar och lastkaj.",
      createdById: admin.id,
    },
    {
      customerNumber: "CUST-0003",
      companyName: "Svea Kontor AB",
      contactPerson: "Johan Berg",
      email: "johan.berg@sveakontor.se",
      phone: "+46 8 555 12 03",
      address: "Birger Jarlsgatan 15",
      city: "Stockholm",
      postalCode: "114 34",
      systemType: "ALARM",
      monitoringCenterCustomerNumber: "MC-22091",
      monitoringCenterPartner: "Verisure",
      patrolCompany: "Larmtjänst AB",
      status: "ACTIVE",
      lastServiceDate: d("2025-09-05"),
      nextServiceDate: d("2026-03-05"),
      serviceIntervalMonths: 6,
      internalNotes: "Portal-kund för demo.",
      createdById: admin.id,
    },
    {
      customerNumber: "CUST-0004",
      companyName: "Malmö Kamera & Larmkund",
      contactPerson: "Fatima Al-Hassan",
      email: "fatima@malmolarm.se",
      phone: "+46 40 987 65 04",
      address: "Storgatan 88",
      city: "Malmö",
      postalCode: "211 45",
      systemType: "ALARM_AND_CAMERA",
      monitoringCenterCustomerNumber: null,
      monitoringCenterPartner: null,
      patrolCompany: "Patrol Syd",
      status: "SUSPENDED",
      lastServiceDate: d("2025-06-01"),
      nextServiceDate: null,
      serviceIntervalMonths: 12,
      internalNotes: "Avtal pausat i avvaktan på beslut.",
      createdById: admin.id,
    },
    {
      customerNumber: "CUST-0005",
      companyName: "Göteborg Fastighet Service",
      contactPerson: "Anders Holm",
      email: "anders.holm@gbgfaste.se",
      phone: "+46 31 444 22 05",
      address: "Avenyn 3",
      city: "Göteborg",
      postalCode: "411 38",
      systemType: "ALARM",
      monitoringCenterCustomerNumber: "MC-99301",
      monitoringCenterPartner: "Sector Alarm",
      patrolCompany: null,
      status: "ACTIVE",
      lastServiceDate: d("2026-02-01"),
      nextServiceDate: d("2026-08-01"),
      serviceIntervalMonths: 6,
      internalNotes: "Flera fastigheter under samma avtal.",
      createdById: admin.id,
    },
  ];

  const customers = [];
  for (const row of customersData) {
    customers.push(await prisma.customer.create({ data: row }));
  }

  const cByNum = Object.fromEntries(customers.map((c) => [c.customerNumber, c]));

  const portalCustomer = cByNum["CUST-0003"];

  await prisma.user.create({
    data: {
      name: "Sara Svensson",
      email: "customer@seagera.test",
      passwordHash,
      role: "CUSTOMER",
      status: "ACTIVE",
      customerId: portalCustomer.id,
      locale: "sv",
    },
  });

  await prisma.customerContact.createMany({
    data: [
      {
        customerId: cByNum["CUST-0001"].id,
        name: "Lars Nilsson",
        email: "lars.nilsson@nordicretail.se",
        phone: "+46 8 123 45 01",
        roleTitle: "Driftchef",
        isPrimary: true,
      },
      {
        customerId: cByNum["CUST-0001"].id,
        name: "Elin Forsberg",
        email: "elin.forsberg@nordicretail.se",
        phone: "+46 70 111 22 33",
        roleTitle: "Säkerhet",
        isPrimary: false,
      },
      {
        customerId: cByNum["CUST-0003"].id,
        name: "Johan Berg",
        email: "johan.berg@sveakontor.se",
        phone: "+46 8 555 12 03",
        roleTitle: "VD",
        isPrimary: true,
      },
    ],
  });

  const leadsData = [
    {
      companyName: "Uppsala Bio AB",
      contactPerson: "Peter Lund",
      email: "peter@uppsalabio.se",
      phone: "+46 18 22 11 00",
      address: "Sjukhusgatan 2",
      source: "WEBSITE",
      note: "Intresserad av passagesystem.",
      followUpDate: addDays(new Date(), 3),
      status: "NEW",
    },
    {
      companyName: "Växjö Industrihall",
      contactPerson: "Karin Månsson",
      email: "karin@vaxjoindustri.se",
      phone: "+46 470 55 66 77",
      address: "Verkstadsvägen 12",
      source: "PHONE",
      note: "Ringde angående kamera i hall.",
      followUpDate: subDays(new Date(), 1),
      status: "CONTACTED",
    },
    {
      companyName: "Helsingborg Hamn Logistik",
      contactPerson: "Oskar Pettersson",
      email: "oskar@hbglogistik.se",
      phone: "+46 42 88 99 00",
      address: "Hamnpiren 4",
      source: "EMAIL",
      note: "Begär offert larm + kamera.",
      followUpDate: addDays(new Date(), 7),
      status: "INTERESTED",
    },
    {
      companyName: "Örebro Kontorshotell",
      contactPerson: "Lisa Hansson",
      email: "lisa@orebrokontor.se",
      phone: "+46 19 33 44 55",
      address: "Järnvägsgatan 9",
      source: "MANUAL",
      note: "Möte bokat på plats.",
      followUpDate: addDays(new Date(), 10),
      status: "MEETING_BOOKED",
    },
    {
      companyName: "Linköping Tech Park",
      contactPerson: "Niklas Åberg",
      email: "niklas@lkptech.se",
      phone: "+46 13 20 30 40",
      address: "Mjärdevi Center",
      source: "DRIVING",
      note: "Besök efter tips från befintlig kund.",
      followUpDate: subDays(new Date(), 5),
      status: "OFFER_SENT",
    },
    {
      companyName: "Umeå Retail Hub",
      contactPerson: "Sofia Nordin",
      email: "sofia@umearetail.se",
      phone: "+46 90 12 34 56",
      address: "Storgatan 1",
      source: "WEBSITE",
      note: "Vill ha snabb installation.",
      followUpDate: subDays(new Date(), 14),
      status: "WON",
      convertedCustomerId: cByNum["CUST-0002"].id,
    },
    {
      companyName: "Karlstad Lager 7",
      contactPerson: "Henrik Vik",
      email: "henrik@karlstad7.se",
      phone: "+46 54 77 88 99",
      address: "Lagervägen 7",
      source: "EMAIL",
      note: "Pris för högt — avvaktar.",
      followUpDate: null,
      status: "LOST",
    },
    {
      companyName: "Spam Marketing Ltd",
      contactPerson: "Unknown",
      email: "spam@example.com",
      phone: null,
      address: null,
      source: "EMAIL",
      note: "GDPR — ej kontakta.",
      followUpDate: null,
      status: "DO_NOT_CONTACT",
    },
  ];

  const leads = [];
  for (const row of leadsData) {
    leads.push(
      await prisma.lead.create({
        data: { ...row, createdById: admin.id },
      }),
    );
  }

  const ticketSubjects = [
    "Alarm notification after closing hours",
    "Camera offline in warehouse",
    "Service visit request",
    "Patrol report received",
    "Need update on installation booking",
    "False alarm troubleshooting",
    "Access card not working",
    "Monthly test report",
    "Battery low warning on panel",
    "Integration request — monitoring center",
  ];

  const tickets = [];
  for (let i = 0; i < 10; i++) {
    const num = String(i + 1).padStart(4, "0");
    const cust = customers[i % customers.length];
    const lead = i < 3 ? leads[i] : null;
    tickets.push(
      await prisma.ticket.create({
        data: {
          ticketNumber: `TCK-${num}`,
          customerId: cust.id,
          leadId: lead?.id ?? null,
          subject: ticketSubjects[i],
          description: `Beskrivning för ärende ${num}. Kund: ${cust.companyName}.`,
          source: i % 2 === 0 ? "PORTAL" : "ADMIN",
          priority: ["LOW", "MEDIUM", "HIGH", "URGENT"][i % 4],
          status: [
            "NEW",
            "OPEN",
            "WAITING_FOR_CUSTOMER",
            "ASSIGNED_TO_TECHNICIAN",
            "ESCALATED_TO_ADMIN",
            "RESOLVED",
            "CLOSED",
            "OPEN",
            "NEW",
            "ASSIGNED_TO_TECHNICIAN",
          ][i],
          assignedToId: i % 3 === 0 ? technician.id : null,
          createdById: admin.id,
        },
      }),
    );
  }

  const bookingTypes = [
    "NEW_CUSTOMER_PRESENTATION",
    "INSTALLATION",
    "SERVICE_VISIT",
    "MAINTENANCE",
    "MEETING",
    "EMERGENCY_VISIT",
    "FOLLOW_UP",
    "SERVICE_VISIT",
  ];

  const bookings = [];
  for (let i = 0; i < 8; i++) {
    const num = String(i + 1).padStart(4, "0");
    const day = addDays(new Date(), i - 2);
    bookings.push(
      await prisma.booking.create({
        data: {
          bookingNumber: `BOOK-${num}`,
          customerId: customers[i % customers.length].id,
          leadId: i === 0 ? leads[0].id : null,
          relatedTicketId: i < 4 ? tickets[i].id : null,
          bookingType: bookingTypes[i],
          date: day,
          startTime: "08:00",
          endTime: "10:30",
          assignedTechnicianId: technician.id,
          address: `${customers[i % customers.length].address}, ${customers[i % customers.length].city}`,
          notes: i === 5 ? "Akut — kund rapporterat strömavbrott." : "Standardbesök.",
          status: i < 2 ? "CONFIRMED" : i < 6 ? "SCHEDULED" : "COMPLETED",
          createdById: admin.id,
        },
      }),
    );
  }

  const reports = [];
  for (let i = 0; i < 5; i++) {
    const num = String(i + 1).padStart(4, "0");
    const cust = customers[i];
    reports.push(
      await prisma.serviceReport.create({
        data: {
          reportNumber: `SRV-${num}`,
          customerId: cust.id,
          bookingId: bookings[i]?.id ?? null,
          technicianId: technician.id,
          serviceDate: subDays(new Date(), 10 + i * 3),
          systemType: cust.systemType,
          checklistData: checklistSample(i === 2),
          faultsFound: i === 2 ? "Sensor dörr B2 slarvigt monterad." : null,
          actionsPerformed:
            i === 2
              ? "Åtdragning, omkalibrering, funktionstest OK."
              : "Rutinkontroll enligt checklista. Allt grönt.",
          partsReplaced: i === 1 ? "Backup-batteri 12V 7Ah" : null,
          technicianNotes: "Utfört enligt rutin.",
          customerNotes: i === 0 ? "Tack för snabb återkoppling!" : null,
          sendToCustomer: i < 2,
          storeOnly: i >= 2,
          status: i < 2 ? "COMPLETED" : "STORED_ONLY",
        },
      }),
    );
  }

  const docTypes = [
    "CONTRACT",
    "SIGNED_CONTRACT",
    "OFFER",
    "SERVICE_REPORT",
    "INSTALLATION_REGISTRATION",
    "MONITORING_CENTER_PDF",
    "PATROL_EMAIL",
    "MANUAL_PDF",
    "CUSTOMER_UPLOAD",
    "EMAIL_ATTACHMENT",
  ];

  for (let i = 0; i < 10; i++) {
    await prisma.document.create({
      data: {
        customerId: customers[i % customers.length].id,
        title: `Dokument ${i + 1} — ${customers[i % customers.length].companyName}`,
        type: docTypes[i],
        visibility: i % 3 === 0 ? "CUSTOMER_VISIBLE" : "INTERNAL_ONLY",
        fileUrl: `https://example.com/placeholder/${i + 1}.pdf`,
        relatedTicketId: i < 5 ? tickets[i].id : null,
        relatedBookingId: i < 3 ? bookings[i].id : null,
        relatedServiceReportId: i < 4 ? reports[i % reports.length].id : null,
        createdById: admin.id,
      },
    });
  }

  const mailboxes = [
    "INFO",
    "SUPPORT",
    "VOICEMAIL",
    "PATROL_REPORTS",
    "MONITORING_CENTER",
    "PERSONAL",
    "INFO",
    "SUPPORT",
  ];

  for (let i = 0; i < 8; i++) {
    await prisma.inboxMessage.create({
      data: {
        mailbox: mailboxes[i],
        fromEmail: `avsändare${i + 1}@example.se`,
        fromName: `Avsändare ${i + 1}`,
        toEmail:
          mailboxes[i] === "INFO"
            ? "info@seagera.test"
            : "support@seagera.test",
        subject:
          i === 0
            ? "Fråga om serviceavtal"
            : i === 3
              ? "Ronderingsrapport bifogad"
              : `Meddelande ${i + 1}`,
        body: "Detta är demo-innehåll för inkorgen (placeholder).",
        status: i < 2 ? "UNREAD" : "READ",
        customerId: i < 4 ? customers[i].id : null,
        leadId: i === 1 ? leads[1].id : null,
        ticketId: i === 2 ? tickets[0].id : null,
        receivedAt: subDays(new Date(), i),
      },
    });
  }

  const contractRows = [
    {
      customerId: cByNum["CUST-0001"].id,
      leadId: null,
      title: "Larm- och kameraavtal 2026",
      status: "SENT",
    },
    {
      customerId: cByNum["CUST-0003"].id,
      leadId: null,
      title: "Serviceavtal kontor",
      status: "VIEWED",
    },
    {
      customerId: null,
      leadId: leads[2].id,
      title: "Offert passagesystem",
      status: "DRAFT",
    },
  ];

  for (const row of contractRows) {
    await prisma.contract.create({
      data: {
        ...row,
        contentHtml: "<p>Avtalstext (placeholder)</p>",
        createdById: admin.id,
      },
    });
  }

  const timelineRows = [
    {
      customerId: portalCustomer.id,
      type: "TICKET_CREATED",
      title: "Nytt ärende registrerat",
      description: "Portalärende skapat (demo).",
    },
    {
      customerId: portalCustomer.id,
      type: "BOOKING_CREATED",
      title: "Bokning skapad",
      description: "Servicebesök planerat.",
    },
    {
      customerId: cByNum["CUST-0001"].id,
      type: "SERVICE_REPORT_CREATED",
      title: "Servicerapport",
      description: "Rapport arkiverad.",
    },
    {
      customerId: cByNum["CUST-0001"].id,
      type: "DOCUMENT_UPLOADED",
      title: "Dokument uppladdat",
      description: "Kontrakt uppladdat (demo).",
    },
    {
      leadId: leads[0].id,
      type: "NOTE_ADDED",
      title: "Lead-notering",
      description: "Följ upp nästa vecka.",
    },
    {
      ticketId: tickets[0].id,
      type: "TICKET_REPLIED",
      title: "Svar på ärende",
      description: "Tekniker svarade kund.",
    },
  ];

  for (const row of timelineRows) {
    await prisma.communicationTimeline.create({
      data: {
        ...row,
        createdById: admin.id,
      },
    });
  }

  const notifBodies = [
    "Nytt ärende tilldelat dig.",
    "Bokning imorgon 08:00.",
    "Lead kräver uppföljning.",
    "Servicerapport väntar signering.",
    "Inlägg i inkorgen — oläst.",
  ];

  for (let i = 0; i < 5; i++) {
    await prisma.notification.create({
      data: {
        userId: admin.id,
        title: `Admin-notis ${i + 1}`,
        body: notifBodies[i % notifBodies.length],
        type: "INFO",
      },
    });
  }
  for (let i = 0; i < 3; i++) {
    await prisma.notification.create({
      data: {
        userId: technician.id,
        title: `Tekniker-notis ${i + 1}`,
        body: "Du har ett nytt uppdrag (demo).",
        type: "ASSIGNMENT",
      },
    });
  }

  const customerUser = await prisma.user.findFirstOrThrow({
    where: { email: "customer@seagera.test" },
  });
  for (let i = 0; i < 2; i++) {
    await prisma.notification.create({
      data: {
        userId: customerUser.id,
        title: i === 0 ? "Ditt ärende har uppdaterats" : "Kommande besök",
        body: "Demo-notifikation till kundportal.",
        type: "PORTAL",
      },
    });
  }

  await prisma.ticketReply.create({
    data: {
      ticketId: tickets[0].id,
      authorId: technician.id,
      body: "Hej, vi har kontrollerat loggen och allt ser normalt ut efter 22:00.",
      visibility: "PUBLIC",
      replyAs: "TECHNICIAN",
    },
  });

  await prisma.ticketReply.create({
    data: {
      ticketId: tickets[0].id,
      authorId: admin.id,
      body: "Intern: eskalera till leverantör om det upprepas.",
      visibility: "INTERNAL",
      replyAs: "ADMIN",
    },
  });

  await prisma.ticketInternalNote.create({
    data: {
      ticketId: tickets[1].id,
      authorId: admin.id,
      note: "Kund har historik av falsklarm — kontrollera sensorzon 4.",
    },
  });

  await prisma.auditLog.createMany({
    data: [
      {
        userId: admin.id,
        action: "SEED",
        entityType: "database",
        entityId: "seed",
        metadata: { version: 1 },
      },
    ],
  });

  console.log("Seed complete.");
  console.log("  Admin:       admin@seagera.test       / Password123!");
  console.log("  Technician:  technician@seagera.test  / Password123!");
  console.log("  Customer:    customer@seagera.test    / Password123!  (Svea Kontor AB)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
