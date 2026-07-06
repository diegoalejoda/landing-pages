import puppeteer from "puppeteer-core";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--hide-scrollbars"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 760, deviceScaleFactor: 1.5 });
await page.goto("http://localhost:3000", { waitUntil: "networkidle0", timeout: 60000 });
await new Promise((r) => setTimeout(r, 1200));

// find Soluciones button bounding box and hover it
const btn = await page.evaluateHandle(() => {
  const bs = [...document.querySelectorAll("button")];
  return bs.find((b) => b.textContent?.trim().startsWith("Soluciones"));
});
const box = await btn.asElement()?.boundingBox();
if (box) {
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
}
await new Promise((r) => setTimeout(r, 900));
await page.screenshot({ path: "shots/v3-dropdown2.png", clip: { x: 280, y: 0, width: 900, height: 560 } });
console.log("box:", JSON.stringify(box));
await browser.close();
