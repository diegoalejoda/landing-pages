import puppeteer from "puppeteer-core";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const url = "http://localhost:3000";

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--hide-scrollbars", "--force-device-scale-factor=1"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.25 });
await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
await new Promise((r) => setTimeout(r, 1400));

// 1. hero (new logo in navbar + core)
await page.screenshot({ path: "shots/v2-hero.png" });

// 2. open chat, send a message, capture
await page.evaluate(() => window.dispatchEvent(new CustomEvent("argon:open-chat")));
await new Promise((r) => setTimeout(r, 900));
// click first suggestion
const sugg = await page.$$("button");
for (const b of sugg) {
  const txt = await page.evaluate((el) => el.textContent, b);
  if (txt && txt.includes("Quiero un CRM")) {
    await b.click();
    break;
  }
}
await new Promise((r) => setTimeout(r, 2200));
await page.screenshot({ path: "shots/v2-chat.png" });

// 3. scroll to form, open sector dropdown
await page.evaluate(() => document.querySelector("#contacto")?.scrollIntoView({ block: "center" }));
await new Promise((r) => setTimeout(r, 1600));
await page.screenshot({ path: "shots/v2-form.png" });

console.log("done");
await browser.close();
