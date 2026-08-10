#!/usr/bin/env node

/**
 * Build a private lookup index from the official ASD-STE100 Issue 9 PDF.
 *
 * The script uses Node.js and a pinned PDF.js package. It does not use Poppler,
 * Python, a browser, or native PDF-rendering dependencies.
 */

import { createHash } from "node:crypto";
import {
  chmod,
  mkdir,
  mkdtemp,
  open,
  readdir,
  readFile,
  rename,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { createRequire } from "node:module";
import { homedir, tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { spawnSync } from "node:child_process";

const OFFICIAL_URL =
  "https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf";
const OFFICIAL_SHA256 =
  "d1f4ea9e7cd6e46b47aa9057209f99e78c0e9cfc4e27a5b07895b05c1a166431";
const PDFJS_VERSION = "3.11.174";
const PDFJS_INTEGRITY =
  "sha512-TdTZPf1trZ8/UFu5Cx/GXB7GZM30LT+wWUNfsi6Bq8ePLnb+woNKtDymI2mxZYBpMbonNFqKmiz684DIfnd8dA==";
const PDFJS_TREE_SHA256 =
  "43c19b6350a430f70cdeb6261bca83c0fe6ea07621ebaaaf96d793250a495a3f";
const EXPECTED_ENTRIES_SHA256 =
  "8b3350ac544cc80b3f9bb2129e04cf6acd67c3a9e3d3bdd0e9be01fcdf7c4488";
const EXPECTED_APPROVED_WORDS_SHA256 =
  "9aaf713f98771b9b2443653e7757ca5ff1acd92ddb6f5f8dccbb874ae9b9ca77";
const EXPECTED_NOT_APPROVED_WORDS_SHA256 =
  "07130bf0559262aa67ee678efffeb700cf1050e95b1363f13f5695d12da09178";
const POS_PATTERN = "adj|adv|art|conj|n|prefix|prep|pron|v";
const ENTRY_PATTERN = new RegExp(`^(.+?)\\s+\\((${POS_PATTERN})\\),?`, "i");
const PAGE_PATTERN = /Page\s*2\s*-\s*1\s*-\s*([A-Z])\s*(\d+)/i;
const FORM_PATTERN = /^[A-Z][A-Z0-9'’/ -]*$/;

function usage() {
  return `Build a private local word index from ASD-STE100 Issue 9.

Usage:
  node build_issue9_dictionary.mjs [options]

Options:
  --pdf PATH         Use an existing official Issue 9 PDF.
  --cache-dir PATH   Set the private cache directory.
  --output PATH      Set the JSON output path.
  --lookup WORD      Return matching entries. Repeat for more words.
  --refresh          Download the official PDF again and rebuild.
  --help             Show this help.

Requires Node.js 18 or newer. On first use, npm installs the exact pinned
PDF.js package into the private cache with optional native packages omitted.`;
}

function resolveUserPath(value) {
  if (value === "~") return homedir();
  if (value.startsWith(`~${sep}`)) return resolve(homedir(), value.slice(2));
  return resolve(value);
}

function parseArgs(argv) {
  const options = {
    cacheDir: join(
      tmpdir(),
      "codex",
      "simplify-technical-english",
      "issue-9",
    ),
    lookups: [],
    pdf: null,
    output: null,
    refresh: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--help") {
      process.stdout.write(`${usage()}\n`);
      process.exit(0);
    }
    if (argument === "--refresh") {
      options.refresh = true;
      continue;
    }
    if (["--cache-dir", "--lookup", "--output", "--pdf"].includes(argument)) {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) {
        throw new Error(`${argument} requires a value.`);
      }
      index += 1;
      if (argument === "--lookup") options.lookups.push(value);
      if (argument === "--cache-dir") options.cacheDir = resolveUserPath(value);
      if (argument === "--output") options.output = resolveUserPath(value);
      if (argument === "--pdf") options.pdf = resolveUserPath(value);
      continue;
    }
    throw new Error(`Unknown option: ${argument}\n\n${usage()}`);
  }

  options.cacheDir = resolve(options.cacheDir);
  return options;
}

async function validatePdf(path) {
  const details = await stat(path).catch(() => null);
  if (!details?.isFile()) throw new Error(`PDF does not exist: ${path}`);
  if (details.size < 100_000) {
    throw new Error(`PDF is unexpectedly small: ${path}`);
  }
  const handle = await open(path, "r");
  try {
    const signature = Buffer.alloc(5);
    await handle.read(signature, 0, signature.length, 0);
    if (signature.toString("ascii") !== "%PDF-") {
      throw new Error(`File is not a PDF: ${path}`);
    }
  } finally {
    await handle.close();
  }
}

async function validateOfficialPdf(path) {
  await validatePdf(path);
  const actualSha256 = await sha256(path);
  if (actualSha256 !== OFFICIAL_SHA256) {
    throw new Error(
      `PDF SHA-256 is ${actualSha256}; expected the official Issue 9 SHA-256 ${OFFICIAL_SHA256}. Refusing to label or index an unverified PDF.`,
    );
  }
  return actualSha256;
}

async function downloadPdf(destination, refresh) {
  if (!refresh) {
    try {
      return await validateOfficialPdf(destination);
    } catch (error) {
      if (error.code !== "ENOENT" && !String(error.message).includes("does not exist")) {
        throw error;
      }
    }
  }

  await mkdir(dirname(destination), { recursive: true, mode: 0o700 });
  let response;
  try {
    response = await fetch(OFFICIAL_URL, {
      headers: { "User-Agent": "simplify-technical-english-skill/2.0" },
      redirect: "follow",
      signal: AbortSignal.timeout(60_000),
    });
  } catch (error) {
    throw new Error(
      `Cannot download the official PDF. Allow network access to www.asd-ste100.org or use --pdf PATH. ${error.message}`,
    );
  }
  if (!response.ok) {
    throw new Error(`Official PDF download failed with HTTP ${response.status}.`);
  }

  const temporaryDirectory = await mkdtemp(join(dirname(destination), ".download-"));
  const temporaryPath = join(temporaryDirectory, basename(destination));
  try {
    await writeFile(temporaryPath, new Uint8Array(await response.arrayBuffer()), {
      mode: 0o600,
    });
    const actualSha256 = await validateOfficialPdf(temporaryPath);
    await rename(temporaryPath, destination);
    await chmod(destination, 0o600);
    return actualSha256;
  } finally {
    await rm(temporaryDirectory, { recursive: true, force: true });
  }
}

async function sha256(path) {
  const digest = createHash("sha256");
  digest.update(await readFile(path));
  return digest.digest("hex");
}

function valueSha256(value) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

async function directoryTreeSha256(root) {
  const files = [];
  async function collect(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    entries.sort((left, right) =>
      left.name < right.name ? -1 : left.name > right.name ? 1 : 0,
    );
    for (const entry of entries) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) await collect(path);
      else if (entry.isFile()) files.push(path);
      else throw new Error(`Unexpected PDF.js package entry: ${path}`);
    }
  }
  await collect(root);
  files.sort((left, right) => {
    const leftPath = relative(root, left);
    const rightPath = relative(root, right);
    return leftPath < rightPath ? -1 : leftPath > rightPath ? 1 : 0;
  });
  const digest = createHash("sha256");
  for (const path of files) {
    digest.update(relative(root, path).split(sep).join("/"));
    digest.update("\0");
    digest.update(await readFile(path));
    digest.update("\0");
  }
  return digest.digest("hex");
}

