#!/usr/bin/env node
/**
 * Inventory @spteck/spfx-react-controls as installed in the current project.
 *
 * Usage:
 *   node inventory.mjs            # human-readable summary
 *   node inventory.mjs --json     # machine-readable JSON
 *   node inventory.mjs --pkg NAME # inventory a different package (default: @spteck/spfx-react-controls)
 *
 * Reports: installed version, declared exports subpaths, and top-level named
 * exports parsed from the main entrypoint type declarations.
 */
import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const pkgIdx = args.indexOf("--pkg");
const pkgName = pkgIdx >= 0 && args[pkgIdx + 1] ? args[pkgIdx + 1] : "@spteck/spfx-react-controls";

const require = createRequire(join(process.cwd(), "noop.js"));

function resolvePackageJson(name) {
  try {
    return require.resolve(`${name}/package.json`);
  } catch {
    // Fallback: walk node_modules manually (handles workspaces/hoisting poorly, but try common spots)
    for (const base of ["node_modules", "../node_modules", "../../node_modules"]) {
      const p = join(process.cwd(), base, name, "package.json");
      if (existsSync(p)) return p;
    }
    return null;
  }
}

const pkgJsonPath = resolvePackageJson(pkgName);
if (!pkgJsonPath) {
  const result = { package: pkgName, installed: false, error: `Package ${pkgName} not resolvable from ${process.cwd()}` };
  console.log(asJson ? JSON.stringify(result, null, 2) : `ERROR: ${result.error}`);
  process.exit(1);
}

const pkg = JSON.parse(readFileSync(pkgJsonPath, "utf8"));
const pkgRoot = pkgJsonPath.replace(/package\.json$/, "").replace(/\/$/, "");

// 1. Declared exports subpaths
const exportsMap = pkg.exports ?? {};
const subpaths = Object.keys(exportsMap);

// 2. Top-level named exports from main type declarations
function findMainTypes() {
  const main = exportsMap["."];
  if (main && typeof main === "object") {
    for (const key of ["types", "import", "require", "default"]) {
      if (main[key] && main[key].endsWith(".d.ts")) {
        return join(pkgRoot, main[key].replace(/^\.\//, ""));
      }
    }
  }
  if (pkg.types) return join(pkgRoot, pkg.types);
  if (pkg.typings) return join(pkgRoot, pkg.typings);
  return null;
}

function parseNamedExports(dtsPath) {
  if (!dtsPath || !existsSync(dtsPath)) return [];
  const src = readFileSync(dtsPath, "utf8");
  const names = new Set();
  // export { A, B as C } / export { A } from ...
  const braceRe = /export\s*\{([^}]*)\}/g;
  let m;
  while ((m = braceRe.exec(src)) !== null) {
    for (const part of m[1].split(",")) {
      const trimmed = part.trim();
      if (!trimmed || trimmed.startsWith("type ") === false && trimmed === "") continue;
      const asMatch = trimmed.match(/\bas\s+([A-Za-z0-9_$]+)\s*$/);
      if (asMatch) {
        names.add(asMatch[1]);
      } else {
        const cleaned = trimmed.replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim();
        if (/^[A-Za-z0-9_$]+$/.test(cleaned)) names.add(cleaned);
      }
    }
  }
  // export declare ... / export const/let/var/function/class/interface/type/enum Name
  const declRe = /export\s+(?:declare\s+)?(?:abstract\s+)?(?:const|let|var|function\*?|class|interface|type|enum|namespace)\s+([A-Za-z0-9_$]+)/g;
  while ((m = declRe.exec(src)) !== null) names.add(m[1]);
  return [...names].sort();
}

const mainTypesPath = findMainTypes();
const namedExports = parseNamedExports(mainTypesPath);

const result = {
  package: pkg.name,
  version: pkg.version,
  installed: true,
  packageRoot: pkgRoot,
  mainTypes: mainTypesPath,
  subpaths,
  namedExportCount: namedExports.length,
  namedExports,
};

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`Package:      ${result.package}@${result.version}`);
  console.log(`Resolved at:  ${result.packageRoot}`);
  console.log(`Main types:   ${result.mainTypes ?? "(not found)"}`);
  console.log(`\nExported subpaths (${subpaths.length}):`);
  for (const s of subpaths) console.log(`  ${s}`);
  console.log(`\nTop-level named exports (${namedExports.length}):`);
  for (const n of namedExports) console.log(`  ${n}`);
}