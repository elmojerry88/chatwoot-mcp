import { sanitizeToolResult } from "../services/output-safety.js";

type ToolResult = {
  content?: Array<{ type?: string; text?: string }>;
  isError?: boolean;
  [key: string]: unknown;
};

export function withMcpErrorFlag<Callback extends (...args: any[]) => ToolResult | Promise<ToolResult>>(
  handler: Callback
): Callback {
  const wrapped = async (...args: Parameters<Callback>): Promise<ToolResult> => {
    try {
      const result = sanitizeToolResult(await handler(...args));
      if (result.isError) return result;
      const hasErrorText = result.content?.some(
        (item) => item.type === "text" && /^Error:/i.test(item.text ?? "")
      );
      return hasErrorText ? { ...result, isError: true } : result;
    } catch {
      return sanitizeToolResult({
        content: [{ type: "text", text: "Error: Tool execution failed." }],
        isError: true,
      });
    }
  };
  return wrapped as Callback;
}
