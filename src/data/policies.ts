export interface PolicyDocument {
    id: string;
    title: string;
    content: string;
    category: string;
}

export const policies: PolicyDocument[] = [
    {
        id: "DOC-001",
        title: "Expense Policy",
        content: "Office equipment costing more than $200 requires manager approval.",
        category: "expenses"
    },
    {
        id: "DOC-002",
        title: "Travel Policy",
        content: "Employees can claim up to $250 per night for domestic accommodation.",
        category: "travel"
    },
    {
        id: "DOC-003",
        title: "Leave Policy",
        content: "Employees receive 20 days of annual leave per year.",
        category: "hr"
    },
    {
        id: "DOC-004",
        title: "Payment Policy",
        content: "Invoices above $5,000 require additional approval.",
        category: "payments"
    },
    {
        id: "DOC-005",
        title: "IT Security Policy",
        content: "Employees must immediately reset compromised passwords.",
        category: "security"
    }
];