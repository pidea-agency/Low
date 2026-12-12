#!/usr/bin/env python3
"""Extract the reviewed public DDL for a disposable Supabase database."""

import argparse
import hashlib
import os
import re
from pathlib import Path

REVIEWED_SHA256 = "9484a90be8c5b8c87b0fd9548e95c9f9d18f2fb2aed7042223214ed0651266d8"
PUBLIC_TYPES = {
    "TABLE", "SEQUENCE", "SEQUENCE OWNED BY", "DEFAULT", "CONSTRAINT",
    "FK CONSTRAINT", "INDEX", "ROW SECURITY", "POLICY", "ACL",
}
SECTION = re.compile(
    r"^--\n-- Name: (.*?); Type: (.*?); Schema: (.*?); Owner: .*?\n--\n",
    re.MULTILINE,
)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path, help="New SQL file outside the repository")
    args = parser.parse_args()

    original = args.source.read_bytes()
    if hashlib.sha256(original).hexdigest() != REVIEWED_SHA256:
        parser.error("source differs from the reviewed export")

    output = args.output.resolve()
    repository = Path(__file__).resolve().parent.parent
    if output.is_relative_to(repository):
        parser.error("keep generated baseline SQL outside the repository")

    source = original.decode("utf-8")
    headers = list(SECTION.finditer(source))
    statements = []
    for header, next_header in zip(headers, headers[1:]):
        name, kind, schema = header.groups()
        if (schema == "public" and kind in PUBLIC_TYPES) or (
            name == "SCHEMA public" and kind == "ACL" and schema == "-"
        ):
            statements.append(source[header.end():next_header.start()].strip())

    with open(output, "x", encoding="utf-8", opener=private_file) as baseline:
        baseline.write("-- Reviewed Diwan public schema for disposable Supabase\n")
        baseline.write("SET LOCAL search_path = '';\n\n")
        baseline.write("\n\n".join(statements) + "\n")


def private_file(path, flags):
    return os.open(path, flags, 0o600)


if __name__ == "__main__":
    main()
