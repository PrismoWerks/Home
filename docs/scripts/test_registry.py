import hashlib
import json
from pathlib import Path
import tempfile
import unittest
from PIL import Image
from registry import load_registry, merge, pixels, PRODUCTS, render


class RegistryTest(unittest.TestCase):
    def test_new_capture_replaces_curated_lead_without_changing_receipt(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp) / 'docs'
            root.mkdir()
            (root / 'README.md').write_text('Gallery')
            (root.parent / 'README.md').write_text('Products')
            pages = {'index.html': 'kuche-preview', 'kuche.html': 'kuche-hero'}
            for path, marker in pages.items():
                (root / path).write_text(f'<!-- {marker}:start -->\n<!-- {marker}:end -->')
            old = 'screenshots/verified/kuche/meal-planner-8653ce9108868f78.png'
            entry = dict(product='kuche', view='meal-planner', path=old, viewport=(1440, 1000),
                         product_name=PRODUCTS['kuche'], availability='implemented',
                         version='1.0', captured_at='2026-12-22T17:00:00Z')
            render(root, {'entries': [entry]})
            self.assertEqual(entry['path'], old)
            self.assertIn(old, (root / 'README.md').read_text())
            for page in pages:
                self.assertIn('screenshots/apps/k-recipes.png', (root / page).read_text())
            new = old.replace('8653ce9108868f78', 'a' * 16)
            render(root, {'entries': [dict(entry, path=new)]})
            for page in pages:
                self.assertIn(new, (root / page).read_text())
                self.assertNotIn('k-recipes.png', (root / page).read_text())

    def test_preserves_capture_on_failure_and_rejects_stale_build(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp)/'docs';root.mkdir()
            (root/'screenshots').mkdir()
            registry=root/'screenshots/registry.json'
            registry.write_text('{"schema":1,"entries":[],"watermarks":{}}')
            for product in PRODUCTS:(root/f'{product}.html').write_text('<main></main>')
            (root/'index.html').write_text('<!-- kids-preview:start -->\n<!-- kids-preview:end -->')
            (root/'kids.html').write_text('<main><!-- kids-hero:start -->\n<!-- kids-hero:end --></main>')
            (root/'README.md').write_text('Gallery')
            (root.parent/'README.md').write_text('Products')
            bundle=Path(temp)/'bundle';bundle.mkdir()
            image=bundle/'clubhouse.png'
            def write_bundle(seq,commit_time,commit,color):
                Image.new('RGB',(32,24),color).save(image)
                sha=hashlib.sha256(image.read_bytes()).hexdigest()
                pixel,size=pixels(image)
                row=dict(product='kids',product_name=PRODUCTS['kids'],version='1.0',source_commit=commit,source_commit_time=commit_time,view='clubhouse',path=image.name,platform='linux-web',viewport=size,captured_at='2026-12-24T17:00:00Z',sha256=sha,pixel_sha256=pixel,fixture_version='fictional-v1',validation='passed',availability='implemented',privacy_review='approved',sequence=seq)
                (bundle/'manifest.json').write_text(json.dumps(dict(schema=1,entries=[row])))
            write_bundle(1,'2026-12-20T00:00:00Z','a'*40,'red')
            merge(root,bundle);old=load_registry(root)['entries'][0]
            self.assertIn(old['path'], (root/'index.html').read_text())
            self.assertIn(old['path'], (root/'kids.html').read_text())
            self.assertIn('data-label="Robot Clubhouse"', (root/'kids.html').read_text())
            self.assertNotIn('verified-gallery', (root/'kids.html').read_text())
            write_bundle(2,'2026-12-21T00:00:00Z','b'*40,'red')
            merge(root,bundle)
            self.assertEqual(load_registry(root)['entries'][0],old)
            self.assertEqual(load_registry(root)['watermarks']['kids']['sequence'],2)
            write_bundle(3,'2026-12-20T00:00:00Z','a'*40,'blue')
            with self.assertRaises(ValueError):merge(root,bundle)
            self.assertEqual(load_registry(root)['entries'][0],old)
            write_bundle(4,'2026-12-22T00:00:00Z','c'*40,'blue')
            manifest = bundle/'manifest.json'
            retired = json.loads(manifest.read_text())
            retired['entries'][0].update(view='free-build', path='free-build.png')
            manifest.write_text(json.dumps(retired))
            image.rename(bundle/'free-build.png')
            merge(root,bundle)
            self.assertEqual(load_registry(root)['entries'], [old])
            (bundle/'free-build.png').rename(image)
            # A new capture run must not put either old room back on the site.
            for product, view in [('kids', 'treehouse'), ('prismocade', 'arcade-floor')]:
                write_bundle(5,'2026-12-23T00:00:00Z','d'*40,'blue')
                retired = json.loads(manifest.read_text())
                filename = view + '.png'
                retired['entries'][0].update(product=product, product_name=PRODUCTS[product], view=view, path=filename)
                manifest.write_text(json.dumps(retired))
                image.rename(bundle/filename)
                merge(root,bundle)
                self.assertEqual(load_registry(root)['entries'], [old])
                (bundle/filename).rename(image)
            write_bundle(5,'2026-12-23T00:00:00Z','d'*40,'blue')
            image.write_bytes(b'broken')
            with self.assertRaises(ValueError):merge(root,bundle)
            self.assertEqual(load_registry(root)['entries'][0],old)


if __name__=='__main__':unittest.main()
