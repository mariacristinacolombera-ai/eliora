import { parseInstagramRecipe } from "./instagram.ts";

function equal(actual: unknown, expected: unknown): void {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
    );
  }
}

Deno.test("Instagram caption uses first meaningful line as initial title candidate", () => {
  const caption = `
*CRESPELLE DI BRACCIO DI FERRO*

Testo introduttivo.

100 ml bevanda vegetale
70 g farina senza glutine
`;

  const result = parseInstagramRecipe(caption);

  equal(result?.title, "*CRESPELLE DI BRACCIO DI FERRO*");
});

Deno.test("Instagram recognizes explicit ingredient and procedure headings", () => {
  const caption = `
Tofu croccante in friggitrice ad aria

Una ricetta semplice e veloce.

INGREDIENTI
tofu · sale · olio extravergine di oliva · pepe · paprika dolce

PROCEDIMENTO
Taglia il tofu a cubetti.
Condisci con olio e spezie.
Cuoci in friggitrice ad aria.
`;

  const result = parseInstagramRecipe(caption);

  equal(result?.ingredientHeadingIndex, 2);
  equal(result?.procedureHeadingIndex, 4);
  equal(result?.ingredients, [
  "tofu",
  "sale",
  "olio extravergine di oliva",
  "pepe",
  "paprika dolce",
]);

    equal(result?.steps, [
  "Taglia il tofu a cubetti.",
  "Condisci con olio e spezie.",
  "Cuoci in friggitrice ad aria.",
]);
});

Deno.test("Instagram stops procedure before notes and hashtags", () => {
  const caption = `
Tofu croccante

INGREDIENTI
200 g tofu
olio · paprika

PROCEDIMENTO
Taglia il tofu a cubetti.
Cuoci in friggitrice ad aria.

NOTE:
Puoi usare le spezie che preferisci.

#tofu #ricettefacili
`;

  const result = parseInstagramRecipe(caption);

  equal(result?.ingredients, [
    "200 g tofu",
    "olio",
    "paprika",
  ]);

  equal(result?.steps, [
    "Taglia il tofu a cubetti.",
    "Cuoci in friggitrice ad aria.",
  ]);
});

Deno.test("Instagram extracts ingredients without explicit headings", () => {
  const caption = `
*CRESPELLE DI BRACCIO DI FERRO*

Noi siamo ancora nel pieno della settimana di Carnevale.
Ho trasformato degli spinaci in crespelle.

SALVA questo REEL per avere la ricetta.

100 ml bevanda vegetale
70 g farina senza glutine
50 g spinaci novelli crudi
3 albumi
un pizzico di sale

Frulla tutti gli ingredienti e cuoci le crespelle in padella.
Puoi consumare subito oppure conservare in frigo.

NOTE:
Gli spinaci possono essere sostituiti con barbabietola.

#ricettefacili
`;

  const result = parseInstagramRecipe(caption);

  equal(result?.ingredients, [
    "100 ml bevanda vegetale",
    "70 g farina senza glutine",
    "50 g spinaci novelli crudi",
    "3 albumi",
    "un pizzico di sale",
  ]);

  equal(result?.steps, [
    "Frulla tutti gli ingredienti e cuoci le crespelle in padella.",
    "Puoi consumare subito oppure conservare in frigo.",
  ]);
});

Deno.test("Instagram recognizes grouped ingredients", () => {
  const caption = `
📌INGREDIENTIx4

gnocchetti:
250 g carote cotte
80 g farina di ceci
250 g farina senza glutine
2 pizzichi di sale
1 filo di olio

fondente:
200 g porro
50 g latte vegetale
40 g mix pecorino e parmigiano

Cuoci le carote e schiacciale.
Unisci le farine e forma gli gnocchetti.
Prepara il fondente e condisci.

3 consigli da Food Organizer💡
1. Puoi preparare gli gnocchetti in anticipo.
2. Conserva in frigorifero.

#gnocchetti
`;

  const result = parseInstagramRecipe(caption);

  equal(result?.ingredients, [
    "250 g carote cotte",
    "80 g farina di ceci",
    "250 g farina senza glutine",
    "2 pizzichi di sale",
    "1 filo di olio",
    "200 g porro",
    "50 g latte vegetale",
    "40 g mix pecorino e parmigiano",
  ]);

  equal(result?.steps, [
    "Cuoci le carote e schiacciale.",
    "Unisci le farine e forma gli gnocchetti.",
    "Prepara il fondente e condisci.",
  ]);
});

Deno.test("Instagram warns when recipe content is missing", () => {
  const caption = `
Una ricetta buonissima da provare!

Seguimi per altre idee.
`;

  const result = parseInstagramRecipe(caption);

  equal(result?.confidence, "low");
  equal(result?.warnings, [
    "Non sono stati riconosciuti ingredienti.",
    "Non sono stati riconosciuti passaggi di preparazione.",
  ]);
  equal(result?.originalCaption, caption.trim());
});

