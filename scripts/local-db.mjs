// Runs a project-private PostgreSQL cluster in ./.postgres (port 5433) using
// locally installed Postgres binaries. It never touches a system-wide cluster.
// Alternative: `docker compose up -d` (same port and credentials).
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";

const dataDir = path.resolve(".postgres");
const port = process.env.LOCAL_PG_PORT ?? "5433";
const user = "hicon";
const password = "hicon_local_pw"; // local development only
const database = "hicon";
const exe = process.platform === "win32" ? ".exe" : "";

function findBin() {
  if (process.env.PG_BIN) return process.env.PG_BIN;
  const roots = ["C:\\Program Files\\PostgreSQL", "/usr/lib/postgresql"];
  for (const root of roots) {
    if (!existsSync(root)) continue;
    const version = readdirSync(root).sort((a, b) => Number(b) - Number(a))[0];
    if (version) return path.join(root, version, "bin");
  }
  return ""; // fall back to PATH
}

const bin = findBin();
const tool = (name) => (bin ? path.join(bin, name + exe) : name);

function run(name, args, opts = {}) {
  const result = spawnSync(tool(name), args, {
    stdio: "inherit",
    env: { ...process.env, PGPASSWORD: password },
    ...opts,
  });
  if (result.error) {
    console.error(`Could not run ${name}: ${result.error.message}. Set PG_BIN or use docker compose.`);
    process.exit(1);
  }
  return result.status;
}

const command = process.argv[2] ?? "start";

if (command === "stop") {
  process.exit(run("pg_ctl", ["-D", dataDir, "stop", "-m", "fast"]) ?? 0);
}

if (!existsSync(path.join(dataDir, "PG_VERSION"))) {
  const pwFile = path.resolve(".pg-pwfile");
  writeFileSync(pwFile, password);
  const status = run("initdb", ["-D", dataDir, "-U", user, "-A", "scram-sha-256", "--pwfile", pwFile, "-E", "UTF8"]);
  rmSync(pwFile, { force: true });
  if (status !== 0) process.exit(status ?? 1);
}

const running = run("pg_ctl", ["-D", dataDir, "status"], { stdio: "ignore" }) === 0;
if (!running) {
  // stdio is ignored so the detached server does not keep this process's pipes open.
  const status = run(
    "pg_ctl",
    ["-D", dataDir, "-l", path.join(dataDir, "server.log"), "-o", `-p ${port} -h localhost`, "-w", "start"],
    { stdio: "ignore" },
  );
  if (status !== 0) {
    console.error("Postgres failed to start. See .postgres/server.log");
    process.exit(1);
  }
}

const connection = ["-h", "localhost", "-p", port, "-U", user];
const exists = spawnSync(tool("psql"), [...connection, "-d", "postgres", "-tAc", `SELECT 1 FROM pg_database WHERE datname='${database}'`], {
  env: { ...process.env, PGPASSWORD: password },
  encoding: "utf8",
});
if (exists.stdout?.trim() !== "1") run("createdb", [...connection, database]);

console.log(`Postgres ready: postgresql://${user}:${password}@localhost:${port}/${database}`);
