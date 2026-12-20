import { findMicrodataRecipe } from "./microdata.ts";

function equal(actual: unknown, expected: unknown): void {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

// Exercise the real handler without starting a server or making network requests.
let handler: (req: Request) => Response | Promise<Response>;
const originalServe = Deno.serve;
Deno.serve = ((callback: typeof handler) => { handler = callback; }) as typeof Deno.serve;
try {
  await import("./index.ts");
} finally {
  Deno.serve = originalServe;
}

async function importHtml(
  html: string,
  url = "https://recipes.example/soup",
) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (() => Promise.resolve(new Response(html, {
    headers: { "content-type": "text/html" },
  }))) as typeof fetch;
  try {
    const response = await handler(new Request("https://edge.example/import-recipe", {
      method: "POST",
      body: JSON.stringify({ url }),
    }));
    equal(response.status, 200);
    return await response.json();
  } finally {
    globalThis.fetch = originalFetch;
  }
}

const microdata = `
<span itemprop="name">Outside</span><li itemprop="recipeIngredient">Outside ingredient</li>
<div itemscope itemtype="https://schema.org/Recipe">
  <meta itemprop="name" content="Vellutata&nbsp;porri e patate">
  <meta itemprop="description" content="Una zuppa &amp; verdure">
  <span itemprop="recipeYield"> 3 </span>
  <meta itemprop="prepTime" content="PT30M"><time itemprop="cookTime" datetime="PT1H5M">65 min</time>
  <img itemprop="image" src="/soup.jpg">
  <div itemprop="author" itemscope itemtype="https://schema.org/Person"><span itemprop="name">Author</span></div>
  <div itemscope itemtype="https://schema.org/Recipe"><meta itemprop="name" content="Other recipe"><li itemprop="recipeIngredient">Other ingredient</li></div>
  <ul><li itemprop="recipeIngredient"><span>250</span><span> grammi</span><span> porro</span></li>
  <li itemprop="recipeIngredient"><span>1/2</span><span> dado</span><span> vegetale</span></li></ul>
  <div itemprop="recipeInstructions" itemscope itemtype="https://schema.org/HowToSection">
    <h5 itemprop="name">Preparazione</h5>
    <div itemprop="itemListElement" itemscope itemtype="https://schema.org/HowToStep"><meta itemprop="name" content="Truncated..."><span itemprop="text">Tritare <strong>10 sec.</strong><br>Cuocere a 100&deg;C.</span></div>
    <div itemprop="itemListElement" itemscope itemtype="https://schema.org/HowToSection"><h5 itemprop="name">Nested</h5>
      <div itemprop="itemListElement" itemscope itemtype="https://schema.org/HowToStep"><span itemprop="text">Frullare.</span></div>
    </div>
  </div>
  <div itemprop="recipeInstructions" itemscope itemtype="https://schema.org/HowToSection"><h5 itemprop="name">Servire</h5>
    <div itemprop="itemListElement" itemscope itemtype="https://schema.org/HowToStep"><span itemprop="text">Aggiungere olio.</span></div>
  </div>
</div><div itemscope itemtype="https://schema.org/Recipe"><span itemprop="name">Second recipe</span></div>`;

Deno.test("Microdata builds the existing draft, preserving ingredients and nested steps", async () => {
  const result = await importHtml(microdata);
  equal(result.jsonLdCount, 0);
  equal(result.hasRecipe, true);
  equal(result.draft, {
    title: "Vellutata porri e patate", description: "Una zuppa & verdure", servings: "3",
    prepMinutes: 30, cookMinutes: 65,
    ingredients: ["250 grammi porro", "1/2 dado vegetale"],
    steps: ["Tritare 10 sec. Cuocere a 100°C.", "Frullare.", "Aggiungere olio."],
    sourceUrl: "https://recipes.example/soup", imageUrl: "https://recipes.example/soup.jpg",
  });
});