Deno.test("Instagram flags potentially incomplete ingredient blocks", () => {
  const caption = `
*CRESPELLE DI VERDURE*

100 ml bevanda vegetale
70 g farina
50 g spinaci
sale quanto basta
3 albumi

Frulla tutti gli ingredienti.
Cuoci in padella.
`;

  const result = parseInstagramRecipe(caption);

  equal(result?.confidence, "partial");

  if (
  result?.steps.some((step) =>
    step.includes("sale quanto basta") ||
    step.includes("3 albumi")
  )
) {
  throw new Error(
    "Ingredient lines must not be imported as preparation steps",
  );
}

  if (!result?.warnings?.some((warning) =>
    warning.includes("ingredienti")
  )) {
    throw new Error(
      "Expected a warning about potentially missing ingredients",
    );
  }

  equal(result?.originalCaption, caption.trim());
});

Deno.test("Instagram recognizes preparation starting with Consiglio", () => {
  const caption = `
📌INGREDIENTIx4

gnocchetti:
250 g di carote cotte
80 g di farina di ceci
250 g di farina di grano tenero (bianca o semintegrale)
2 pizzichi di sale
1 filo d’olio

fondente:
200 g di porro
50 g di latte o bevanda veg
40 g di mix di pecorino e parmigiano (o grattugiato veg)

Consiglio di usare carote cotte al microonde (bastano 3 minuti a massima potenza) o al vapore. UNa volta fredde metti in un mixer tutti gli ingredienti e mixa fino ad amalgamate tutti gli ingredienti. In base al tuo mixer per un risultato più uniforme potrebbe essere opportuno ridurre in crema le carote prima di aggiungere il resto.

Forma dei serpentelli poi taglia ottenendo dei piccoli cilindri, assottigliali coi palmi delle mani (come vedi nel video) poi per ottenere una forma cava ideale per trattenere il condimento procedi così: fa rotolare lo gnocchetto su una superficie come quella di un rigagnocchi, il dorso di una grattugia o un sotto pentola (come vedi nel video) fa una leggera pressione mentre fai rotolare lo gnocchetto con l’aiuto di una lama di coltello o con il pollice.

Mentre porti l’acqua al bollore affetta con una mandolina il porro, condisci con un cucchiaio colmo di olio e sale poi corpi con pellicola adatta al microonde e cuoci per 3 minuti a massima potenza. Aggiungi subito il latte e il formaggio quindi emulsiona il tutto fino a ottenere una crema vellutata.

Cuoci gli gnocchetti. Quando salgono a galla aspetta 1 min poi scola, manteca con olio, acqua di cottura e noce moscata poi impianta su letto di fondente

3  consigli da Food Organizer💡
1️⃣puoi raddoppiare o triplicare le dosi congelando l’eccesso per il futuro. Congela su un foglio di carta forno poggiato su una superficie piana poi trasferisci in una busta ben sigillata. Conserva in freezer per circa un mese.
2️⃣ fai la stessa cosa col fondete. Porziona con stampi in silicone, congela poi trasferisci in una busta ben sigillata e usa al bisogno scongelando lentamente in frigorifero. Perfetto anche per mantecare il risotto
3️⃣realizza il fondente con verdure alternative(zucchine, carciofi, cavolfiore, cavolo nero)

#foodorganizer #cucinaorganizzata #gnocchidiceci #gnocchi #carote #ricettecoilegumi
`;

  const result = parseInstagramRecipe(caption);

  equal(result?.title, undefined);

  equal(result?.ingredients, [
    "250 g di carote cotte",
    "80 g di farina di ceci",
    "250 g di farina di grano tenero (bianca o semintegrale)",
    "2 pizzichi di sale",
    "1 filo d’olio",
    "200 g di porro",
    "50 g di latte o bevanda veg",
    "40 g di mix di pecorino e parmigiano (o grattugiato veg)",
  ]);

  equal(result?.steps, [
    "Consiglio di usare carote cotte al microonde (bastano 3 minuti a massima potenza) o al vapore. UNa volta fredde metti in un mixer tutti gli ingredienti e mixa fino ad amalgamate tutti gli ingredienti. In base al tuo mixer per un risultato più uniforme potrebbe essere opportuno ridurre in crema le carote prima di aggiungere il resto.",
    "Forma dei serpentelli poi taglia ottenendo dei piccoli cilindri, assottigliali coi palmi delle mani (come vedi nel video) poi per ottenere una forma cava ideale per trattenere il condimento procedi così: fa rotolare lo gnocchetto su una superficie come quella di un rigagnocchi, il dorso di una grattugia o un sotto pentola (come vedi nel video) fa una leggera pressione mentre fai rotolare lo gnocchetto con l’aiuto di una lama di coltello o con il pollice.",
    "Mentre porti l’acqua al bollore affetta con una mandolina il porro, condisci con un cucchiaio colmo di olio e sale poi corpi con pellicola adatta al microonde e cuoci per 3 minuti a massima potenza. Aggiungi subito il latte e il formaggio quindi emulsiona il tutto fino a ottenere una crema vellutata.",
    "Cuoci gli gnocchetti. Quando salgono a galla aspetta 1 min poi scola, manteca con olio, acqua di cottura e noce moscata poi impianta su letto di fondente",
  ]);

  equal(result?.confidence, "partial");
  equal(result?.warnings, []);
});

