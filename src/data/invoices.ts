export interface Invoice {
    id: string;
    tenantId: string;
    customerName: string;
    totalCents: number;
    paidCents: number;
    currency: string;
    status: "paid" | "unpaid" | "partially_paid";
}

export const invoices: Invoice[] = [
    {
        id: "INV-101",
        tenantId: "ORG-001",
        customerName: "Sample Business A",
        totalCents: 600000,
        paidCents: 100000,
        currency: "AUD",
        status: "partially_paid"
    },
    {
        id: "INV-102",
        tenantId: "ORG-001",
        customerName: "Sample Business B",
        totalCents: 250000,
        paidCents: 250000,
        currency: "AUD",
        status: "paid"
    },
    {
        id: "INV-103",
        tenantId: "ORG-002",
        customerName: "Sample Business C",
        totalCents: 800000,
        paidCents: 0,
        currency: "AUD",
        status: "unpaid"
    }
];