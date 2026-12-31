import type {
    Tool,
    ToolContext
} from "../interfaces/tool.interface";

export class CalculateGSTTool implements Tool {

    readonly definition = {
        name: "calculateGST",
        description:
            "Calculate GST on a tax-exclusive amount using an explicit percentage rate",

        parameters: {
            type: "object",
            properties: {
                amountCents: {
                    type: "integer",
                    description:
                        "Tax-exclusive monetary amount in cents"
                },
                taxRatePercent: {
                    type: "number",
                    description:
                        "Tax percentage, for example 10 for 10 percent"
                }
            },
            required: [
                "amountCents",
                "taxRatePercent"
            ]
        }
    };

    async execute(
        args: unknown,
        _context: ToolContext,
        signal?: AbortSignal
    ): Promise<unknown> {

        signal?.throwIfAborted();

        // Validate arguments
        if (
            typeof args !== "object" ||
            args === null ||
            !("amountCents" in args) ||
            !("taxRatePercent" in args)
        ) {
            throw new Error("Invalid GST arguments");
        }

        const { amountCents, taxRatePercent } = args;

        // Validate monetary amount
        if (
            typeof amountCents !== "number" ||
            !Number.isSafeInteger(amountCents) ||
            amountCents < 0
        ) {
            throw new Error("Invalid monetary amount");
        }

        // Validate the supplied rate
        if (
            typeof taxRatePercent !== "number" ||
            !Number.isFinite(taxRatePercent) ||
            taxRatePercent < 0 ||
            taxRatePercent > 100
        ) {
            throw new Error("Invalid tax rate");
        }

        // Calculate GST
        const gstCents = Math.round(
            amountCents * (taxRatePercent / 100)
        );

        const totalCents = amountCents + gstCents;

        if (!Number.isSafeInteger(totalCents)) {
            throw new Error("Calculated amount exceeds safe range");
        }

        return {
            amountCents,
            taxRatePercent,
            gstCents,
            totalCents
        };
    }
}