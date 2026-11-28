import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(__file__))
from check_answer import check  # noqa: E402


class CheckAnswer(unittest.TestCase):
    def v(self, expected, given, **kw):
        return check(given, expected, **kw)[0]

    def test_exact(self):
        self.assertEqual(self.v("der Hund", "der Hund"), "correct")

    def test_trailing_punct_and_spaces(self):
        self.assertEqual(self.v("Ich bin müde", "  Ich  bin müde. "), "correct")

    def test_umlaut_fallback(self):
        self.assertEqual(self.v("Schüler", "Schueler"), "correct_variant")
        self.assertEqual(self.v("Straße", "Strasse"), "correct_variant")

    def test_noun_capitalisation(self):
        # check(given, expected): child typed lowercase, expected is a noun
        r = check("schule", "Schule")
        self.assertEqual(r[0], "almost_capitalization")
        self.assertIn("Nomen", r[1])

    def test_typo(self):
        self.assertEqual(self.v("Schule", "Schuel"), "wrong")  # transposition = 2 edits
        self.assertEqual(self.v("Schule", "Schulle"), "almost_typo")

    def test_short_word_no_typo_tolerance(self):
        self.assertEqual(self.v("Hund", "Hand"), "wrong")

    def test_wrong_article(self):
        self.assertEqual(self.v("der Hund", "die Hund"), "wrong")

    def test_accept_alternatives(self):
        self.assertEqual(self.v("Schule", "die Schule", accept=["die Schule"]), "correct")

    def test_empty(self):
        self.assertEqual(self.v("Schule", "  "), "wrong")


if __name__ == "__main__":
    unittest.main()
