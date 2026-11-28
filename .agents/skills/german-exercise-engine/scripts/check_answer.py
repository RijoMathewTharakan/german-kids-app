#!/usr/bin/env python3
"""German-aware answer checker for a language-learning platform.

Usage:
  python3 check_answer.py "der Hund" "Der Hund"
  python3 check_answer.py "Schule" "schule" --accept "die Schule"

Prints one JSON object: {"verdict": ..., "feedback_de": ..., "feedback_en": ...}

Verdicts (accept the first three as correct; show feedback for "almost_*"):
  correct              exact match after trimming, whitespace and end punctuation
  correct_variant      matches after umlaut/ß fallback (ae=ä, oe=ö, ue=ü, ss=ß)
  almost_capitalization  only letter case differs (nouns are capitalised in German)
  almost_typo          one-letter slip in a word of 5+ letters
  wrong
"""
import argparse
import json
import re
import sys
import unicodedata

PUNCT = " \t\n.,;:!?\"'«»„“”‚‘’"


def clean(s: str) -> str:
    s = unicodedata.normalize("NFC", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s.strip(PUNCT)


def fold(s: str) -> str:
    """Casefold and map umlauts/ß to their ASCII spellings, so 'Schüler' == 'Schueler'."""
    s = s.casefold()
    for a, b in (("ä", "ae"), ("ö", "oe"), ("ü", "ue"), ("ß", "ss")):
        s = s.replace(a, b)
    return s


def edit_distance(a: str, b: str) -> int:
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def check(given: str, expected: str, accept=()):
    g = clean(given)
    targets = [clean(expected)] + [clean(a) for a in accept]
    if not g:
        return "wrong", "Schreib bitte eine Antwort.", "Please type an answer."

    if g in targets:
        return "correct", "Richtig!", "Correct!"

    # Same letters, different case only
    for t in targets:
        # lower(), not casefold(): casefold() maps ß to ss and would hide the ß fallback case
        if g.lower() == t.lower() and g != t:
            if t[:1].isupper() and not g[:1].isupper():
                return ("almost_capitalization",
                        "Fast! Nomen schreibt man groß.",
                        "Almost! German nouns start with a capital letter.")
            return ("almost_capitalization",
                    "Fast! Achte auf Groß- und Kleinschreibung.",
                    "Almost! Check upper and lower case.")

    # Umlaut / ß fallback (keyboards without ä ö ü ß)
    if any(fold(g) == fold(t) for t in targets):
        return "correct_variant", "Richtig!", "Correct! (you can type ä ö ü ß too)"

    # Single typo in longer answers
    fg = fold(g)
    for t in targets:
        ft = fold(t)
        if len(ft) >= 5 and edit_distance(fg, ft) == 1:
            return ("almost_typo",
                    "Fast! Prüfe die Schreibweise noch einmal.",
                    "Almost! Check your spelling once more.")

    return "wrong", "Leider nicht richtig.", "Not quite."


def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument("expected")
    p.add_argument("given")
    p.add_argument("--accept", action="append", default=[], help="extra accepted answer")
    a = p.parse_args(argv)
    verdict, de, en = check(a.given, a.expected, a.accept)
    print(json.dumps({"verdict": verdict, "feedback_de": de, "feedback_en": en},
                     ensure_ascii=False))


if __name__ == "__main__":
    sys.exit(main())
