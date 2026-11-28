#!/usr/bin/env python3
"""Regenerate src/lib/__tests__/names-golden.json: what scripts/reference/coptic_names.py makes of a corpus of
names. names.test.ts (parity) fails if src/lib/names.ts answers any differently, so the shop's printed keepsakes
(which use the Python) always match the app's free preview (which uses the TS).

    python3 scripts/gen-names-golden.py
"""
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts" / "reference"))
import coptic_names as cn  # noqa: E402

OUT = ROOT / "src" / "lib" / "__tests__" / "names-golden.json"

# Everyday first names (English, Arabic in English letters, and a few with accents or apostrophes), names that
# exercise each sound rule and each looseKey fold, and odd characters NFKC turns into letters; plus every spelling
# on the list itself, and a few multi-word inputs.
CORPUS = """
Olivia Emma Ava Sophia Isabella Mia Amelia Harper Evelyn Abigail Emily Ella Elizabeth Camila Luna Sofia Avery
Scarlett Victoria Madison Aria Grace Chloe Penelope Layla Riley Zoey Nora Lily Eleanor Hannah Lillian Addison
Liam Noah Oliver Elijah James William Benjamin Lucas Henry Alexander Mason Michael Ethan Daniel Jacob Logan
Jackson Levi Sebastian Mateo Jack Owen Theodore Aiden Samuel Joseph John David Wyatt Matthew Luke Asher Carter
Fady Ramy Sherif Hany Nader Magdy Ashraf Ayman Bassem Emad Ehab Hossam Karim Medhat Nabil Osama Raafat Sameh
Saleh Mamdouh Wageeh Farah Nour Mariam Marina Mira Merna Nardeen Rania Sandy Shery Yara Youstina Verina Hala
Ghada Khalil Kerolos Kirollos Bishoy Abanoub Mina Mena Meena Menna Minna Shenouda Pakhom Fam Wissa Habib Tadros
Philopateer Marcos Morcos Andrew Antonios Ibrahim Ishak Youssef Boutros Boulos Girgis Gerges Demiana Dimiana
Maggie Peggy Reggie Quinn Max Mitch Jack Chris Ralph Tina Zoe Zoë Søren Łukasz Strauß José Renée O'Neil O’Neil D’Angelo
Jean-Paul Mary-Anne Cecilia Christina Catherine Verena Dolagi Rewis Kyros Abram Abraam Haʻaheo
Chad Charlotte Richard Psote Tareq Ægir Œdipe Đorđe Þór Yıldız Yusef Estephanos Haʼaheo
Ｍｉｎａ ｍａｒｙ Mªria Kº ʰany ᴹina
""".split() + ["Mina Ramzy", "Mina,Ramzy", "Shenouda Ⅲ", "Kerolos Abdelmalek Girgis", "Mary Anne Elizabeth"]


def main() -> None:
    names = cn.load()
    inputs = list(dict.fromkeys(CORPUS + [n for e in names for n in [e["name"], *e["also"]]]))
    cases = []
    for text in inputs:
        parts = cn.name_in_coptic(text, names)
        cases.append({"input": text, "coptic": [p["coptic"] for p in parts],
                      "entry": [p["entry"]["name"] if p["entry"] else None for p in parts]})
    OUT.write_text(json.dumps(cases, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)}: {len(cases)} cases")


if __name__ == "__main__":
    main()
