#!/usr/bin/env python3
"""Build a local lookup index from the official ASD-STE100 Issue 9 PDF.

The generated PDF, extracted text, and JSON index stay in the user's cache.
Do not commit or redistribute those generated files.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request
from datetime import datetime, timezone
from pathlib import Path


OFFICIAL_URL = "https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf"
ENTRY_RE = re.compile(
    r"^(?P<head>[A-Za-z][^()]{0,38}?)\s+\((?P<pos>[^)]+)\)(?P<comma>,?)(?:\s+|$)"
)
PAGE_RE = re.compile(r"\bPage\s+(?P<page>2-1-[A-Z]\d+)\b")
FORM_RE = re.compile(r"^[A-Z][A-Z0-9'’/ -]*(?:,\s*[A-Z0-9'’/ -]+)*,?$")


def default_cache_dir() -> Path:
    return (
        Path(tempfile.gettempdir())
        / "codex"
        / "simplify-technical-english"
        / "issue-9"
    )


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for block in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def validate_pdf(path: Path) -> None:
    if not path.is_file():
        raise RuntimeError(f"PDF does not exist: {path}")
    if path.stat().st_size < 100_000:
        raise RuntimeError(f"Downloaded file is unexpectedly small: {path}")
    with path.open("rb") as source:
        if source.read(5) != b"%PDF-":
            raise RuntimeError(f"Downloaded file is not a PDF: {path}")


def download_pdf(destination: Path, refresh: bool) -> None:
    if destination.exists() and not refresh:
        validate_pdf(destination)
        return

    destination.parent.mkdir(parents=True, exist_ok=True)
    request = urllib.request.Request(
        OFFICIAL_URL,
        headers={"User-Agent": "simplify-technical-english-skill/1.0"},
    )
    temporary_path: Path | None = None
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            with tempfile.NamedTemporaryFile(
                dir=destination.parent, prefix="issue-9-", suffix=".pdf", delete=False
            ) as temporary:
                temporary_path = Path(temporary.name)
                shutil.copyfileobj(response, temporary)
        validate_pdf(temporary_path)
        temporary_path.replace(destination)
    finally:
        if temporary_path is not None and temporary_path.exists():
            temporary_path.unlink()


def extract_text(pdf_path: Path, text_path: Path) -> None:
    executable = shutil.which("pdftotext")
    if executable is None:
        raise RuntimeError(
            "pdftotext is required. Install Poppler, then run this command again."
        )
    text_path.parent.mkdir(parents=True, exist_ok=True)
    result = subprocess.run(
        [executable, "-layout", str(pdf_path), str(text_path)],
        check=False,
        capture_output=True,
        text=True,
    )
    if result.returncode != 0:
        detail = result.stderr.strip() or result.stdout.strip() or "unknown error"
        raise RuntimeError(f"pdftotext failed: {detail}")
    if not text_path.is_file() or text_path.stat().st_size < 100_000:
        raise RuntimeError("The extracted PDF text is incomplete.")


def is_approved_headword(headword: str) -> bool:
    letters = [character for character in headword if character.isalpha()]
    return bool(letters) and all(character == character.upper() for character in letters)


def split_forms(value: str) -> list[str]:
    return [form.strip() for form in value.rstrip(",").split(",") if form.strip()]


def parse_dictionary(text_path: Path) -> tuple[list[dict[str, object]], int]:
    pages = text_path.read_text(encoding="utf-8", errors="replace").split("\f")
    entries: list[dict[str, object]] = []
    current: dict[str, object] | None = None
    dictionary_page_count = 0

    for pdf_page_number, page_text in enumerate(pages, start=1):
        page_match = PAGE_RE.search(page_text)
        if page_match is None:
            continue
        dictionary_page_count += 1
        page_id = page_match.group("page")

        for line in page_text.splitlines():
            entry_match = ENTRY_RE.match(line)
            if entry_match is not None:
                headword = entry_match.group("head").strip()
                status = "approved" if is_approved_headword(headword) else "not-approved"
                current = {
                    "headword": headword,
                    "part_of_speech": entry_match.group("pos").strip(),
                    "status": status,
                    "forms": [headword],
                    "page": page_id,
                    "pdf_page": pdf_page_number,
                }
                entries.append(current)
                continue

            first_column = line[:19].strip()
            if (
                current is not None
                and current["status"] == "approved"
                and first_column
                and FORM_RE.fullmatch(first_column)
                and not first_column.startswith("ASD-STE100")
            ):
                forms = current["forms"]
                assert isinstance(forms, list)
                for form in split_forms(first_column):
                    if form not in forms:
                        forms.append(form)

    approved_entries = [entry for entry in entries if entry["status"] == "approved"]
    rejected_entries = [entry for entry in entries if entry["status"] == "not-approved"]
    if not 700 <= len(approved_entries) <= 1_200:
        raise RuntimeError(
            f"Parsed {len(approved_entries)} approved entries; expected approximately 900."
        )
    if not 900 <= len(rejected_entries) <= 1_600:
        raise RuntimeError(
            f"Parsed {len(rejected_entries)} not-approved entries; expected approximately 1,200."
        )
    if dictionary_page_count < 200:
        raise RuntimeError(
            f"Parsed only {dictionary_page_count} dictionary pages; the PDF may have changed."
        )
    return entries, dictionary_page_count


def build_payload(
    entries: list[dict[str, object]], dictionary_page_count: int, pdf_path: Path
) -> dict[str, object]:
    approved_words = sorted(
        {
            form
            for entry in entries
            if entry["status"] == "approved"
            for form in entry["forms"]
            if isinstance(form, str)
        }
    )
    not_approved_words = sorted(
        {
            str(entry["headword"])
            for entry in entries
            if entry["status"] == "not-approved"
        }
    )
    return {
        "source": {
            "title": "ASD-STE100 Simplified Technical English",
            "issue": "9",
            "date": "2025-01-15",
            "url": OFFICIAL_URL,
            "sha256": sha256(pdf_path),
        },
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "notice": (
            "Local lookup index derived from the user's official PDF copy. "
            "Do not commit, upload, or redistribute this generated file."
        ),
        "dictionary_page_count": dictionary_page_count,
        "approved_entry_count": sum(
            entry["status"] == "approved" for entry in entries
        ),
        "not_approved_entry_count": sum(
            entry["status"] == "not-approved" for entry in entries
        ),
        "approved_word_count": len(approved_words),
        "not_approved_word_count": len(not_approved_words),
        "approved_words": approved_words,
        "not_approved_words": not_approved_words,
        "entries": entries,
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Build a private local word index from ASD-STE100 Issue 9."
    )
    parser.add_argument(
        "--cache-dir",
        type=Path,
        default=default_cache_dir(),
        help=(
            "Cache directory for the PDF, extracted text, and JSON index. "
            "Defaults to a writable system temporary directory."
        ),
    )
    parser.add_argument(
        "--pdf",
        type=Path,
        help="Use an existing official Issue 9 PDF instead of downloading it.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        help="JSON output path. Defaults to CACHE_DIR/issue-9-word-list.json.",
    )
    parser.add_argument(
        "--refresh",
        action="store_true",
        help="Download the official PDF again and rebuild the index.",
    )
    parser.add_argument(
        "--lookup",
        action="append",
        metavar="WORD",
        help="Return matching dictionary entries. Repeat to look up more than one word.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    cache_dir = args.cache_dir.expanduser().resolve()
    cache_dir.mkdir(parents=True, exist_ok=True, mode=0o700)
    pdf_path = (
        args.pdf.expanduser().resolve()
        if args.pdf is not None
        else cache_dir / "ASD-STE100_ISSUE9.pdf"
    )
    if args.pdf is None:
        download_pdf(pdf_path, args.refresh)
    else:
        validate_pdf(pdf_path)

    text_path = cache_dir / "ASD-STE100_ISSUE9.txt"
    output_path = (
        args.output.expanduser().resolve()
        if args.output is not None
        else cache_dir / "issue-9-word-list.json"
    )
    extract_text(pdf_path, text_path)
    entries, dictionary_page_count = parse_dictionary(text_path)
    payload = build_payload(entries, dictionary_page_count, pdf_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    if args.lookup:
        queries = [query.casefold() for query in args.lookup]
        matches = [
            entry
            for entry in entries
            if any(
                str(candidate).casefold() in queries
                for candidate in [entry["headword"], *entry["forms"]]
            )
        ]
        print(
            json.dumps(
                {
                    "queries": args.lookup,
                    "source_sha256": payload["source"]["sha256"],
                    "source_pdf": str(pdf_path),
                    "matches": matches,
                },
                indent=2,
                ensure_ascii=False,
            )
        )
    else:
        print(
            json.dumps(
                {
                    "output": str(output_path),
                    "source_sha256": payload["source"]["sha256"],
                    "approved_entries": payload["approved_entry_count"],
                    "not_approved_entries": payload["not_approved_entry_count"],
                    "approved_words": payload["approved_word_count"],
                    "not_approved_words": payload["not_approved_word_count"],
                }
            )
        )
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, RuntimeError, subprocess.SubprocessError) as error:
        print(f"error: {error}", file=sys.stderr)
        raise SystemExit(1)