Deno.test("JSON-LD Recipe takes precedence, including graph and array types", async () => {
  const recipe = { "@type": ["Thing", "Recipe"], name: "JSON soup", recipeYield: "4 bowls",
    prepTime: "PT10M", cookTime: "PT20M", recipeIngredient: ["200 g potatoes"],
    recipeInstructions: [{ "@type": "HowToSection", itemListElement: [{ "@type": "HowToStep", text: "Cook." }] }],
    image: { contentUrl: "https://recipes.example/json.jpg" } };
  const result = await importHtml(`<script type="application/ld+json">${JSON.stringify({ "@graph": [recipe] })}</script>${microdata}`);
  equal(result.jsonLdCount, 1);
  equal(result.draft, { title: "JSON soup", yield: "4 bowls", prepMinutes: 10, cookMinutes: 20,
    ingredients: ["200 g potatoes"], steps: ["Cook."], sourceUrl: "https://recipes.example/soup",
    imageUrl: "https://recipes.example/json.jpg" });
});

Deno.test("Invalid or non-Recipe JSON-LD allows Microdata fallback", async () => {
  for (const content of ["invalid json", '{"@type":"WebPage"}']) {
    const result = await importHtml(`<script type="application/ld+json">${content}</script>${microdata}`);
    equal(result.jsonLdCount, 1);
    equal(result.draft.title, "Vellutata porri e patate");
  }
});

Deno.test("No Recipe preserves the existing empty result", async () => {
  const result = await importHtml('<div itemscope itemtype="https://schema.org/Article"><span itemprop="name">Article</span></div>');
  equal(result.hasRecipe, false);
  equal(result.draft, undefined);
});

Deno.test("HTTP types, multi-property values, single ingredients and plain instructions", async () => {
  const result = await importHtml(`<div itemscope itemtype="http://schema.org/Thing http://schema.org/Recipe">
    <span itemprop="name description">Soup &amp; bread</span><li itemprop="recipeIngredient">Salt</li>
    <p itemprop="recipeInstructions">Mix <em>well</em>.</p><data itemprop="recipeYield" value="2">two</data></div>`);
  equal(result.draft.title, "Soup & bread");
  equal(result.draft.description, "Soup & bread");
  equal(result.draft.servings, "2");
  equal(result.draft.ingredients, ["Salt"]);
  equal(result.draft.steps, ["Mix well."]);
});

Deno.test("Nested scopes do not leak into parent text or properties", () => {
  const recipe = findMicrodataRecipe(`<div itemscope itemtype="https://schema.org/Recipe">
    <p itemprop="description">Soup <span itemscope itemtype="https://schema.org/Person"><span itemprop="name">Private author</span></span> today</p>
    <div itemscope itemtype="https://schema.org/Thing"><span itemprop="recipeIngredient">Unrelated</span></div>
    <meta itemprop="totalTime" content="PT30M"></div>`, "https://recipes.example/");
  equal(recipe?.description, "Soup today");
  equal(recipe?.recipeIngredient, undefined);
  equal(recipe?.totalTime, "PT30M");
});

Deno.test("Instagram caption produces a reviewable recipe draft", async () => {
  const caption = `TOFU CROCCANTE
INGREDIENTI
200 g tofu
1 cucchiaio olio
PROCEDIMENTO
Taglia il tofu a cubetti.
Cuoci fino a doratura.
#tofu`;

  const html = `<meta property="og:description" content="${caption.replaceAll("\n", "&#10;")}">`;

  const result = await importHtml(
    html,
    "https://www.instagram.com/reel/Ddj0Vwfti3L/",
  );

  equal(result.hasRecipe, false);
  equal(result.draft?.title, "TOFU CROCCANTE");
  equal(result.draft?.ingredients, [
    "200 g tofu",
    "1 cucchiaio olio",
  ]);
  equal(result.draft?.steps, [
    "Taglia il tofu a cubetti.",
    "Cuoci fino a doratura.",
  ]);
  equal(result.draft?.confidence, "partial");
  equal(result.draft?.originalCaption, caption);

  if (!Array.isArray(result.draft?.warnings)) {
    throw new Error("Instagram draft must include warnings");
  }
});
