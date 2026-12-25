const { test, expect, importPhotos, photoFiles } = require("./fixtures");

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
});

test("a galeria informa privacidade, progresso e recolhe o visor mesmo após câmera negada", async ({ page }) => {
  const gallery = page.locator("#uploadBtn");
  await expect(gallery).toHaveAccessibleName("Escolher da galeria");
  await expect(gallery).toHaveAccessibleDescription(/só neste aparelho/);
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () => { throw new DOMException("", "NotAllowedError"); };
  });
  await page.locator("#mainBtn").click();
  await expect(page.locator("#emptyTitle")).toHaveText("Câmera bloqueada");
  const files = await photoFiles(page);
  await page.locator("#fileInput").setInputFiles(files.slice(0, 3));
  await expect(page.locator("#downloadNote")).toHaveText("Falta 1 foto para baixar.");
  await page.locator("#fileInput").setInputFiles(files[3]);
  await expect(gallery).toHaveAccessibleName("Trocar as 4");
  await expect(page.locator("#stage")).toBeHidden();
  await expect(page.locator("#privacyNote")).toBeVisible();
  await page.locator("#clearBtn").click();
  await expect(page.locator("#stage")).toBeVisible();
  await expect(page.locator("#stripCanvas")).not.toHaveAccessibleName(/foto-1/);
});

test("a prévia descreve a montagem e pode ser ampliada pelo teclado", async ({ page }) => {
  await importPhotos(page);
  await page.locator('[data-layout="grade"]').click();
  await page.locator("#swatches button").nth(1).click();
  await page.locator("#filterPills button").nth(1).click();
  await page.locator("#toggleSnow").click();
  await page.locator("#titleInput").fill("Boas festas!");
  await page.locator("#subtitleInput").fill("Família");
  const canvas = page.locator("#stripCanvas");
  await expect(canvas).toHaveAccessibleName(/Grade 2 × 2, modelo Pinheiro, filtro Quente.*luzinhas, azevinho.*1. foto-1.png.*4. foto-4.png.*Boas festas!.*Família/);
  const expand = page.locator("#expandBtn");
  await expand.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator("#largePreview")).toHaveAccessibleName(await canvas.getAttribute("aria-label"));
  await expect(page.locator("#largePreview")).toBeInViewport({ ratio: 0.99 });
  await page.keyboard.press("Escape");
  await expect(expand).toBeFocused();
  await page.locator('[data-layout="tirinha"]').click();
  await expect(canvas).toHaveAccessibleName(/^Tirinha vertical/);
});

test("a grade mantém a explicação da folha depois de baixar o PNG", async ({ page }) => {
  await importPhotos(page);
  await page.locator('[data-layout="grade"]').click();
  const sheet = page.locator("#printSheetBtn");
  await expect(sheet).toBeDisabled();
  const download = page.waitForEvent("download");
  await page.locator("#downloadBtn").click();
  expect((await download).suggestedFilename()).toContain("grade");
  await expect(sheet).toHaveAccessibleDescription(/escolha o formato Tirinha/);
  await expect(page.locator("#downloadStatus")).toHaveText(/Download iniciado/);
  await page.locator('[data-layout="tirinha"]').click();
  await expect(sheet).toBeEnabled();
  await expect(page.locator("#downloadStatus")).toBeEmpty();
});

test("a prévia acompanha a edição em telas estreitas e deitadas", async ({ page }) => {
  await importPhotos(page);
  for (const [width, height] of [[320, 568], [390, 844], [568, 320], [667, 375], [768, 1024]]) {
    await page.setViewportSize({ width, height });
    for (const format of ["grade", "tirinha"]) {
      await page.locator('[data-layout="' + format + '"]').click();
      const pending = page.waitForEvent("download");
      await page.locator("#downloadBtn").click();
      await pending;
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await expect(page.locator("#stripCanvas")).toBeInViewport({ ratio: 0.99 });
      await expect(page.locator("#downloadNote")).toBeInViewport();
      const bottom = await page.locator(".saida").boundingBox();
      for (const selector of ["#expandBtn", "#subtitleInput"]) {
        const box = await page.locator(selector).boundingBox();
        expect(box.y + box.height).toBeLessThanOrEqual(bottom.y);
      }
    }
  }
});

