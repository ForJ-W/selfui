import path from "node:path";
import ts from "typescript";

const entries = {
  core: "index.tsx",
  application: "index.tsx",
  auth: "index.ts",
  account: "index.tsx",
};

// Read actual package entry points including aliases, classes, forwardRefs and
// export-star chains. Type aliases and lowercase host hooks aren't UI controls.
export function publicSurface(root) {
  const files = Object.entries(entries).map(([pkg, file]) =>
    path.join(root, "packages", pkg, "src", file),
  );
  const cfg = ts.readConfigFile(
    path.join(root, "tsconfig.json"),
    ts.sys.readFile,
  );
  if (cfg.error)
    throw new Error(
      ts.flattenDiagnosticMessageText(cfg.error.messageText, "\n"),
    );
  const { options } = ts.parseJsonConfigFileContent(cfg.config, ts.sys, root);
  const program = ts.createProgram(files, options);
  const checker = program.getTypeChecker();
  return Object.fromEntries(
    Object.keys(entries).map((pkg, index) => {
      const file = program.getSourceFile(files[index]);
      const module = file && checker.getSymbolAtLocation(file);
      if (!module) throw new Error("Missing public entry: " + pkg);
      const names = checker
        .getExportsOfModule(module)
        .filter((symbol) => {
          if (!/^[A-Z]/.test(symbol.name)) return false;
          if (symbol.flags & ts.SymbolFlags.Alias) {
            if (checker.getTypeOnlyAliasDeclaration(symbol)) return false;
            symbol = checker.getAliasedSymbol(symbol);
          }
          return !!(symbol.flags & ts.SymbolFlags.Value);
        })
        .map((symbol) => symbol.name)
        .sort();
      return [pkg, names];
    }),
  );
}

export function classifySurface(surface, collections, exceptions) {
  const errors = [],
    pending = [],
    composed = [];
  const native = {};
  for (const [collection, names] of Object.entries(collections)) {
    const pkg = collection === "chat" ? "application" : collection;
    (native[pkg] ??= []).push(...names);
  }
  for (const pkg of new Set([
    ...Object.keys(surface),
    ...Object.keys(native),
    ...Object.keys(exceptions),
  ])) {
    const actual = new Set(surface[pkg] ?? []);
    const direct = new Set(native[pkg] ?? []);
    const seen = new Set();
    function record(name) {
      if (!actual.has(name))
        errors.push(pkg + ": stale or missing public UI export " + name);
      if (seen.has(name))
        errors.push(pkg + ": duplicate native classification for " + name);
      seen.add(name);
    }
    for (const name of native[pkg] ?? []) record(name);
    for (const [name, owner] of Object.entries(
      exceptions[pkg]?.composed ?? {},
    )) {
      record(name);
      if (!direct.has(owner))
        errors.push(pkg + ": missing native composition owner " + owner);
      composed.push(pkg + "/" + name);
    }
    for (const name of exceptions[pkg]?.pending ?? []) {
      record(name);
      pending.push(pkg + "/" + name);
    }
    for (const name of actual)
      if (!seen.has(name))
        errors.push(pkg + ": unaccounted public UI export " + name);
  }
  return { errors, pending, composed };
}
