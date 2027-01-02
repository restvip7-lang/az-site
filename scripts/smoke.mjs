// Opens the main pages of a running site and exits with 1 when something basic is broken. Only reads, saves nothing.
// Usage: node scripts/smoke.mjs http://127.0.0.1:3000
//   RU_HOST, INTL_HOST: domains to ask for (the site picks the language by domain); MIN_OBJECTS: objects the catalogue must have;
//   OBJECT: address of an object to open (without it, the first one in the sitemap).
import { request as http } from "node:http";
import { request as https } from "node:https";

const base = (process.argv[2] ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const RU = process.env.RU_HOST || new URL(base).host;
const INTL = process.env.INTL_HOST || RU;
const MIN_OBJECTS = Number(process.env.MIN_OBJECTS ?? 0);
const OBJECT = process.env.OBJECT;

function ask(path, { host = RU, method = "GET", body, headers = {} } = {}) {
  const url = new URL(path, base);
  return new Promise((resolve, reject) => {
    const req = (url.protocol === "https:" ? https : http)(
      url,
      { method, timeout: 30_000, headers: { host, "x-forwarded-proto": "https", "user-agent": "azpo-smoke", ...headers } },
      (res) => {
        const parts = [];
        res.on("data", (d) => parts.push(d));
        res.on("error", reject);
        res.on("end", () => {
          const buf = Buffer.concat(parts);
          resolve({ status: res.statusCode, type: res.headers["content-type"] ?? "", to: res.headers.location ?? "", size: buf.length, text: buf.toString() });
        });
      },
    );
    req.on("timeout", () => req.destroy(new Error("no answer in 30 s")));
    req.on("error", reject);
    req.end(body);
  });
}

const failed = [];
let passed = 0;
async function check(name, run) {
  let problem;
  for (let i = 0; i < 2; i++) {
    try {
      problem = await run();
    } catch (err) {
      problem = err.message;
    }
    if (!problem) break;
  }
  if (problem) failed.push(`${name}: ${problem}`);
  else passed++;
}

const BROKEN = /Application error|Internal Server Error|This page could not be found/;
const page = (path, host) =>
  check(`${host} ${path}`, async () => {
    const r = await ask(path, { host });
    if (r.status !== 200) return `status ${r.status} ${r.to}`;
    if (!/<title>[^<]{5,}<\/title>/.test(r.text)) return "no title";
    if (!/<h1[\s>]/.test(r.text)) return "no heading";
    if (BROKEN.test(r.text.replace(/<script[\s\S]*?<\/script>/g, ""))) return "error text on the page";
  });

const ruPages = ["", "turkey/", ...(MIN_OBJECTS || OBJECT ? ["turkey/alanya/"] : []), "services/", "services/citizenship/", "about/", "team/", "reviews/", "careers/", "blog/", "faq/", "kazakhstan/", "germany/", "contacts/", "privacy/"];
const enPages = ["", "turkey/", "services/", "about/", "contacts/"];

await Promise.all([
  ...ruPages.map((p) => page(`/ru/${p}`, RU)),
  ...enPages.map((p) => page(`/en/${p}`, INTL)),

  check("root opens the Russian home page", async () => {
    const r = await ask("/");
    if (![301, 302, 307, 308].includes(r.status) || !r.to.endsWith("/ru/")) return `status ${r.status} ${r.to}`;
  }),
  check("unknown page is 404", async () => {
    const r = await ask("/ru/net-takoy-stranitsy/");
    if (r.status !== 404) return `status ${r.status}`;
  }),
  check("robots.txt", async () => {
    const r = await ask("/robots.txt");
    if (r.status !== 200 || !/user-agent/i.test(r.text)) return `status ${r.status}`;
  }),
  check("sitemap.xml", async () => {
    const r = await ask("/sitemap.xml");
    if (r.status !== 200 || !r.text.includes("<loc>")) return `status ${r.status}`;
  }),
  check("admin is closed without sign-in", async () => {
    const r = await ask("/admin/leads/");
    if (r.status === 200 && !/type="password"|\/admin\/(login|setup)\//.test(r.text)) return "opens without a password";
    if (r.status >= 400) return `status ${r.status}`;
  }),
  check("admin sign-in page", async () => {
    const r = await ask("/admin/login/");
    if (r.status >= 400) return `status ${r.status}`;
    if (r.status === 200 && !/type="password"|\/admin\/setup\//.test(r.text)) return "no password field";
  }),
  check("lead form gets its ticket", async () => {
    const r = await ask("/api/lead/token/");
    if (r.status !== 200 || !JSON.parse(r.text).token) return `status ${r.status}`;
  }),
  check("lead form refuses a lead without a ticket", async () => {
    const r = await ask("/api/lead/", { method: "POST", body: "{}", headers: { "content-type": "application/json", origin: `https://${RU}` } });
    if (r.status !== 403) return `status ${r.status}`;
  }),
  check("styles, scripts and pictures of the home page", async () => {
    const home = (await ask("/ru/")).text;
    const files = [...new Set(home.match(/\/_next\/static\/[^"'\\\s)]+\.(?:js|css)/g))];
    const picture = home.match(/\/api\/img\/\?[^"'\s,]+/)?.[0].replaceAll("&amp;", "&");
    if (!files.length || !picture) return "none on the page";
    for (const f of [...files, picture]) {
      const r = await ask(f);
      if (r.status !== 200 || !r.size) return `${f} status ${r.status}`;
      if (f === picture && !r.type.startsWith("image/")) return `${f} is ${r.type}`;
    }
  }),
  check("picture for messengers", async () => {
    const link = (await ask("/ru/")).text.match(/property="og:image" content="([^"]+)"/)?.[1];
    if (!link) return "none on the home page";
    const { pathname, search } = new URL(link.replaceAll("&amp;", "&"));
    const r = await ask(pathname + search);
    if (r.status !== 200 || !r.type.startsWith("image/")) return `${pathname} status ${r.status}`;
  }),
  check("catalogue, an object page and its PDF", async () => {
    const map = (await Promise.all(["objects", "complexes"].map((g) => ask(`/sitemap-${g}-ru.xml`)))).map((r) => r.text).join("");
    const urls = [...map.matchAll(/<loc>([^<]+\/id\d+\/)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    if (urls.length < MIN_OBJECTS) return `${urls.length} objects, expected at least ${MIN_OBJECTS}`;
    const path = OBJECT ?? urls[0];
    if (!path) return;
    const r = await ask(path);
    if (r.status !== 200 || !/<h1[\s>]/.test(r.text)) return `${path} status ${r.status}`;
    const pdf = await ask(`/api/pdf/${path.match(/id(\d+)/)[1]}.pdf`);
    if (pdf.status !== 200 || !pdf.text.startsWith("%PDF")) return `PDF of ${path} status ${pdf.status}`;
  }),
]);

for (const f of failed) console.log(`FAIL ${f}`);
console.log(`${passed} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
