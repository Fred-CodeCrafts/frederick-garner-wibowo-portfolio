import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../src/content/", import.meta.url));
const output = path.join(root, "content-inventory.csv");

async function listJsonFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nestedFiles = await Promise.all(entries.map((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? listJsonFiles(fullPath) : [fullPath];
  }));
  return nestedFiles.flat().filter((file) => file.endsWith(".json")).sort();
}

function flatten(value, prefix = "", rows = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => flatten(item, `${prefix}[${index}]`, rows));
  } else if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, item]) => {
      flatten(item, prefix ? `${prefix}.${key}` : key, rows);
    });
  } else {
    rows.push([prefix, String(value ?? "")]);
  }
  return rows;
}

function escapeCell(value) {
  return `"${value.replaceAll('"', '""')}"`;
}

const files = await listJsonFiles(root);
const rows = [["content_file", "field", "value"]];

for (const file of files) {
  const relativePath = path.relative(root, file).replaceAll(path.sep, "/");
  const content = JSON.parse(await readFile(file, "utf8"));
  for (const [field, value] of flatten(content)) {
    rows.push([relativePath, field, value]);
  }
}

const csv = `\uFEFF${rows.map((row) => row.map(escapeCell).join(",")).join("\r\n")}\r\n`;
await writeFile(output, csv, "utf8");
console.log(`Exported ${rows.length - 1} content fields to ${path.relative(process.cwd(), output)}.`);