test("refazer bloqueia a ampliação e os downloads até parar a contagem", { tag: "@camera" }, async ({ page }) => {
  await importPhotos(page);
  const action = page.locator(".thumb .redo").first();
  await expect(action).toBeVisible();
  await expect(action).toHaveText("Trocar");
  await page.setViewportSize({ width: 640, height: 360 });
  await page.locator("#mainBtn").click();
  await expect(page.locator("#stage.live")).toBeVisible();
  await expect(action).toBeVisible();
  await expect(action).toHaveText("Refazer");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(640);
  expect((await page.locator(".thumb").first().boundingBox()).width).toBeGreaterThanOrEqual(44);
  await page.locator("#mainBtn").click();
  await expect(page.locator("#cancelBtn")).toBeVisible();
  for (const id of ["expandBtn", "downloadBtn", "printSheetBtn"]) {
    await expect(page.locator("#" + id)).toBeDisabled();
  }
  await page.locator("#cancelBtn").click();
  for (const id of ["expandBtn", "downloadBtn", "printSheetBtn"]) {
    await expect(page.locator("#" + id)).toBeEnabled();
  }
});

test("as amostras acompanham a primeira foto e o modelo escolhido", async ({ page }) => {
  const samples = group => page.locator(group + " canvas").evaluateAll(items => items.map(item => item.toDataURL()));
  // As amostras são desenhadas após a prévia principal.
  await expect.poll(async () => new Set(await samples("#filterPills")).size).toBe(5);
  const initial = await samples("#filterPills");
  await importPhotos(page);
  await expect.poll(() => samples("#filterPills")).not.toEqual(initial);
  const filters = await samples("#filterPills");
  expect(new Set(filters).size).toBe(5);
  const decorations = await samples(".marcas");
  expect(new Set(decorations).size).toBe(3);
  await page.locator("#swatches button").nth(1).click();
  expect(await samples(".marcas")).not.toEqual(decorations);
  await page.locator("#clearBtn").click();
  await expect.poll(() => samples("#filterPills")).toEqual(initial);
});

test("a troca deixa espaço para ampliar e os enfeites ficam alinhados no computador", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await importPhotos(page);
  const file = (await photoFiles(page))[1];
  const pending = page.waitForEvent("filechooser");
  await page.locator(".thumb").nth(2).click();
  await (await pending).setFiles(file);
  await expect(page.locator("#status")).toHaveText("Foto 3 trocada.");
  async function checkSpacing() {
    const expand = await page.locator("#expandBtn").boundingBox();
    const bar = await page.locator(".saida").boundingBox();
    expect(expand.y).toBeGreaterThanOrEqual(0);
    expect(bar.y - expand.y - expand.height).toBeGreaterThanOrEqual(12);
  }
  await checkSpacing();
  await page.evaluate(() => window.scrollTo(0, 0));
  await checkSpacing();

  await page.setViewportSize({ width: 1280, height: 900 });
  const rows = await page.locator(".marca").evaluateAll(buttons =>
    buttons.map(button => button.getBoundingClientRect().top)
  );
  expect(rows).toHaveLength(3);
  expect(new Set(rows).size).toBe(1);
});

test("os filtros preservam palavras inteiras e a grade mantém 2 × 2 na mesma linha", async ({ page }) => {
  await importPhotos(page);
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 568 });
    const broken = await page.locator('#filterPills button, [data-layout="grade"]').evaluateAll(buttons => {
      const result = [];
      const range = document.createRange();
      for (const button of buttons) {
        const text = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
        while (text.nextNode()) {
          const node = text.currentNode;
          for (const match of node.data.matchAll(/2\s*×\s*2|\S+/g)) {
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            if (range.getClientRects().length > 1) result.push(match[0]);
          }
        }
      }
      return result;
    });
    expect(broken, width + " px").toEqual([]);
  }
});

test("os quatro modelos seguem a proporção da grade e voltam à tirinha", async ({ page }) => {
  await importPhotos(page);
  for (const format of ["grade", "tirinha"]) {
    await page.locator('[data-layout="' + format + '"]').click();
    const ratio = await page.locator("#stripCanvas").evaluate(canvas => canvas.width / canvas.height);
    await expect.poll(() => page.locator("#swatches canvas").evaluateAll(items =>
      items.map(canvas => canvas.width / canvas.height)
    )).toEqual(Array(4).fill(expect.closeTo(ratio, 2)));
  }
});
