import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

const ROOT = process.cwd();
const require = createRequire(import.meta.url);
const moduleCache = new Map();

function resolveTsFile(specifier, fromDir) {
  let base;
  if (specifier.startsWith("@/")) {
    base = path.join(ROOT, "src", specifier.slice(2));
  } else if (specifier.startsWith(".")) {
    base = path.resolve(fromDir, specifier);
  } else {
    return null;
  }

  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, "index.ts"),
  ]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function loadTsModule(filePath) {
  const absPath = path.resolve(filePath);
  if (moduleCache.has(absPath)) {
    return moduleCache.get(absPath).exports;
  }

  const source = fs.readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });

  const mod = { exports: {} };
  moduleCache.set(absPath, mod);
  const dir = path.dirname(absPath);

  const localRequire = (specifier) => {
    const resolvedTs = resolveTsFile(specifier, dir);
    if (resolvedTs) {
      return loadTsModule(resolvedTs);
    }
    return require(specifier);
  };

  const fn = new Function("exports", "require", "module", "__filename", "__dirname", outputText);
  fn(mod.exports, localRequire, mod, absPath, dir);
  return mod.exports;
}

const ingest = loadTsModule(
  path.join(ROOT, "src", "lib", "catalogues", "foundation", "ingest.ts"),
);

const built = ingest.ingestFoundationCataloguesFromWorkspace(ROOT);
ingest.writeFoundationCataloguesToWorkspace(ROOT, built);

console.log("Generated versioned foundation catalogues in src/data/catalogues/foundation/:");
console.log(JSON.stringify(built.manifest, null, 2));
