import puppeteer from "puppeteer-core";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const sel = process.argv[2] || "#transformacion";
const tag = process.argv[3] || "section";
const after = process.argv[4] === "after"; // click "Después" tab if present

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--hide-scrollbars", "--force-device-scale-factor=1"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });
await page.goto("http://localhost:3000", { waitUntil: "networkidle0", timeout: 60000 });
await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: "center" }), sel);
await new Promise((r) => setTimeout(r, 900));

if (after) {
  // click the "Después" toggle to freeze the panel in the after-state
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button[role="tab"]')].find(
      (b) => b.textContent.trim() === "Después"
    );
    btn?.click();
  });
  await new Promise((r) => setTimeout(r, 1300));
}

const el = await page.$(sel);
await el.screenshot({ path: `shots/${tag}.png` });
console.log(`saved shots/${tag}.png`);
await browser.close();
