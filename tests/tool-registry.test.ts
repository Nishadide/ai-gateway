import { describe, it, expect } from "vitest";
import { ToolRegistry } from "../src/tools/tool.registry";
import { GetInvoiceBalanceTool } from "../src/tools/invoice-balance.tool";

describe("ToolRegistry", () => {

    it("should register and retrieve a tool", () => {

        const registry = new ToolRegistry();
        const tool = new GetInvoiceBalanceTool();

        registry.register(tool);

        expect(
            registry.get("getInvoiceBalance")
        ).toBe(tool);
    });

    it("should reject unknown tools", () => {

        const registry = new ToolRegistry();

        expect(() =>
            registry.get("deleteInvoice")
        ).toThrow("Unknown tool");
    });

    it("should reject duplicate tool registrations", () => {

        const registry = new ToolRegistry();

        registry.register(new GetInvoiceBalanceTool());

        expect(() =>
            registry.register(new GetInvoiceBalanceTool())
        ).toThrow("Tool already registered");
    });

    it("should return registered tool definitions", () => {

        const registry = new ToolRegistry();
        const tool = new GetInvoiceBalanceTool();

        registry.register(tool);

        expect(
            registry.getDefinitions()
        ).toEqual([tool.definition]);
    });

    it("should return an empty list when no tools are registered", () => {

        const registry = new ToolRegistry();

        expect(
            registry.getDefinitions()
        ).toEqual([]);
    });
});