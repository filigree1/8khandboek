import { promises as fs } from "fs";
import path from "path";
import { CHAPTERS, PHASE_LABEL } from "@/content/chapters";

let cached: string | null = null;

/**
 * Lees alle 18 hoofdstuk-MDX bestanden en concateneer ze als plaintext
 * voor de chatbot system prompt. In-memory gecached per process.
 *
 * MDX directives blijven staan; Claude leest die prima als markdown.
 */
export async function loadHandboekContext(): Promise<string> {
  if (cached) return cached;

  const root = path.join(process.cwd(), "content", "chapters");
  const parts: string[] = [];

  for (const chapter of CHAPTERS) {
    const filePath = path.join(root, `${chapter.id}.mdx`);
    try {
      const body = await fs.readFile(filePath, "utf8");
      parts.push(
        [
          `\n\n===== HOOFDSTUK ${chapter.number}: ${chapter.title} =====`,
          `Fase: ${PHASE_LABEL[chapter.phase]}`,
          `Beschrijving: ${chapter.description}`,
          `${chapter.has_tool ? "Met interactieve tool." : ""}`,
          "",
          body,
        ].join("\n"),
      );
    } catch {
      // Hoofdstuk-bestand mist — skip stilletjes.
    }
  }

  cached = parts.join("\n");
  return cached;
}
