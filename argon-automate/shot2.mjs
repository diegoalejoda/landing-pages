import puppeteer from "puppeteer-core";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const url = "http://localhost:3000";

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--hide-scrollbars", "--force-device-scale-factor=1"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 860, deviceScaleFactor: 1.25 });
await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });

// play through reveals
await page.evaluate(async () => {
  const h = document.body.scrollHeight;
  for (let y = 0; y < h; y += 500) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 110));
  }
  window.scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 1500));
});

const sel = process.argv[2];
const tag = process.argv[3];

if (sel === "hero") {
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: `shots/${tag}.png` });
} else {
  const el = await page.$(sel);
  await el.scrollIntoView();
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: `shots/${tag}.png` });
}
console.log(`saved shots/${tag}.png`);
await browser.close();
