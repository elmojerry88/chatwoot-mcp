import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../../src/constants.js";
import * as addAgentModule from "../../../src/tools/teams/add-new-agent-to-team/index.js";
import * as createTeamModule from "../../../src/tools/teams/create-a-team/index.js";
import * as deleteAgentModule from "../../../src/tools/teams/delete-agent-in-team/index.js";
import * as deleteTeamModule from "../../../src/tools/teams/delete-a-team/index.js";
import * as getTeamModule from "../../../src/tools/teams/get-details-of-a-single-team/index.js";
import * as getMembersModule from "../../../src/tools/teams/get-team-members/index.js";
import * as listTeamsModule from "../../../src/tools/teams/list-all-teams/index.js";
import * as updateTeamModule from "../../../src/tools/teams/update-a-team/index.js";
import * as updateMembersModule from "../../../src/tools/teams/update-agents-in-team/index.js";

const mocks = vi.hoisted(() => ({
  getClient: vi.fn(),
  GET: vi.fn(),
  POST: vi.fn(),
  PATCH: vi.fn(),
  DELETE: vi.fn(),
}));

vi.mock("../../../src/services/chatwoot-client.js", () => ({ getClient: mocks.getClient }));

type ToolResult = { content: Array<{ type: "text"; text: string }>; structuredContent?: Record<string, unknown> };
type ToolHandler = (input: Record<string, unknown>) => Promise<ToolResult>;

const json = ResponseFormat.JSON;
const success = {
  data: { id: 8, name: "Support", payload: [{ id: 3 }] },
  error: undefined,
  response: new Response(null, { status: 200 }),
};

describe("teams tools", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.GET.mockResolvedValue(success);
    mocks.POST.mockResolvedValue(success);
    mocks.PATCH.mockResolvedValue(success);
    mocks.DELETE.mockResolvedValue({
      data: undefined,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    mocks.getClient.mockReturnValue({
      GET: mocks.GET,
      POST: mocks.POST,
      PATCH: mocks.PATCH,
      DELETE: mocks.DELETE,
    });
  });

  it.each([
    { module: listTeamsModule, name: "listTeams", method: "GET", route: "/api/v1/accounts/{account_id}/teams", input: { account_id: 4, response_format: json }, options: { params: { path: { account_id: 4 } } } },
    { module: createTeamModule, name: "createTeam", method: "POST", route: "/api/v1/accounts/{account_id}/teams", input: { account_id: 4, name: "Support", response_format: json }, options: { params: { path: { account_id: 4 } }, body: { name: "Support" } } },
    { module: getTeamModule, name: "getTeam", method: "GET", route: "/api/v1/accounts/{account_id}/teams/{team_id}", input: { account_id: 4, team_id: 8, response_format: json }, options: { params: { path: { account_id: 4, team_id: 8 } } } },
    { module: updateTeamModule, name: "updateTeam", method: "PATCH", route: "/api/v1/accounts/{account_id}/teams/{team_id}", input: { account_id: 4, team_id: 8, name: "Support", response_format: json }, options: { params: { path: { account_id: 4, team_id: 8 } }, body: { name: "Support" } } },
    { module: deleteTeamModule, name: "deleteTeam", method: "DELETE", route: "/api/v1/accounts/{account_id}/teams/{team_id}", input: { account_id: 4, team_id: 8, response_format: json }, options: { params: { path: { account_id: 4, team_id: 8 } } } },
    { module: getMembersModule, name: "getTeamMembers", method: "GET", route: "/api/v1/accounts/{account_id}/teams/{team_id}/team_members", input: { account_id: 4, team_id: 8, response_format: json }, options: { params: { path: { account_id: 4, team_id: 8 } } } },
    { module: addAgentModule, name: "addAgentToTeam", method: "POST", route: "/api/v1/accounts/{account_id}/teams/{team_id}/team_members", input: { account_id: 4, team_id: 8, user_ids: [12], response_format: json }, options: { params: { path: { account_id: 4, team_id: 8 } }, body: { user_ids: [12] } } },
    { module: updateMembersModule, name: "updateTeamMembers", method: "PATCH", route: "/api/v1/accounts/{account_id}/teams/{team_id}/team_members", input: { account_id: 4, team_id: 8, user_ids: [12], response_format: json }, options: { params: { path: { account_id: 4, team_id: 8 } }, body: { user_ids: [12] } } },
    { module: deleteAgentModule, name: "removeAgentFromTeam", method: "DELETE", route: "/api/v1/accounts/{account_id}/teams/{team_id}/team_members", input: { account_id: 4, team_id: 8, user_ids: [12], response_format: json }, options: { params: { path: { account_id: 4, team_id: 8 } }, body: { user_ids: [12] } } },
  ])("$name calls $method $route with the documented input", async ({ module, name, method, route, input, options }) => {
    const handler = (module as unknown as Record<string, unknown>)[name];
    expect(typeof handler).toBe("function");
    if (typeof handler !== "function") return;

    const result = await (handler as ToolHandler)(input);
    const request = mocks[method as keyof typeof mocks];
    expect(request).toHaveBeenCalledWith(route, options);
    expect(result.content[0]?.type).toBe("text");
    expect(result.structuredContent).toBeDefined();
  });
});