async function pdfJsIsVerified(moduleRoot) {
  try {
    const metadata = JSON.parse(
      await readFile(join(moduleRoot, "package.json"), "utf8"),
    );
    return (
      metadata.version === PDFJS_VERSION &&
      (await directoryTreeSha256(moduleRoot)) === PDFJS_TREE_SHA256
    );
  } catch {
    return false;
  }
}

async function ensurePdfJs(cacheDir) {
  const runtimeDir = join(cacheDir, `pdfjs-dist-${PDFJS_VERSION}`);
  const moduleRoot = join(runtimeDir, "node_modules", "pdfjs-dist");
  const installedPackage = join(moduleRoot, "package.json");
  if (await pdfJsIsVerified(moduleRoot)) return moduleRoot;

  await rm(runtimeDir, { recursive: true, force: true });
  await mkdir(runtimeDir, { recursive: true, mode: 0o700 });
  await writeFile(
    join(runtimeDir, "package.json"),
    `${JSON.stringify(
      {
        private: true,
        dependencies: { "pdfjs-dist": PDFJS_VERSION },
      },
      null,
      2,
    )}\n`,
    { mode: 0o600 },
  );

  const npmCache = join(cacheDir, "npm-cache");
  await mkdir(npmCache, { recursive: true, mode: 0o700 });
  const result = spawnSync(
    "npm",
    [
      "install",
      "--omit=optional",
      "--ignore-scripts",
      "--no-audit",
      "--no-fund",
      "--package-lock=false",
      "--save-exact",
    ],
    {
      cwd: runtimeDir,
      encoding: "utf8",
      env: {
        ...process.env,
        npm_config_cache: npmCache,
        npm_config_fetch_retries: "1",
        npm_config_fetch_retry_maxtimeout: "3000",
        npm_config_fetch_retry_mintimeout: "1000",
        npm_config_fetch_timeout: "20000",
        npm_config_update_notifier: "false",
      },
      maxBuffer: 4 * 1024 * 1024,
      timeout: 60_000,
    },
  );
  if (result.error?.code === "ENOENT") {
    throw new Error("npm is required for the one-time PDF.js installation.");
  }
  if (result.error || result.status !== 0) {
    const detail = (result.stderr || result.stdout || result.error?.message || "")
      .trim()
      .slice(-2_000);
    throw new Error(
      `Cannot install pinned PDF.js ${PDFJS_VERSION}. Allow network access to registry.npmjs.org, then run the command again. ${detail}`,
    );
  }

  const metadata = JSON.parse(await readFile(installedPackage, "utf8"));
  if (metadata.version !== PDFJS_VERSION) {
    throw new Error(
      `Installed PDF.js ${metadata.version}; expected ${PDFJS_VERSION}. Remove ${runtimeDir} and try again.`,
    );
  }
  const actualTreeSha256 = await directoryTreeSha256(moduleRoot);
  if (actualTreeSha256 !== PDFJS_TREE_SHA256) {
    await rm(runtimeDir, { recursive: true, force: true });
    throw new Error(
      `Installed PDF.js content SHA-256 is ${actualTreeSha256}; expected ${PDFJS_TREE_SHA256}. The unverified package was removed.`,
    );
  }
  return moduleRoot;
}