const servingsCases = [
  ["📌INGREDIENTIx4", "4"],
  ["INGREDIENTI x 4", "4"],
  ["Ingredienti × 3", "3"],
  ["Ingredienti per 4 persone", "4"],
  ["Ingredienti per 2 porzioni", "2"],
  ["Dosi per 6 persone", "6"],
  ["Ingredienti (per 4 persone)", "4"],
  ["Porzioni: 8", "8"],
  ["Ingredienti per 12 muffin", undefined],
  ["Ingredienti per 4-6 persone", undefined],
  ["INGREDIENTI", undefined],
  ["INGREDIENTIx0", undefined],
] as const;

for (const [heading, expected] of servingsCases) {
  Deno.test(`Instagram servings: ${heading}`, () => {
    const caption = [
      "Ricetta di test",
      heading,
      "200 g di farina",
      "100 g di zucchero",
      "PROCEDIMENTO",
      "Mescolare tutti gli ingredienti.",
    ].join("\n");

    const result = parseInstagramRecipe(caption);

    equal(result?.servings, expected);
  });
}

Deno.test("Instagram recognizes emoji headings and bulleted ingredients", () => {
  const caption = [
    "🌱 Polpette vegetali di soia al cocco e curry!",
    "",
    "Con questa ricetta prepariamo una bella scorpacciata di polpette.",
    "",
    "🥣 Ingredienti:",
    "",
    "* 120 g di granulare di soia secco",
    "* 200–250 ml di acqua per reidratarlo",
    "* 60 g di mollica di pane",
    "* 40 g di formaggio vegetale",
    "* 1 cucchiaio e mezzo di farina di ceci + 3 cucchiai di acqua",
    "* 1 cucchiaio di lievito alimentare",
    "* Paprika e aglio in polvere",
    "* 2 cucchiai di olio extravergine d’oliva",
    "* Crema di cocco, curry e un pizzico di zafferano per il condimento",
    "",
    "👩🏻‍🍳 Procedimento",
    "",
    "Reidratate il granulare di soia con l’acqua e strizzatelo molto bene.",
    "",
    "Aggiungete la mollica, il formaggio vegetale, la farina di ceci mescolata con l’acqua, il lievito alimentare e le spezie.",
    "",
    "Amalgamate e compattate bene con le mani, formando delle polpette.",
    "",
    "Cuocetele in padella con l’olio fino a doratura.",
    "",
    "🍚 Come comporre un pasto completo?",
    "",
    "Queste polpette rappresentano un’ottima fonte di proteine vegetali.",
    "",
    "#polpette #vegan #plantbased #vegano",
  ].join("\n");

  const result = parseInstagramRecipe(caption);

  equal(result?.title, "🌱 Polpette vegetali di soia al cocco e curry!");

  equal(result?.ingredients, [
    "120 g di granulare di soia secco",
    "200–250 ml di acqua per reidratarlo",
    "60 g di mollica di pane",
    "40 g di formaggio vegetale",
    "1 cucchiaio e mezzo di farina di ceci + 3 cucchiai di acqua",
    "1 cucchiaio di lievito alimentare",
    "Paprika e aglio in polvere",
    "2 cucchiai di olio extravergine d’oliva",
    "Crema di cocco, curry e un pizzico di zafferano per il condimento",
  ]);

  equal(result?.steps, [
    "Reidratate il granulare di soia con l’acqua e strizzatelo molto bene.",
    "Aggiungete la mollica, il formaggio vegetale, la farina di ceci mescolata con l’acqua, il lievito alimentare e le spezie.",
    "Amalgamate e compattate bene con le mani, formando delle polpette.",
    "Cuocetele in padella con l’olio fino a doratura.",
  ]);

  equal(result?.servings, undefined);
  equal(result?.confidence, "partial");
  equal(result?.warnings, []);
  equal(result?.originalCaption, caption);
});