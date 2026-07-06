import puppeteer from "puppeteer-core";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const url = process.argv[2] || "http://localhost:3000";
const width = parseInt(process.argv[3] || "1440", 10);
const tag = process.argv[4] || "desktop";

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--hide-scrollbars", "--force-device-scale-factor=1"],
});
const page = await browser.newPage();
await page.setViewport({ width, height: 1000, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
// let entrance + scroll-reveal animations play: scroll through the page
await page.evaluate(async () => {
  await new Promise((r) => setTimeout(r, 800));
  const h = document.body.scrollHeight;
  for (let y = 0; y < h; y += 600) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 120));
  }
  window.scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 1200));
});
await page.screenshot({ path: `shots/${tag}-full.png`, fullPage: true });
console.log(`saved shots/${tag}-full.png`);
await browser.close();
