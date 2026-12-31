import { describe, it, expect } from "vitest";

import { CalculateGSTTool } from "../src/tools/calculate-gst.tool";

import type {
    ToolContext
} from "../src/interfaces/tool.interface";

describe("CalculateGSTTool", () => {

    const tool = new CalculateGSTTool();

    const context: ToolContext = {
        userId: "USER-001",
        tenantId: "ORG-001",
        permissions: []
    };

    it("should calculate GST correctly", async () => {

        const result = await tool.execute(
            {
                amountCents: 100000,
                taxRatePercent: 10
            },
            context
        );

        expect(result).toEqual({
            amountCents: 100000,
            taxRatePercent: 10,
            gstCents: 10000,
            totalCents: 110000
        });
    });

    it("should support a zero tax rate", async () => {

        const result = await tool.execute(
            {
                amountCents: 100000,
                taxRatePercent: 0
            },
            context
        );

        expect(result).toMatchObject({
            gstCents: 0,
            totalCents: 100000
        });
    });

    it("should reject negative monetary amounts", async () => {

        await expect(
            tool.execute(
                {
                    amountCents: -1000,
                    taxRatePercent: 10
                },
                context
            )
        ).rejects.toThrow("Invalid monetary amount");
    });

    it("should reject invalid tax rates", async () => {

        await expect(
            tool.execute(
                {
                    amountCents: 100000,
                    taxRatePercent: -10
                },
                context
            )
        ).rejects.toThrow("Invalid tax rate");
    });

    it("should reject missing arguments", async () => {

        await expect(
            tool.execute({}, context)
        ).rejects.toThrow("Invalid GST arguments");
    });

    it("should round calculated GST to whole cents", async () => {

        const result = await tool.execute(
            {
                amountCents: 105,
                taxRatePercent: 10
            },
            context
        );

        expect(result).toMatchObject({
            gstCents: 11,
            totalCents: 116
        });
    });
});