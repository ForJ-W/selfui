import assert from "node:assert/strict";
import {
  cp,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  command,
  digest,
  integrity,
  jsonFile,
  npm,
  packageOrder,
  releaseTagPattern,
} from "./lib.mjs";

const root = process.cwd();
const output = path.join(root, "artifacts/ci");
const version = (await jsonFile(path.join(root, "package.json"))).version;
assert(releaseTagPattern.test(version), "CI 只生成从 1.0.0 起的正式版本发布产物");
const commit = command("git", ["rev-parse", "HEAD"], { capture: true });
await mkdir(path.join(output, "packages"), { recursive: true });
const scratch = await mkdtemp(path.join(os.tmpdir(), "selfui-pack-"));
try {
  const packages = [];
  for (const name of packageOrder) {
    const stage = path.join(scratch, name);
    await mkdir(stage);
    const original = JSON.parse(
      npm(
        [
          "pack",
          "--workspace",
          `@selfui/${name}`,
          "--pack-destination",
          stage,
          "--ignore-scripts",
          "--json",
        ],
        { capture: true },
      ),
    )[0];
    command("tar", ["-xzf", path.join(stage, original.filename), "-C", stage]);
    const metadataFile = path.join(stage, "package/package.json");
    const metadata = await jsonFile(metadataFile);
    assert.equal(metadata.name, `@selfui/${name}`);
    assert.equal(metadata.version, version);
    // 将源提交写入实际发布 tarball，而不是仅给 registry 旁挂一份未经绑定的记录。
    metadata.gitHead = commit;
    await writeFile(metadataFile, JSON.stringify(metadata, null, 2) + "\n");
    const packed = JSON.parse(
      npm(
        [
          "pack",
          path.join(stage, "package"),
          "--pack-destination",
          path.join(output, "packages"),
          "--ignore-scripts",
          "--json",
        ],
        { capture: true },
      ),
    )[0];
    const file = "packages/" + packed.filename;
    const bytes = await readFile(path.join(output, file));
    assert.equal(packed.integrity, integrity(bytes));
    packages.push({ name: metadata.name, file, integrity: integrity(bytes) });
  }
  const dist = path.join(root, "apps/lab/dist");
  await writeFile(
    path.join(dist, "selfui-release.json"),
    JSON.stringify({ version, commit }) + "\n",
  );
  const files = {};
  async function walk(directory, prefix = "") {
    for (const entry of (
      await readdir(directory, { withFileTypes: true })
    ).sort((a, b) => a.name.localeCompare(b.name))) {
      const name = prefix + entry.name;
      assert(!entry.isSymbolicLink(), "站点产物不允许链接");
      if (entry.isDirectory())
        await walk(path.join(directory, entry.name), name + "/");
      else
        files[name] = digest(await readFile(path.join(directory, entry.name)));
    }
  }
  await walk(dist);
  const siteFile = "site.tar.gz";
  command("tar", ["-czf", path.join(output, siteFile), "-C", dist, "."]);
  const site = {
    file: siteFile,
    integrity: integrity(await readFile(path.join(output, siteFile))),
    files,
  };
  await writeFile(
    path.join(output, "manifest.json"),
    JSON.stringify({ schema: 1, version, commit, packages, site }, null, 2) +
      "\n",
  );
  const directory = path.dirname(fileURLToPath(import.meta.url));
  await mkdir(path.join(output, "runner"), { recursive: true });
  for (const file of [
    "lib.mjs",
    "publish.mjs",
    "deploy.mjs",
    "runner-env.sh",
    "run.sh",
  ])
    await cp(path.join(directory, file), path.join(output, "runner", file));
  await cp(
    path.join(root, "deploy/mac-selfui/deploy.py"),
    path.join(output, "runner/deploy.py"),
  );
  console.log(
    `发布产物已绑定提交 ${commit}，版本 ${version}，${packages.length} 个包 / ${Object.keys(files).length} 个站点文件`,
  );
} finally {
  await rm(scratch, { recursive: true, force: true });
}
