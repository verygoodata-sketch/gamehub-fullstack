import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ args: ["--no-sandbox"] });
try {
  const page = await browser.newPage({
    baseURL: process.env.TEST_URL || "http://localhost:3000",
  });
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const go = (path) => page.goto(path, { waitUntil: "networkidle" });
  const click = (text) => page.getByText(text, { exact: true }).first().click();
  await go("/");
  await page.locator("article").first().waitFor();
  for (const width of [1920, 1440, 1024, 768, 390, 360]) {
    await page.setViewportSize({ width, height: 960 });
    await page.waitForTimeout(350);
    if ([1440, 390].includes(width))
      await page.screenshot({ path: `/tmp/s${width}.png` });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `overflow ${width}`,
    );
  }
  await page.getByLabel("Меню").click();
  await click("Каталог");
  await page.locator("article").first().waitFor();
  await page.getByLabel("Название игры").fill("elden");
  await page.waitForTimeout(650);
  assert.equal(await page.locator("article").count(), 1);
  await click("Elden Ring");
  await click("В избранное");
  await page.waitForURL("**/login");
  await go("/favorites");
  await page.waitForURL("**/login");
  await click("Создать аккаунт");
  const email = `test${Date.now()}@example.org`;
  async function submit() {
    await page.locator("[name=email]").fill(email);
    await page.locator("[name=password]").fill("Example-Test-85");
    await page.locator("main form button").click();
  }
  await page.locator("[name=name]").fill("Игрок");
  await submit();
  await page.waitForURL("**/favorites");
  await click("Открыть каталог");
  await page.locator("article button").first().click();
  await page.getByText("Игра добавлена в избранное").waitFor();
  await go("/favorites");
  assert.equal(await page.locator("article").count(), 1);
  await click("Очистить");
  await page.locator("dialog button").last().click();
  await page.getByText("Здесь появятся").waitFor();
  await go("/profile");
  await click("Выйти");
  await go("/profile");
  await page.waitForURL("**/login");
  await submit();
  await page.waitForURL("**/profile");
  await go("/no-such-page");
  await click("На главную");
  console.log("errors:", errors);
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  await browser.close();
}
