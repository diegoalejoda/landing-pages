import puppeteer from "puppeteer-core";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--hide-scrollbars"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.25 });
await page.goto("http://localhost:3000", { waitUntil: "networkidle0", timeout: 60000 });
await new Promise((r) => setTimeout(r, 1200));

// open Soluciones dropdown (click the nav button)
const buttons = await page.$$("button");
for (const b of buttons) {
  const t = await page.evaluate((el) => el.textContent?.trim(), b);
  if (t === "Soluciones") {
    await b.click();
    break;
  }
}
await new Promise((r) => setTimeout(r, 700));
await page.screenshot({ path: "shots/v3-dropdown.png", clip: { x: 300, y: 0, width: 840, height: 520 } });

// scroll to solutions section
await page.evaluate(() => document.querySelector("#soluciones")?.scrollIntoView());
await new Promise((r) => setTimeout(r, 1400));
await page.screenshot({ path: "shots/v3-soluciones.png" });

console.log("done");
await browser.close();
