import { Parser } from "htmlparser2";
import { parseElitigationUrl } from "./citationEngine";
export function extractCaseName(html: string, neutral: string): string | null {
  let title = "";
  let inTitle = false;
  let depth = 0; // open tags inside the current .HN-CaseName, itself included
  const names: string[] = [];
  const parser = new Parser({
    onopentag(tag, { class: classes = "" }) {
      if (tag === "title") inTitle = true;
      if (depth) {
        depth++;
        if (tag === "br") names[names.length - 1] += " ";
      } else if (classes.split(/\s+/).includes("HN-CaseName")) {
        depth = 1;
        names.push("");
      }
    },
    ontext(text) {
      if (inTitle) title += text;
      if (depth) names[names.length - 1] += text;
    },
    onclosetag(tag) {
      if (tag === "title") inTitle = false;
      if (depth) depth--;
    },
  });
  parser.end(html);
  const expected = parseElitigationUrl(neutral);
  const actual = parseElitigationUrl(title.trim());
  if (
    !expected ||
    !actual ||
    JSON.stringify(expected) !== JSON.stringify(actual)
  )
    return null;
  return (
    names
      .map((name) => name.replace(/\s+/g, " ").trim())
      .find(
        (name) =>
          name.length > 2 && name.length < 1000 && !parseElitigationUrl(name),
      ) || null
  );
}