function loadPdfJs(moduleRoot) {
  // PDF.js checks for rendering APIs during import. Text extraction does not
  // use them, so small shims avoid pulling in the optional native canvas module.
  globalThis.DOMMatrix ??= class DOMMatrix {};
  globalThis.Path2D ??= class Path2D {};
  const require = createRequire(import.meta.url);
  return require(join(moduleRoot, "legacy", "build", "pdf.js"));
}

function positionX(item) {
  return item.transform[4];
}

function positionY(item) {
  return item.transform[5];
}

function firstColumnText(items, wordX) {
  const sortedItems = items
    .filter((item) => item.str.trim())
    .sort((left, right) => positionX(left) - positionX(right));
  if (!sortedItems.length || positionX(sortedItems[0]) > wordX + 2) return "";

  let end = wordX;
  let text = "";
  for (const item of sortedItems) {
    const x = positionX(item);
    if (text && x - end > 8) break;
    if (text && x - end > 1.5) text += " ";
    text += item.str.trim();
    end = Math.max(end, x + Math.abs(item.width || 0));
  }
  return text.trim();
}

function normalizeWrappedText(text) {
  return text.replace(/-\s+/g, "").replace(/\s+/g, " ").trim();
}

function isApprovedHeadword(headword) {
  const letters = [...headword].filter((character) => /[A-Za-z]/.test(character));
  return letters.length > 0 && letters.every((letter) => letter === letter.toUpperCase());
}

function splitForms(text) {
  const unwrapped = normalizeWrappedText(text)
    .replace(/^\(/, "")
    .replace(/\)$/, "");
  return unwrapped
    .replace(/,$/, "")
    .split(/,\s*/)
    .map((form) => normalizeWrappedText(form))
    .filter((form) => form && FORM_PATTERN.test(form));
}

