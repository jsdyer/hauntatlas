import json
import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from build import atlas_page, ROOT


class AtlasValidation(unittest.TestCase):
    def setUp(self):
        self.data = json.loads((ROOT / 'web' / 'atlas.json').read_text())
        self.first = self.data['stories'][0]

    def render(self):
        return atlas_page('{{INDEX}} {{REVIEW_DATE}}', self.data)

    def test_sources_available_without_script(self):
        self.first['title'] = '<script>Example</script>'
        page = self.render()
        self.assertNotIn('<script>', page)
        self.assertIn('&lt;script&gt;', page)
        self.assertIn('18 December 2026', page)
        self.assertEqual(page.count('<li>'), len(self.data['stories']))
        self.assertGreaterEqual(page.count('<a href="https://'), 2 * len(self.data['stories']))

    def test_duplicate_id(self):
        self.data['stories'].append(self.first)
        with self.assertRaises(ValueError):
            self.render()

    def test_orphan_pair_invalid_link_off_map_and_no_history(self):
        for key, value in [('related', 'missing'), ('recordSource', ['Source','javascript:void(0)']),
                           ('marker', [-2,4,6,7]), ('history', [])]:
            with self.subTest(key=key):
                before = self.first[key]
                self.first[key] = value
                with self.assertRaises(ValueError):
                    self.render()
                self.first[key] = before
