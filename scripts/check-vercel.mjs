const { DATABASE_URL, SESSION_SECRET, OWNER_EMAIL, OWNER_PASSWORD_HASH } = process.env;
const invalid = [];
let url;
try {
  url = new URL(DATABASE_URL);
} catch {
  // Não inclua a URL com credenciais nos logs do build.
}
if (!url || !["postgresql:", "postgres:"].includes(url.protocol) ||
    !url.password || url.hostname === "pooler_host" || url.port !== "6543" ||
    url.searchParams.get("schema") !== "crm" ||
    url.searchParams.get("pgbouncer") !== "true" ||
    url.searchParams.get("sslmode") !== "require") invalid.push("DATABASE_URL");
if (!SESSION_SECRET || SESSION_SECRET.length < 32) invalid.push("SESSION_SECRET");
if (!OWNER_EMAIL?.includes("@")) invalid.push("OWNER_EMAIL");
if (!/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(OWNER_PASSWORD_HASH ?? "")) {
  invalid.push("OWNER_PASSWORD_HASH");
}
if (invalid.length) throw new Error("Confira as variáveis da Vercel no README. " + invalid.join(", "));