async function parseDictionary(pdfPath, moduleRoot) {
  const pdfjs = loadPdfJs(moduleRoot);
  const data = new Uint8Array(await readFile(pdfPath));
  const document = await pdfjs.getDocument({
    data,
    isEvalSupported: false,
    standardFontDataUrl: join(moduleRoot, "standard_fonts") + sep,
    verbosity: pdfjs.VerbosityLevel.ERRORS,
  }).promise;
  const entries = [];
  let dictionaryPageCount = 0;

  try {
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      const wordHeader = content.items.find((item) => item.str === "Word");
      const meaningHeader = content.items.find(
        (item) => item.str === "Approved meaning/",
      );
      if (!wordHeader || !meaningHeader) continue;

      const footer = content.items
        .filter((item) => positionY(item) > 50 && positionY(item) < 65)
        .sort((left, right) => positionX(left) - positionX(right))
        .map((item) => item.str)
        .join("");
      const pageMatch = footer.match(PAGE_PATTERN);
      if (!pageMatch) continue;

      dictionaryPageCount += 1;
      const printedPage = `2-1-${pageMatch[1].toUpperCase()}${pageMatch[2]}`;
      const wordX = positionX(wordHeader);
      const meaningX = positionX(meaningHeader);
      const rawLines = new Map();

      for (const item of content.items) {
        const x = positionX(item);
        const y = positionY(item);
        if (y <= 70 || y >= 700 || x < wordX - 1 || x >= meaningX + 1) {
          continue;
        }
        const key = y.toFixed(1);
        if (!rawLines.has(key)) rawLines.set(key, []);
        rawLines.get(key).push(item);
      }

      const lines = [...rawLines.entries()]
        .map(([key, items]) => ({
          y: Number(key),
          text: firstColumnText(items, wordX),
        }))
        .filter((line) => line.text)
        .sort((left, right) => right.y - left.y);

      const blocks = [];
      for (const line of lines) {
        const current = blocks.at(-1);
        if (!current || current.at(-1).y - line.y > 15) blocks.push([line]);
        else current.push(line);
      }

      for (const block of blocks) {
        let parsed = null;
        let consumedLineCount = 0;
        for (let count = 1; count <= block.length; count += 1) {
          const candidate = normalizeWrappedText(
            block
              .slice(0, count)
              .map((line) => line.text)
              .join(" "),
          );
          const match = candidate.match(ENTRY_PATTERN);
          if (!match) continue;
          parsed = {
            headword: normalizeWrappedText(match[1]),
            part_of_speech: match[2].toLowerCase(),
          };
          consumedLineCount = count;
          break;
        }
        if (!parsed) continue;

        const status = isApprovedHeadword(parsed.headword)
          ? "approved"
          : "not-approved";
        const forms = [parsed.headword];
        if (status === "approved") {
          for (const line of block.slice(consumedLineCount)) {
            for (const form of splitForms(line.text)) {
              if (!forms.includes(form)) forms.push(form);
            }
          }
        }
        entries.push({
          ...parsed,
          status,
          forms,
          page: printedPage,
          pdf_page: pageNumber,
        });
      }
    }
  } finally {
    await document.destroy();
  }

  const approvedEntryCount = entries.filter(
    (entry) => entry.status === "approved",
  ).length;
  const notApprovedEntryCount = entries.length - approvedEntryCount;
  if (dictionaryPageCount !== 286) {
    throw new Error(
      `Parsed ${dictionaryPageCount} dictionary pages; expected 286 from the verified official PDF.`,
    );
  }
  if (approvedEntryCount !== 876) {
    throw new Error(
      `Parsed ${approvedEntryCount} approved entries; expected 876 from the verified official PDF.`,
    );
  }
  if (notApprovedEntryCount !== 1_319) {
    throw new Error(
      `Parsed ${notApprovedEntryCount} not-approved entries; expected 1319 from the verified official PDF.`,
    );
  }
  const entriesSha256 = valueSha256(entries);
  if (entriesSha256 !== EXPECTED_ENTRIES_SHA256) {
    throw new Error(
      `Entry index SHA-256 is ${entriesSha256}; expected ${EXPECTED_ENTRIES_SHA256}. Refusing to write a silently corrupted index.`,
    );
  }
  return { dictionaryPageCount, entries };
}

function uniqueSorted(values) {
  return [...new Set(values)].sort();
}

