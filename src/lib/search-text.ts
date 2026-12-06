import { normalize } from "./normalize";

// Folded text keeps, for each folded character, its index in the original,
// so a match found in folded text can be highlighted in the original.
export interface Folded {
  text: string;
  folded: string;
  map: number[];
}

export function fold(text: string): Folded {
  let folded = "";
  const map: number[] = [];
  for (let i = 0; i < text.length; i++) {
    for (const char of normalize(text[i])) {
      folded += char;
      map.push(i);
    }
  }
  return { text, folded, map };
}

// The query must already be normalized.
export function find({ folded, map }: Folded, query: string): [number, number] | null {
  const at = folded.indexOf(query);
  if (at === -1) return null;
  return [map[at], map[at + query.length - 1] + 1];
}

export function mark(text: string): HTMLElement {
  const element = document.createElement("mark");
  element.textContent = text;
  return element;
}

// The text with the match highlighted, or the text alone without a match.
export function highlight(text: string, match: [number, number] | null): (string | Node)[] {
  if (!match) return [text];
  return [text.slice(0, match[0]), mark(text.slice(...match)), text.slice(match[1])];
}

// Shows the match with some context, cut on word boundaries.
const CONTEXT = 60;
export function snippet(text: string, [start, end]: [number, number]): (string | Node)[] {
  let from = Math.max(0, start - CONTEXT);
  let to = Math.min(text.length, end + CONTEXT);
  const space = text.indexOf(" ", from);
  if (from > 0 && space !== -1 && space < start) from = space + 1;
  const lastSpace = text.lastIndexOf(" ", to);
  if (to < text.length && lastSpace > end) to = lastSpace;
  return [
    from > 0 ? "…" : "",
    text.slice(from, start),
    mark(text.slice(start, end)),
    text.slice(end, to),
    to < text.length ? "…" : "",
  ];
}
