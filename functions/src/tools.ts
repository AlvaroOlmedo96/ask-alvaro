/**
 * Ask Álvaro — agent tools.
 *
 * Declaraciones en formato `functionDeclarations` de Gemini + ejecutores
 * locales sobre `knowledge.ts`. El modelo decide cuándo llamarlas; los datos
 * siempre salen del servidor (nunca del cliente).
 */
import { Type, type FunctionDeclaration, type Part } from "@google/genai";
import {
  ASSISTANT,
  CONTACT,
  EXPERIENCE,
  EXPLORING,
  PROFILE,
  PROJECTS,
  SERVICES,
  SKILL_GROUPS,
} from "./knowledge";

export const TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: "get_profile",
    description:
      "Get Álvaro's professional identity: name, role, location, education, bio and availability.",
  },
  {
    name: "get_experience",
    description:
      "Get the companies Álvaro has worked with, with public periods and one-line public notes. Optional `company` filter.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        company: {
          type: Type.STRING,
          description: "Optional company name to filter (e.g. 'Sngular', 'BME').",
        },
      },
    },
  },
  {
    name: "get_project",
    description:
      "Get projects: public ones with URL and stack; NDA ones with their public description only. Optional `id` filter (e.g. 'bolitxe').",
    parameters: {
      type: Type.OBJECT,
      properties: {
        id: {
          type: Type.STRING,
          description: "Optional project id to fetch a single project.",
        },
      },
    },
  },
  {
    name: "get_skills",
    description: "Get all skill groups, their items and what Álvaro is currently exploring.",
  },
  {
    name: "get_services",
    description: "Get the list of professional services Álvaro offers.",
  },
  {
    name: "get_contact",
    description:
      "Get contact and profile links: portfolio, LinkedIn, GitHub, npm and this assistant's repository.",
  },
  {
    name: "get_assistant_info",
    description:
      "Get information about this assistant itself: what it is, the model and the stack it is built with.",
  },
];

/** Executes a tool call against the curated knowledge base. */
export function executeTool(
  name: string,
  args: Record<string, unknown>,
): Record<string, unknown> {
  switch (name) {
    case "get_profile":
      return { ...PROFILE };

    case "get_experience": {
      const filter =
        typeof args.company === "string" ? args.company.toLowerCase() : undefined;
      const list = filter
        ? EXPERIENCE.filter((e) => e.company.toLowerCase().includes(filter))
        : EXPERIENCE;
      return list.length > 0 ? { experience: list } : { error: "unknown_company" };
    }

    case "get_project": {
      const id = typeof args.id === "string" ? args.id.toLowerCase() : undefined;
      if (id) {
        const project = PROJECTS.find(
          (p) => p.id === id || p.name.toLowerCase().includes(id),
        );
        return project ? { project } : { error: "unknown_project" };
      }
      return { projects: PROJECTS };
    }

    case "get_skills":
      return { groups: SKILL_GROUPS, exploring: EXPLORING };

    case "get_services":
      return { services: SERVICES };

    case "get_contact":
      return { ...CONTACT };

    case "get_assistant_info":
      return { ...ASSISTANT };

    default:
      return { error: "unknown_tool" };
  }
}

/** Maps streamed function-call parts to their functionResponse parts. */
export function buildFunctionResponses(calls: Part[]): Part[] {
  return calls
    .filter((p): p is Part & { functionCall: { name?: string; args?: object } } =>
      Boolean(p.functionCall),
    )
    .map((p) => ({
      functionResponse: {
        name: p.functionCall.name ?? "unknown",
        response: executeTool(
          p.functionCall.name ?? "unknown",
          (p.functionCall.args ?? {}) as Record<string, unknown>,
        ),
      },
    }));
}