function buildPayload(entries, dictionaryPageCount, sourceSha256) {
  const approvedWords = uniqueSorted(
    entries
      .filter((entry) => entry.status === "approved")
      .flatMap((entry) => entry.forms),
  );
  const notApprovedWords = uniqueSorted(
    entries
      .filter((entry) => entry.status === "not-approved")
      .map((entry) => entry.headword),
  );
  const approvedWordsSha256 = valueSha256(approvedWords);
  const notApprovedWordsSha256 = valueSha256(notApprovedWords);
  if (
    approvedWords.length !== 1_295 ||
    approvedWordsSha256 !== EXPECTED_APPROVED_WORDS_SHA256
  ) {
    throw new Error(
      `Approved word list failed its exact count or SHA-256 check (${approvedWords.length}, ${approvedWordsSha256}).`,
    );
  }
  if (
    notApprovedWords.length !== 1_257 ||
    notApprovedWordsSha256 !== EXPECTED_NOT_APPROVED_WORDS_SHA256
  ) {
    throw new Error(
      `Not-approved word list failed its exact count or SHA-256 check (${notApprovedWords.length}, ${notApprovedWordsSha256}).`,
    );
  }
  return {
    source: {
      title: "ASD-STE100 Simplified Technical English",
      issue: "9",
      date: "2025-01-15",
      url: OFFICIAL_URL,
      sha256: sourceSha256,
    },
    parser: {
      runtime: "Node.js >=18",
      package: "pdfjs-dist",
      version: PDFJS_VERSION,
      registry_integrity: PDFJS_INTEGRITY,
      package_tree_sha256: PDFJS_TREE_SHA256,
      optional_native_dependencies: false,
      entry_index_sha256: EXPECTED_ENTRIES_SHA256,
    },
    generated_at: new Date().toISOString(),
    notice:
      "Local lookup index derived from the user's official PDF copy. Do not commit, upload, or redistribute this generated file.",
    dictionary_page_count: dictionaryPageCount,
    approved_entry_count: entries.filter(
      (entry) => entry.status === "approved",
    ).length,
    not_approved_entry_count: entries.filter(
      (entry) => entry.status === "not-approved",
    ).length,
    approved_word_count: approvedWords.length,
    not_approved_word_count: notApprovedWords.length,
    approved_words: approvedWords,
    not_approved_words: notApprovedWords,
    entries,
  };
}

async function main() {
  const nodeMajorVersion = Number(process.versions.node.split(".")[0]);
  if (!Number.isInteger(nodeMajorVersion) || nodeMajorVersion < 18) {
    throw new Error(
      `Node.js 18 or newer is required; found ${process.versions.node}.`,
    );
  }
  const options = parseArgs(process.argv.slice(2));
  await mkdir(options.cacheDir, { recursive: true, mode: 0o700 });
  await chmod(options.cacheDir, 0o700);

  const pdfPath = options.pdf || join(options.cacheDir, "ASD-STE100_ISSUE9.pdf");
  const sourceSha256 = options.pdf
    ? await validateOfficialPdf(pdfPath)
    : await downloadPdf(pdfPath, options.refresh);

  const moduleRoot = await ensurePdfJs(options.cacheDir);
  const { dictionaryPageCount, entries } = await parseDictionary(
    pdfPath,
    moduleRoot,
  );
  const payload = buildPayload(
    entries,
    dictionaryPageCount,
    sourceSha256,
  );
  const outputPath =
    options.output || join(options.cacheDir, "issue-9-word-list.json");
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`, {
    mode: 0o600,
  });
  await chmod(outputPath, 0o600);

  if (options.lookups.length) {
    const queries = options.lookups.map((query) => query.toLocaleLowerCase("en-US"));
    const matches = entries.filter((entry) =>
      [entry.headword, ...entry.forms].some((candidate) =>
        queries.includes(candidate.toLocaleLowerCase("en-US")),
      ),
    );
    process.stdout.write(
      `${JSON.stringify(
        {
          queries: options.lookups,
          source_sha256: payload.source.sha256,
          source_pdf: pdfPath,
          matches,
        },
        null,
        2,
      )}\n`,
    );
    return;
  }

  process.stdout.write(
    `${JSON.stringify({
      output: outputPath,
      source_sha256: payload.source.sha256,
      approved_entries: payload.approved_entry_count,
      not_approved_entries: payload.not_approved_entry_count,
      approved_words: payload.approved_word_count,
      not_approved_words: payload.not_approved_word_count,
    })}\n`,
  );
}

main().catch((error) => {
  process.stderr.write(`error: ${error.message}\n`);
  process.exitCode = 1;
});
