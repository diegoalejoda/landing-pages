import puppeteer from "puppeteer-core";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--hide-scrollbars"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 3 });
await page.goto("http://localhost:3000", { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 1400));
// crop navbar logo region
await page.screenshot({ path: "shots/v2-logo-nav.png", clip: { x: 24, y: 8, width: 230, height: 60 } });
// crop floating chat button
await page.screenshot({ path: "shots/v2-logo-btn.png", clip: { x: 1320, y: 800, width: 110, height: 90 } });
console.log("done");
await browser.close();
