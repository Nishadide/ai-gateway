import { invoices } from "../data/invoices";

import type {
    Tool,
    ToolContext
} from "../interfaces/tool.interface";

export class GetInvoiceStatusTool implements Tool {

    readonly definition = {
        name: "getInvoiceStatus",
        description: "Retrieve the payment status of an invoice",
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

        signal?.throwIfAborted();

        if (!context.permissions.includes("invoice:read")) {
            throw new Error("Forbidden");
        }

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

const invoice = invoices.find(
    item =>
        item.id === invoiceId &&
        item.tenantId === context.tenantId
);
        

        if (!invoice) {
            throw new Error("Invoice not found");
        }

        return {
            invoiceId: invoice.id,
            status: invoice.status
        };

    
    }
}