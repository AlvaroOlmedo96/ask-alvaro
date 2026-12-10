/**
 * Ask Álvaro — agent tools.
 *
 * Declaraciones en formato Gemini functionDeclarations + ejecutores locales
 * sobre `knowledge.ts`. El modelo decide cuándo llamarlas; los datos siempre
 * salen del servidor (nunca del cliente).
 *
 * Types kept plain (no SDK) so this module is portable to the future MCP
 * server (Phase 2 — "un cerebro, dos interfaces").
 */
import type { LiveKnowledge } from "./live-data";
import {
  ASSISTANT,
  CONTACT,
  EXPERIENCE,
  EXPLORING,
  PROFILE,
  PROJECTS,
  SERVICES,
  SKILL_GROUPS,
  type Bilingual,
} from "./knowledge.ts";

export interface ToolParameterSchema {
  type: "OBJECT" | "STRING";
  properties?: Record<string, { type: "STRING"; description: string }>;
  description?: string;
}

export interface ToolDeclaration {
  name: string;
  description: string;
  parameters?: ToolParameterSchema;
}

export const TOOL_DECLARATIONS: ToolDeclaration[] = [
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
      type: "OBJECT",
      properties: {
        company: {
          type: "STRING",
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
      type: "OBJECT",
      properties: {
        id: {
          type: "STRING",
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

/** Baseline entries refreshed with live periods; curated notes are kept. */
function mergeExperience(
  live: LiveKnowledge | null,
): Array<{ company: string; period?: string; note?: Bilingual }> {
  if (!live?.experience?.length) return EXPERIENCE;
  const merged: Array<{ company: string; period?: string; note?: Bilingual }> =
    live.experience.map((e) => {
      const note = EXPERIENCE.find((b) => b.company === e.company)?.note;
      return { company: e.company, period: e.period, ...(note ? { note } : {}) };
    });
  const extras = EXPERIENCE.filter(
    (b) => !live.experience.some((e) => e.company === b.company),
  );
  return [...merged, ...extras];
}

/** Executes a tool call against the curated knowledge base, overridden
 *  with live portfolio data (ai-data.json) when available. */
export function executeTool(
  name: string,
  args: Record<string, unknown>,
  live: LiveKnowledge | null = null,
): Record<string, unknown> {
  switch (name) {
    case "get_profile":
      return {
        ...PROFILE,
        bio: live?.profile.bio ?? PROFILE.bio,
        availability: live?.profile.availability ?? PROFILE.availability,
      };

    case "get_experience": {
      const base = mergeExperience(live);
      const filter =
        typeof args.company === "string" ? args.company.toLowerCase() : undefined;
      const list = filter
        ? base.filter((e) => e.company.toLowerCase().includes(filter))
        : base;
      return list.length > 0 ? { experience: list } : { error: "unknown_company" };
    }

    case "get_project": {
      const projects = live?.projects ?? PROJECTS;
      const id = typeof args.id === "string" ? args.id.toLowerCase() : undefined;
      if (id) {
        const project = projects.find(
          (p) => p.id === id || p.name.toLowerCase().includes(id),
        );
        return project ? { project } : { error: "unknown_project" };
      }
      return { projects };
    }

    case "get_skills": {
      if (!live?.skills) return { groups: SKILL_GROUPS, exploring: EXPLORING };
      const coreGroup =
        SKILL_GROUPS.find((g) => g.group.en === "Core technologies") ?? SKILL_GROUPS[0];
      const core =
        live.skills.core.length > 0 ? live.skills.core : coreGroup.items;
      return {
        groups: [{ group: coreGroup.group, items: core }, ...live.skills.groups],
        exploring:
          live.skills.exploring.length > 0 ? live.skills.exploring : EXPLORING,
      };
    }

    case "get_services":
      return { services: live?.services ?? SERVICES };

    case "get_contact":
      return { ...CONTACT };

    case "get_assistant_info":
      return { ...ASSISTANT };

    default:
      return { error: "unknown_tool" };
  }
}