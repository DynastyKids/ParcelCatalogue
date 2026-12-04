#!/usr/bin/env python3
"""Extract the public sorting catalogue from a MySQL dump (no database needed)."""
import json
import re
import sys
from pathlib import Path

source = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if source is None:
    raise SystemExit('Usage: python3 scripts/convert-sql.py path/to/dump.sql')
sql = source.read_text(encoding='utf-8')

def rows(table):
    match = re.search(r'INSERT INTO `'+re.escape(table)+r'` VALUES\s*(.*?);\s*\n', sql, re.S)
    if not match:
        raise ValueError(f'No INSERT found for {table}')
    text = match.group(1)
    result, row, value = [], [], ''
    quoted = escaped = False
    in_row = False
    was_quoted = False
    for ch in text:
        if quoted:
            if escaped:
                value += {'n':'\n', 'r':'\r', 't':'\t', '0':'\0', 'Z':'\x1a'}.get(ch, ch)
                escaped = False
            elif ch == '\\': escaped = True
            elif ch == "'": quoted = False
            else: value += ch
        elif ch == "'": quoted = True; was_quoted = True
        elif ch == '(' and not in_row: in_row = True; row = []
        elif in_row and ch in ',)':
            token = value.strip() if not was_quoted else value
            row.append(token if was_quoted else None if token == 'NULL' else int(token) if re.fullmatch(r'-?\d+', token) else float(token))
            value = ''; was_quoted = False
            if ch == ')': result.append(row); in_row = False
        elif in_row: value += ch
    if quoted or in_row: raise ValueError(f'Incomplete INSERT for {table}')
    return result

regions = [{'id': r[0], 'name': r[1]} for r in rows('planregions')]
columns = ['id', 'regionId', 'street', 'driver', 'zone', 'dock', 'chute', 'cage', 'bay', 'suburb', 'oddMin', 'oddMax', 'evenMin', 'evenMax', 'displayOrder', 'bold', 'status']
entries = [dict(zip(columns, r[:4] + r[5:])) for r in rows('planlists')]
out = Path(__file__).resolve().parent.parent / 'src/data/catalogue.json'
out.write_text(json.dumps({'regions': regions, 'entries': entries}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'Wrote {len(entries)} entries and {len(regions)} regions to {out}')
