import { describe, it, expect } from "vitest";
import { GetInvoiceBalanceTool } from "../src/tools/invoice-balance.tool";
import type { ToolContext } from "../src/interfaces/tool.interface";

describe("GetInvoiceBalanceTool", () => {

    const tool = new GetInvoiceBalanceTool();

    const context: ToolContext = {
        userId: "USER-001",
        tenantId: "ORG-001",
        permissions: ["invoice:read"]
    };

    it("should return the outstanding invoice balance", async () => {

        const result = await tool.execute(
            { invoiceId: "INV-101" },
            context
        );

   expect(result).toEqual({
    invoiceId: "INV-101",
    outstandingCents: 500000,
    outstandingAmount: expect.stringMatching(
        /^AUD\s5,000\.00$/
    ),
    currency: "AUD"
});
    });

    it("should return zero for a fully paid invoice", async () => {

        const result = await tool.execute(
            { invoiceId: "INV-102" },
            context
        );

       expect(result).toEqual({
    invoiceId: "INV-102",
    outstandingCents: 0,
    outstandingAmount: expect.stringMatching(
        /^AUD\s0\.00$/
    ),
    currency: "AUD"
});
    });

    it("should reject access to another tenant's invoice", async () => {

        await expect(
            tool.execute(
                { invoiceId: "INV-103" },
                context
            )
        ).rejects.toThrow("Invoice not found");
    });

    it("should reject users without read permission", async () => {

        await expect(
            tool.execute(
                { invoiceId: "INV-101" },
                { ...context, permissions: [] }
            )
        ).rejects.toThrow("Forbidden");
    });

    it("should reject invalid arguments", async () => {

        await expect(
            tool.execute(
                { invoiceId: 123 },
                context
            )
        ).rejects.toThrow("Invalid invoice ID");
    });

    it("should reject nonexistent invoices", async () => {

        await expect(
            tool.execute(
                { invoiceId: "INV-999" },
                context
            )
        ).rejects.toThrow("Invoice not found");
    });
});