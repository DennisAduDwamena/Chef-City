const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000';
const OUTPUT_DIR = path.join(__dirname, 'screenshots');

const PAGES = [
  { route: '/', name: '01-dashboard', label: 'Dashboard Overview' },
  { route: '/orders', name: '02-orders', label: 'Orders Management' },
  { route: '/menu', name: '03-menu', label: 'Menu Management' },
  { route: '/ads', name: '04-ads', label: 'Ad & Campaign Studio' },
  { route: '/social-ads', name: '05-social-ads', label: 'Social Media Ad Studio' },
  { route: '/chat', name: '06-chat', label: 'Live Chat Room' },
  { route: '/insights', name: '07-insights', label: 'Customer Insights' },
  { route: '/promotions', name: '08-promotions', label: 'Promotions & Discounts' },
  { route: '/wallet', name: '09-wallet', label: 'Wallet & Revenue' },
  { route: '/tracking', name: '10-tracking', label: 'Delivery Tracking' },
  { route: '/ai', name: '11-ai', label: 'AI Recommendations' },
  { route: '/settings', name: '12-settings', label: 'Settings' },
  { route: '/storefront', name: '13-storefront', label: 'Storefront Preview' },
];

async function takeScreenshots() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    defaultViewport: { width: 1440, height: 900 },
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const results = [];

  try {
    for (const page of PAGES) {
      const url = `${BASE_URL}${page.route}`;
      console.log(`Navigating to ${url}...`);

      const tab = await browser.newPage();
      await tab.setViewport({ width: 1440, height: 900 });

      try {
        await tab.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
        await new Promise(r => setTimeout(r, 2000));

        const filePath = path.join(OUTPUT_DIR, `${page.name}.png`);
        await tab.screenshot({ path: filePath, fullPage: true });
        console.log(`  ✓ Saved: ${page.name}.png`);
        results.push({ ...page, success: true, filePath });
      } catch (err) {
        console.error(`  ✗ Failed: ${page.route} - ${err.message}`);
        results.push({ ...page, success: false, error: err.message });
      } finally {
        await tab.close();
      }
    }
  } finally {
    await browser.close();
  }

  // Generate HTML report
  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Chef City - Dashboard Walkthrough Tour</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; background: #f4f5f7; color: #1e293b; padding: 40px; }
    h1 { font-size: 2.5rem; margin-bottom: 8px; }
    .subtitle { color: #64748b; margin-bottom: 40px; font-size: 1.1rem; }
    .page-section { background: white; border-radius: 16px; margin-bottom: 40px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .page-header { padding: 24px 32px; border-bottom: 1px solid #e2e8f0; }
    .page-header h2 { font-size: 1.5rem; }
    .page-header .route { color: #F43F5E; font-family: monospace; font-size: 0.9rem; margin-top: 4px; }
    .page-body { padding: 0; }
    .page-body img { width: 100%; display: block; }
    .summary { background: #0B101E; color: white; padding: 32px; border-radius: 16px; margin-top: 40px; }
    .summary h2 { font-size: 1.8rem; margin-bottom: 16px; }
    .summary ul { list-style: none; display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
    .summary li { padding: 12px 16px; background: rgba(255,255,255,0.08); border-radius: 8px; }
    .summary li span { color: #F43F5E; font-weight: 600; }
    .failed { color: #ef4444; }
  </style>
</head>
<body>
  <h1>🍽️ Chef City — Dashboard Walkthrough Tour</h1>
  <p class="subtitle">A futuristic billion-dollar food delivery operating system — Premium Vendor OS</p>`;

  for (const r of results) {
    html += `
  <div class="page-section">
    <div class="page-header">
      <h2>${r.label}</h2>
      <div class="route">${r.route}</div>
    </div>
    <div class="page-body">
      ${r.success
        ? `<img src="screenshots/${r.name}.png" alt="${r.label}">`
        : `<p style="padding:40px;text-align:center;color:#ef4444;">Screenshot failed: ${r.error}</p>`}
    </div>
  </div>`;
  }

  html += `
  <div class="summary">
    <h2>📊 Ecosystem Summary</h2>
    <ul>
      <li><span>${results.filter(r => r.success).length}/${results.length}</span> Pages Captured</li>
      <li><span>Frontend:</span> Next.js 14 (App Router)</li>
      <li><span>Styling:</span> Tailwind CSS</li>
      <li><span>Animations:</span> Framer Motion</li>
      <li><span>Icons:</span> Lucide React</li>
      <li><span>State:</span> React Hooks + useUndoRedo</li>
      <li><span>Storage:</span> localStorage (Promotions, Wallet)</li>
      <li><span>Routes:</span> 13 Flat Routes</li>
    </ul>
  </div>
</body>
</html>`;

  fs.writeFileSync(path.join(__dirname, 'tour-report.html'), html);
  console.log('\n✓ Tour report generated: tour-report.html');
  console.log(`✓ ${results.filter(r => r.success).length}/${results.length} screenshots captured`);
}

takeScreenshots().catch(console.error);
