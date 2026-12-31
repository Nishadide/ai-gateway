import { invoices } from "../data/invoices";

import type {
    Tool,
    ToolContext
} from "../interfaces/tool.interface";

export class GetInvoiceBalanceTool implements Tool {

    readonly definition = {
        name: "getInvoiceBalance",
        description: "Retrieve the outstanding balance of an invoice",

        parameters: {
            type: "object",
            properties: {
                invoiceId: {
                    type: "string",
                    description: "Unique invoice identifier"
                }
            },
            required: ["invoiceId"]
        }
    };

    async execute(
        args: unknown,
        context: ToolContext,
        signal?: AbortSignal
    ): Promise<unknown> {

        // 1. Check cancellation
        signal?.throwIfAborted();

        // 2. Check permission
        if (!context.permissions.includes("invoice:read")) {
            throw new Error("Forbidden");
        }

        // 3. Validate model-generated arguments
        if (
            typeof args !== "object" ||
            args === null ||
            !("invoiceId" in args) ||
            typeof args.invoiceId !== "string" ||
            !args.invoiceId.trim()
        ) {
            throw new Error("Invalid invoice ID");
        }

        const invoiceId = args.invoiceId.trim();

        // 4. Enforce tenant isolation
        const invoice = invoices.find(
            item =>
                item.id === invoiceId &&
                item.tenantId === context.tenantId
        );

        if (!invoice) {
            throw new Error("Invoice not found");
        }

        // 5. Perform deterministic calculation
        const outstandingCents =
            invoice.totalCents - invoice.paidCents;

        // 6. Return only required information
       return {
    invoiceId: invoice.id,
    outstandingCents,
    outstandingAmount: new Intl.NumberFormat("en-AU", {
        style: "currency",
        currency: invoice.currency,
        currencyDisplay: "code"
    }).format(outstandingCents / 100),
    currency: invoice.currency
};
    }
}