import type {
    Tool,
    ToolDefinition
} from "../interfaces/tool.interface";

export class ToolRegistry {

    private readonly tools = new Map<string, Tool>();

    register(tool: Tool): void {

        const name = tool.definition.name;

        if (this.tools.has(name)) {
            throw new Error("Tool already registered");
        }

        this.tools.set(name, tool);
    }

    get(name: string): Tool {

        const tool = this.tools.get(name);

        if (!tool) {
            throw new Error("Unknown tool");
        }

        return tool;
    }

    getDefinitions(): ToolDefinition[] {

        return Array.from(this.tools.values())
            .map(tool => tool.definition);
    }
}