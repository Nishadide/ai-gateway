import { describe, it, expect } from "vitest";

import { GetInvoiceStatusTool } from "../src/tools/invoice-status.tool";

import type {
    ToolContext
} from "../src/interfaces/tool.interface";

describe("GetInvoiceStatusTool", () => {

    const tool = new GetInvoiceStatusTool();

    const context: ToolContext = {
        userId: "USER-001",
        tenantId: "ORG-001",
        permissions: ["invoice:read"]
    };

    it("should return a partially paid status", async () => {

        const result = await tool.execute(
            { invoiceId: "INV-101" },
            context
        );

        expect(result).toEqual({
            invoiceId: "INV-101",
            status: "partially_paid"
        });
    });

    it("should return a paid status", async () => {

        const result = await tool.execute(
            { invoiceId: "INV-102" },
            context
        );

        expect(result).toEqual({
            invoiceId: "INV-102",
            status: "paid"
        });
    });

    it("should reject cross-tenant access", async () => {

        await expect(
            tool.execute(
                { invoiceId: "INV-103" },
                context
            )
        ).rejects.toThrow("Invoice not found");
    });

    it("should reject missing permissions", async () => {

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
});