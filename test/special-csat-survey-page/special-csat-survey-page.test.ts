import { beforeEach, describe, expect, it, vi } from "vitest";

const { getClientApiClientMock } = vi.hoisted(() => ({
  getClientApiClientMock: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClientApiClient: getClientApiClientMock,
}));

const loadSurveyPageTool = () =>
  import("../../src/tools/special-csat-survey-page/index.js").catch(() => null);

describe("CSAT survey page tool", () => {
  beforeEach(() => {
    getClientApiClientMock.mockReset();
  });

  it("requests the public V1 survey route and returns response metadata without assuming a body", async () => {
    const tools = await loadSurveyPageTool();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const response = new Response(null, { status: 200 });
    Object.defineProperty(response, "url", {
      value: "https://chatwoot.example.test/survey/responses/81",
    });
    const get = vi.fn().mockResolvedValue({
      data: undefined,
      error: undefined,
      response,
    });
    getClientApiClientMock.mockReturnValue({ GET: get });

    const result = await tools.getCsatSurveyPage({
      conversation_uuid: 81,
      response_format: "json",
    });

    expect(get).toHaveBeenCalledWith("/survey/responses/{conversation_uuid}", {
      params: { path: { conversation_uuid: 81 } },
    });
    expect(result.structuredContent).toEqual({
      conversation_uuid: 81,
      status: 200,
      survey_url: "https://chatwoot.example.test/survey/responses/81",
    });
    expect(result.content[0]?.text).toContain("survey/responses/81");
  });

  it("requires an integer conversation_uuid and rejects undeclared inputs", async () => {
    const tools = await loadSurveyPageTool();
    expect(tools).not.toBeNull();
    if (!tools) return;

    expect(() =>
      tools.GetCsatSurveyPageSchema.parse({ conversation_uuid: "81" })
    ).toThrow();
    expect(() =>
      tools.GetCsatSurveyPageSchema.parse({ conversation_uuid: 81, account_id: 9 })
    ).toThrow();
  });

  it("formats a mocked non-success response without interpreting an undocumented response body", async () => {
    const tools = await loadSurveyPageTool();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const get = vi.fn().mockResolvedValue({
      data: undefined,
      error: { description: "Not found" },
      response: new Response(null, { status: 404 }),
    });
    getClientApiClientMock.mockReturnValue({ GET: get });

    const result = await tools.getCsatSurveyPage({
      conversation_uuid: 81,
      response_format: "markdown",
    });

    expect(result.content[0]?.text).toContain("Resource not found");
    expect(result.structuredContent).toBeUndefined();
  });
});
