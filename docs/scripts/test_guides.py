"""Check that the static directory, topic navigation and sample controls agree."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
import re
import unittest


ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids, self.stories, self.links, self.examples, self.stations = [], [], [], [], []
        self.feed(path.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        props = dict(attrs)
        if 'id' in props:
            self.ids.append(props['id'])
        if 'story' in props.get('class', '').split():
            self.stories.append(props['id'])
        if 'data-try' in props:
            self.examples.append(props['data-try'])
        if 'data-view-id' in props:
            self.stations.append(props['data-view-id'])
        for key in ('src', 'href', 'data-image'):
            if key in props:
                self.links.append((urlsplit(props[key]), 'data-search' in props))


class GuideTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pages = {path: Page(path) for path in [*ROOT.glob('*.html'), ROOT / 'demo/index.html']}

    def test_guide_coverage(self):
        directory = self.pages[ROOT / 'index.html']
        expected, examples = [], []
        for path, page in self.pages.items():
            if path.name == 'index.html':
                continue
            self.assertTrue(page.stories, path)
            for topic in page.stories:
                self.assertIn((urlsplit('#' + topic), False), page.links)
                expected.append(path.name + '#' + topic)
            examples.extend(page.examples)
        self.assertCountEqual([url.geturl() for url, listed in directory.links if listed], expected)
        script = (ROOT / 'assets/features.js').read_text(encoding='utf-8')
        self.assertCountEqual(examples, re.findall(r"^example\('([^']+)'", script, re.M))

    def test_local_links(self):
        for path, page in self.pages.items():
            self.assertEqual(len(page.ids), len(set(page.ids)), path)
            for link, _ in page.links:
                if link.scheme or link.netloc:
                    continue
                dest = (path.parent / link.path).resolve() if link.path else path
                self.assertTrue(dest.is_file(), (path, link))
                if link.fragment:
                    self.assertIn(link.fragment, self.pages[dest].ids, (path, link))
                for station in parse_qs(link.query).get('station', []):
                    self.assertIn(station, self.pages[dest].stations)
