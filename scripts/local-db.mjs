// Starts or stops the local MySQL container defined in docker-compose.yml (port 3307).
// Data is kept in the `hicon_mysql` Docker volume between runs.
import { spawnSync } from "node:child_process";

const stop = process.argv[2] === "stop";
const args = stop ? ["compose", "stop", "db"] : ["compose", "up", "-d", "--wait", "db"];
const result = spawnSync("docker", args, { stdio: "inherit" });

if (result.error || result.status !== 0) {
  console.error(`docker ${args.join(" ")} failed. Is Docker Desktop running?`);
  process.exit(result.status || 1);
}
if (!stop) console.log("MySQL ready: mysql://hicon:hicon_local_pw@127.0.0.1:3307/hicon");
