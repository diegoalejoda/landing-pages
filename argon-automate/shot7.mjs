import puppeteer from "puppeteer-core";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--hide-scrollbars"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1.4 });
await page.goto("http://localhost:3000", { waitUntil: "networkidle0", timeout: 60000 });
await new Promise((r) => setTimeout(r, 1000));
await page.evaluate(() => document.querySelector("#contacto")?.scrollIntoView({ block: "center" }));
await new Promise((r) => setTimeout(r, 1400));

// open the "¿Qué solución te interesa?" dropdown
const btns = await page.$$("button");
for (const b of btns) {
  const t = await page.evaluate((el) => el.getAttribute("aria-label"), b);
  if (t === "Solución de interés") {
    await b.click();
    break;
  }
}
await new Promise((r) => setTimeout(r, 700));
await page.screenshot({ path: "shots/v4-form-solucion.png" });
console.log("done");
await browser.close();
