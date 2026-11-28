const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const targetArg = process.argv[2] || 'phase4';
const SCREENSHOT_DIR = path.resolve(__dirname, `../docs/${targetArg}/screenshots`);
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 1;
    this.pending = new Map();
    this.events = new Map();

    this.ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    };
  }

  async ready() {
    if (this.ws.readyState === WebSocket.OPEN) return;
    return new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });
  }

  send(method, params = {}) {
    const id = this.id++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async close() {
    this.ws.close();
  }
}

async function main() {
  console.log('--- STARTING DOCUMENTATION SCREENSHOT CAPTURE ---');

  // 1. Launch Edge in headless mode with remote debugging
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const edge = spawn(edgePath, [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--user-data-dir=C:\\Users\\MSNK\\AppData\\Local\\Temp\\edge_cdp_run',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--window-size=1280,850'
  ]);

  // Wait for DevTools port
  let wsUrl = null;
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch('http://127.0.0.1:9222/json/version');
      if (res.ok) {
        const data = await res.json();
        wsUrl = data.webSocketDebuggerUrl;
        break;
      }
    } catch (e) {}
    await delay(300);
  }

  if (!wsUrl) {
    console.error('Failed to connect to Edge DevTools');
    edge.kill();
    process.exit(1);
  }

  // Create a new tab
  const tabRes = await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' });
  const tabData = await tabRes.json();
  const pageWsUrl = tabData.webSocketDebuggerUrl;

  const client = new CDPClient(pageWsUrl);
  await client.ready();
  await client.send('Page.enable');
  await client.send('DOM.enable');
  await client.send('Runtime.enable');
  await client.send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 850,
    deviceScaleFactor: 1,
    mobile: false
  });

  const screenshots = [
    {
      name: '01-landing-page.png',
      url: 'http://localhost:3000/',
      waitMs: 3000
    },
    {
      name: '02-dashboard.png',
      url: 'http://localhost:3000/dashboard',
      waitMs: 3500
    },
    {
      name: '03-projects.png',
      url: 'http://localhost:3000/projects',
      waitMs: 3000
    },
    {
      name: '04-project-detail.png',
      url: 'http://localhost:3000/projects/0f294f61-53a4-44eb-8155-35c97e830ee6',
      waitMs: 3500
    },
    {
      name: '05-tasks.png',
      url: 'http://localhost:3000/tasks',
      waitMs: 3000
    },
    {
      name: '06-milestones.png',
      url: 'http://localhost:3000/milestones',
      waitMs: 3000
    },
    {
      name: '07-risk-register.png',
      url: 'http://localhost:3000/risks',
      waitMs: 3000
    },
    {
      name: '08-risk-detail.png',
      url: 'http://localhost:3000/risks/46bac4c6-6aa6-47c9-a09c-00cbde9a7ad7',
      waitMs: 3500
    },
    {
      name: '09-ai-assistant.png',
      url: 'http://localhost:3000/ai-assistant',
      waitMs: 2500,
      action: async () => {
        // Click "Run AI Analysis" button
        console.log('Triggering AI Risk Analysis on page...');
        await client.send('Runtime.evaluate', {
          expression: `
            (() => {
              const buttons = Array.from(document.querySelectorAll('button'));
              const btn = buttons.find(b => b.textContent && b.textContent.includes('Run AI Analysis'));
              if (btn) { btn.click(); return 'Clicked Run AI Analysis'; }
              return 'Button not found';
            })()
          `
        });
        // Wait for analysis API and state update
        await delay(5000);
      }
    },
    {
      name: '10-reports.png',
      url: 'http://localhost:3000/reports',
      waitMs: 3500
    },
    {
      name: '11-create-workflow.png',
      url: 'http://localhost:3000/risks',
      waitMs: 2500,
      action: async () => {
        console.log('Triggering Log Risk creation modal...');
        await client.send('Runtime.evaluate', {
          expression: `
            (() => {
              const buttons = Array.from(document.querySelectorAll('button'));
              const btn = buttons.find(b => b.textContent && b.textContent.includes('Log'));
              if (btn) { btn.click(); return 'Clicked Log Risk'; }
              return 'Log Risk button not found';
            })()
          `
        });
        await delay(1500);
      }
    }
  ];

  for (const item of screenshots) {
    console.log(`Capturing: ${item.name} (${item.url})...`);
    await client.send('Page.navigate', { url: item.url });
    await delay(item.waitMs || 2500);

    // Wait until any spinner resolves
    await client.send('Runtime.evaluate', {
      expression: `
        new Promise(resolve => {
          const startTime = Date.now();
          const check = () => {
            const spinner = document.querySelector('.animate-spin');
            if (!spinner || Date.now() - startTime > 8000) {
              resolve();
            } else {
              setTimeout(check, 150);
            }
          };
          check();
        })
      `,
      awaitPromise: true
    });
    await delay(500);

    if (item.action) {
      await item.action();
      // Wait again after action if spinner triggered
      await client.send('Runtime.evaluate', {
        expression: `
          new Promise(resolve => {
            const startTime = Date.now();
            const check = () => {
              const spinner = document.querySelector('.animate-spin');
              if (!spinner || Date.now() - startTime > 10000) {
                resolve();
              } else {
                setTimeout(check, 150);
              }
            };
            check();
          })
        `,
        awaitPromise: true
      });
      await delay(500);
    }

    const { data } = await client.send('Page.captureScreenshot', {
      format: 'png',
      quality: 100
    });

    const targetPath = path.join(SCREENSHOT_DIR, item.name);
    fs.writeFileSync(targetPath, Buffer.from(data, 'base64'));
    console.log(`Saved: ${targetPath} (${Math.round(data.length * 0.75 / 1024)} KB)`);
  }

  await client.close();
  edge.kill();
  console.log('--- ALL 11 SCREENSHOTS CAPTURED SUCCESSFULLY ---');
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal error in capture script:', err);
  process.exit(1);
});

