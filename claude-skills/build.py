#!/usr/bin/env python3
"""Validate the skills in .claude/skills/ and build one uploadable ZIP per skill.

    python3 claude-skills/build.py

Each ZIP holds one folder named like the skill, with SKILL.md at its top
(the layout claude.ai expects under Settings > Capabilities > Skills).
clawd-animation additionally gets the animation kit from the repository root
under kit/.
"""

import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILLS = ROOT / ".claude" / "skills"
DIST = ROOT / "claude-skills" / "dist"

SKIP_DIRS = {"__pycache__", "node_modules", ".git", "out"}
KIT_FILES = ["ANIMATION_GUIDE.md", "README.md", "LICENSE", "package.json", "package-lock.json",
             "render.mjs", "gpu_probe.mjs", "studio.html", "src", "docs/emotions.jpg", "docs/views.jpg"]


def frontmatter(text):
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if not m:
        raise ValueError("SKILL.md must start with a --- frontmatter block")
    block = m.group(1)
    name = re.search(r"^name:\s*(.+)$", block, re.M)
    desc = re.search(r"^description:\s*(.*?)(?=^\w[\w-]*:|\Z)", block, re.M | re.S)
    if not name or not desc:
        raise ValueError("frontmatter needs name and description")
    d = desc.group(1).strip()
    if d.startswith((">-", ">", "|")):
        d = d.split("\n", 1)[1] if "\n" in d else ""
    d = " ".join(d.split()).strip("'\"")
    return name.group(1).strip(), d


def validate(skill_dir):
    name, desc = frontmatter((skill_dir / "SKILL.md").read_text(encoding="utf-8"))
    errors = []
    if name != skill_dir.name:
        errors.append(f"name '{name}' != folder '{skill_dir.name}'")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", name) or len(name) > 64:
        errors.append("name must be lowercase letters, digits and hyphens, max 64 chars")
    if not desc or len(desc) > 1024:
        errors.append(f"description must be 1..1024 chars (is {len(desc)})")
    if re.search(r"<[a-zA-Z/]", desc):
        errors.append("description must not contain XML/HTML tags")
    return name, desc, errors


def add_tree(zf, src, arc_prefix):
    if src.is_file():
        zf.write(src, arc_prefix)
        return
    for p in sorted(src.rglob("*")):
        if any(part in SKIP_DIRS for part in p.relative_to(src).parts) or not p.is_file():
            continue
        if p.suffix == ".pyc":
            continue
        zf.write(p, f"{arc_prefix}/{p.relative_to(src).as_posix()}")


def main():
    DIST.mkdir(parents=True, exist_ok=True)
    failed = False
    for skill in sorted(p for p in SKILLS.iterdir() if (p / "SKILL.md").is_file()):
        name, desc, errors = validate(skill)
        if errors:
            failed = True
            print(f"FAIL {skill.name}: " + "; ".join(errors))
            continue
        out = DIST / f"{name}.zip"
        with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
            add_tree(zf, skill, name)
            if name == "clawd-animation":
                for rel in KIT_FILES:
                    add_tree(zf, ROOT / rel, f"{name}/kit/{rel}")
        with zipfile.ZipFile(out) as zf:
            bad = zf.testzip()
            n = len(zf.namelist())
        if bad:
            failed = True
            print(f"FAIL {name}: corrupt entry {bad}")
            continue
        print(f"ok   {name:20s} {out.stat().st_size / 1e6:5.2f} MB  {n:4d} files  description {len(desc)} chars")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
