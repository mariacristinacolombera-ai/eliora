import { parse, type DefaultTreeAdapterMap } from "npm:parse5@7.3.0";

type Node = DefaultTreeAdapterMap["node"];
type Element = DefaultTreeAdapterMap["element"];

function attr(node: Element, name: string): string | undefined {
  return node.attrs.find((attribute) => attribute.name === name)?.value;
}

function isElement(node: Node): node is Element {
  return "tagName" in node;
}

function children(node: Node): Node[] {
  return "childNodes" in node ? node.childNodes : [];
}

// Preserve inline text while separating blocks and ignoring unrelated nested items.
function text(node: Node): string {
  if (node.nodeName === "#text") return (node as DefaultTreeAdapterMap["textNode"]).value;
  if (isElement(node)) {
    if (attr(node, "itemscope") !== undefined || ["script", "style", "template"].includes(node.tagName)) return "";
    const value = children(node).map(text).join("");
    return ["br", "p", "div", "li"].includes(node.tagName) ? ` ${value} ` : value;
  }
  return children(node).map(text).join("");
}

function scalar(node: Element, baseUrl: string): string {
  const urlAttribute = ["img", "audio", "video", "source", "iframe", "embed", "track"].includes(node.tagName)
    ? "src"
    : ["a", "area", "link"].includes(node.tagName) ? "href" : node.tagName === "object" ? "data" : undefined;
  if (urlAttribute) {
    const value = attr(node, urlAttribute);
    if (!value) return "";
    try { return new URL(value, baseUrl).href; } catch { return value; }
  }
  const value = node.tagName === "meta" ? attr(node, "content")
    : node.tagName === "time" ? attr(node, "datetime")
    : ["data", "meter"].includes(node.tagName) ? attr(node, "value") : undefined;
  return (value ?? text(node)).replace(/\s+/g, " ").trim();
}

function readItem(scope: Element, baseUrl: string): Record<string, unknown> {
  const values = new Map<string, unknown[]>();
  function visit(node: Node): void {
    if (!isElement(node)) return;
    const properties = (attr(node, "itemprop") ?? "").split(/\s+/).filter(Boolean);
    const nested = attr(node, "itemscope") !== undefined;
    if (properties.length) {
      const value = nested ? readItem(node, baseUrl) : scalar(node, baseUrl);
      for (const property of properties) {
        const list = values.get(property) ?? [];
        list.push(value);
        values.set(property, list);
      }
    }
    if (!nested) children(node).forEach(visit);
  }
  children(scope).forEach(visit);
  const types = (attr(scope, "itemtype") ?? "").split(/\s+/)
    .map((type) => type.replace(/^https?:\/\/schema\.org\//, ""));
  const result: Record<string, unknown> = { "@type": types.length === 1 ? types[0] : types };
  for (const [property, list] of values) {
    // The existing draft builder expects lists for ingredients and instructions.
    result[property] = ["recipeIngredient", "recipeInstructions", "itemListElement"].includes(property) || list.length > 1
      ? list : list[0];
  }
  return result;
}

export function findMicrodataRecipe(html: string, baseUrl: string): Record<string, unknown> | undefined {
  const document = parse(html);
  function find(node: Node): Record<string, unknown> | undefined {
    if (isElement(node) && attr(node, "itemscope") !== undefined &&
      (attr(node, "itemtype") ?? "").split(/\s+/).some((type) => /^https?:\/\/schema\.org\/Recipe$/.test(type))) {
      return readItem(node, baseUrl);
    }
    for (const child of children(node)) {
      const recipe = find(child);
      if (recipe) return recipe;
    }
    return undefined;
  }
  return find(document);
}
