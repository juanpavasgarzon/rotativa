import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const args = process.argv.slice(2);
const needsDefine = ["build", "serve"].includes(args[0]);
const license = JSON.stringify(process.env.PRIMEUI_LICENSE ?? "");
const extra = needsDefine ? ["--define", "PRIMEUI_LICENSE=" + license] : [];

const result = spawnSync("npx", ["ng", ...args, ...extra], {
  stdio: "inherit",
});

process.exit(result.status ?? 1);
