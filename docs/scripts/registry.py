#!/usr/bin/env python3
"""Validate and merge only reviewed application screenshot bundles."""
import argparse
from datetime import datetime
import hashlib
import html
import json
from pathlib import Path
import re
import shutil

from PIL import Image

PRODUCTS = {'home': 'Prismo Home', 'together': 'Prismo Together', 'kuche': 'Prismo Küche', 'kids': 'Prismo Kids', 'prismocade': 'Prismocade'}
RETIRED_VIEWS = {
    'kids': {'engineering', 'free-build', 'robot-lab', 'kids-dashboard', 'treehouse'},
    'prismocade': {'arcade-floor'},
}
ID = re.compile(r'^[a-z][a-z0-9-]{0,63}$')
SHA = re.compile(r'^[a-f0-9]{40}$')
DIGEST = re.compile(r'^[a-f0-9]{64}$')
FIELDS = {'product','product_name','version','source_commit','source_commit_time','view','path','platform','viewport','captured_at','sha256','pixel_sha256','fixture_version','validation','availability','privacy_review','sequence'}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def timestamp(value):
    require(isinstance(value, str), 'Missing timestamp')
    parsed = datetime.fromisoformat(value.replace('Z', '+00:00'))
    require(parsed.tzinfo is not None, 'Timestamp requires timezone')
    return parsed


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def pixels(path):
    with Image.open(path) as image:
        require(image.format == 'PNG', 'Only PNG images are accepted')
        require(not image.info, 'PNG metadata must be stripped at capture')
        require(image.width <= 3840 and image.height <= 2160, 'Screenshot exceeds allowed dimensions')
        return hashlib.sha256(image.convert('RGB').tobytes()).hexdigest(), [image.width, image.height]


def validate_entry(entry, base, bundle=False):
    require(isinstance(entry, dict) and set(entry) == FIELDS, 'Unexpected registry fields')
    product, view = entry['product'], entry['view']
    require(product in PRODUCTS and entry['product_name'] == PRODUCTS[product], 'Unknown product')
    require(isinstance(view, str) and ID.fullmatch(view), 'Invalid view')
    require(isinstance(entry['version'], str) and re.fullmatch(r'[A-Za-z0-9_.+-]{1,80}', entry['version']), 'Invalid version')
    require(SHA.fullmatch(entry['source_commit']), 'Invalid source commit')
    require(type(entry['sequence']) is int and entry['sequence'] > 0, 'Invalid capture sequence')
    require(entry['platform'] in ('linux-web','linux-native','windows-native','android'), 'Invalid platform')
    require(entry['availability'] in ('implemented','experimental'), 'Planned features cannot have verified captures')
    require(entry['validation'] == 'passed' and entry['privacy_review'] == 'approved', 'Capture is not reviewed and validated')
    require(isinstance(entry['fixture_version'], str) and ID.fullmatch(entry['fixture_version']), 'Invalid fixture version')
    require(timestamp(entry['captured_at']) >= timestamp(entry['source_commit_time']), 'Capture predates source')
    require(DIGEST.fullmatch(entry['sha256']) and DIGEST.fullmatch(entry['pixel_sha256']), 'Invalid checksum')
    expected = f'{view}.png' if bundle else f'screenshots/verified/{product}/{view}-{entry["sha256"][:16]}.png'
    require(entry['path'] == expected, 'Unsafe screenshot path')
    path = base / expected
    require(path.is_file() and not path.is_symlink() and path.resolve().is_relative_to(base.resolve()), 'Missing or unsafe screenshot')
    require(path.stat().st_size <= 12_000_000 and digest(path) == entry['sha256'], 'Screenshot checksum mismatch')
    pixel_hash, size = pixels(path)
    require(pixel_hash == entry['pixel_sha256'] and size == entry['viewport'], 'Screenshot pixel/viewport mismatch')
    return path


def load_registry(root):
    data = json.loads((root / 'screenshots/registry.json').read_text())
    require(set(data) == {'schema','entries','watermarks'} and data['schema'] == 1 and isinstance(data['entries'], list), 'Invalid registry')
    require(isinstance(data['watermarks'], dict) and set(data['watermarks']).issubset(PRODUCTS), 'Invalid capture watermarks')
    for marker in data['watermarks'].values():
        require(set(marker)=={'source_commit','source_commit_time','sequence','checked_at'},'Invalid capture watermark')
        require(SHA.fullmatch(marker['source_commit']) and type(marker['sequence']) is int and marker['sequence']>0,'Invalid capture watermark')
        timestamp(marker['source_commit_time']);timestamp(marker['checked_at'])
    seen = set()
    for entry in data['entries']:
        validate_entry(entry, root)
        key = entry['product'], entry['view']
        require(key not in seen, 'Duplicate product view')
        seen.add(key)
    return data


def merge(root, bundle):
    registry = load_registry(root)
    incoming = json.loads((bundle / 'manifest.json').read_text())
    require(set(incoming) == {'schema','entries'} and incoming['schema'] == 1 and incoming['entries'], 'Invalid capture bundle')
    entries = incoming['entries']
    require(len(entries) <= 30 and len({(x['product'], x['view']) for x in entries}) == len(entries), 'Duplicate or excessive capture views')
    require(len({(x['product'], x['source_commit'], x['sequence']) for x in entries}) == 1, 'Bundle must identify one source build')
    checked = [(entry, validate_entry(entry, bundle, True)) for entry in entries]
    require({p.name for p in bundle.iterdir()} == {'manifest.json', *(p.name for _,p in checked)}, 'Unexpected files in bundle')
    current = {(e['product'], e['view']): e for e in registry['entries']}
    # Reject old builds for the entire product, even if they introduce a new view.
    product = entries[0]['product']
    previous_rows=list(current.values())
    if product in registry['watermarks']:
        previous_rows.append(dict(registry['watermarks'][product],product=product))
    for previous in previous_rows:
        if previous['product'] != product:
            continue
        new = entries[0]
        require(timestamp(new['source_commit_time']) >= timestamp(previous['source_commit_time']), 'Older build cannot replace newer captures')
        require(new['sequence'] >= previous['sequence'], 'Older capture run cannot replace newer captures')
        require(new['source_commit_time'] != previous['source_commit_time'] or new['source_commit'] == previous['source_commit'], 'Ambiguous source ordering; review required')
    for entry, source in checked:
        # Older capture jobs may bundle retired scenes with current views.
        if entry['view'] in RETIRED_VIEWS.get(product, ()):
            continue
        key = entry['product'], entry['view']
        old = current.get(key)
        if old and old['pixel_sha256'] == entry['pixel_sha256'] and old['availability'] == entry['availability']:
            continue
        entry = dict(entry, path=f'screenshots/verified/{entry["product"]}/{entry["view"]}-{entry["sha256"][:16]}.png')
        target = root / entry['path']
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.exists():
            shutil.copyfile(source, target)
        validate_entry(entry, root)
        current[key] = entry
    latest=entries[0]
    registry['watermarks'][product]={'source_commit':latest['source_commit'],'source_commit_time':latest['source_commit_time'],'sequence':latest['sequence'],'checked_at':latest['captured_at']}
    registry['entries'] = sorted(current.values(), key=lambda row: (row['product'], row['view']))
    (root / 'screenshots/registry.json').write_text(json.dumps(registry, indent=2, ensure_ascii=False) + '\n')
    render(root, registry)


def replace_marked(path, start, end, contents):
    source = path.read_text()
    if start in source:
        before, tail = source.split(start, 1)
        _, after = tail.split(end, 1)
        source = before + start + '\n' + contents + '\n' + end + after
    else:
        if path.suffix == '.html':
            source = source.replace('</main>', start+'\n'+contents+'\n'+end+'\n</main>', 1)
        else:
            source += '\n'+start+'\n'+contents+'\n'+end+'\n'
    path.write_text(source)


# Product photography is separate from the build and review records below.
# A new technical capture should only appear on the site once it has a useful label.
VIEWS = {
    'home': {'desktop-today': 'Today', 'growth-dashboard': 'My plans', 'growth-import-review': 'Bring plans into Home'},
    'together': {'calendar': 'Family calendar'},
    'kuche': {'meal-planner': 'Weekly menu'},
    'kids': {
        'clubhouse': 'Robot Clubhouse', 'teens-dashboard': 'Teens', 'teens-planning': 'Study plans',
        'teens-spring': 'Spring', 'adulting-dashboard': 'Adulting', 'adulting-planning': 'Household plans',
        'adulting-autumn': 'Autumn', 'adulting-summer': 'Summer', 'adulting-transition': 'Moving to Home',
    },
    'prismocade': {
        'workshop': 'Workshop',
        'battlestation': 'PC Battlestation',
        'foosball': 'Tabletop foosball',
        'cabinet': 'Arcade cabinet',
        'record-player': 'Record player',
        'television': 'TV lounge',
        'telephone': 'Phone booth',
        'theme': 'Room editor',
    },
}


def photo(entry, label, eager=False):
    path = html.escape(entry['path'])
    width, height = entry['viewport']
    name = html.escape(label)
    alt = html.escape(label if label == entry['product_name'] else f"{entry['product_name']} · {label}")
    loading = '' if eager else ' loading="lazy"'
    return (f'<a class="photo" href="{path}" data-label="{name}">'
            f'<img src="{path}" width="{width}" height="{height}" alt="{alt}"{loading}></a>')


# Current product illustrations supersede these specific older screenshots.
# Keep the original receipts unchanged. The next reviewed capture of each view
# takes over both lead slots automatically when its content hash changes.
CURRENT_ILLUSTRATIONS = {
    'desktop-today-933c8bbcd098a761.png': ('home.png', 'Today'),
    'calendar-c77a48cd61713541.png': ('together.png', 'Family calendar'),
    'meal-planner-8653ce9108868f78.png': ('k-recipes.png', 'Recipes'),
}


def render(root, registry):
    rows = registry['entries']
    index = root / 'index.html'
    for product, views in VIEWS.items():
        entries = {e['view']: e for e in rows if e['product'] == product}
        views = views.copy()
        for view, entry in entries.items():
            replacement = CURRENT_ILLUSTRATIONS.get(Path(entry['path']).name)
            if replacement:
                filename, views[view] = replacement
                entries[view] = dict(entry, path='screenshots/apps/' + filename, viewport=(1440, 1000))
        pictures = [photo(entries[view], label, eager=i == 0)
                    for i, (view, label) in enumerate(views.items()) if view in entries]
        hero = '\n'.join(pictures)
        lead = next(iter(views))
        preview = photo(entries[lead], PRODUCTS[product], eager=product == 'home') if lead in entries else ''
        if product == 'kids' and lead not in entries:
            # Use the room artwork until a reviewed capture replaces it.
            room = dict(path='assets/robot-clubhouse.webp', viewport=(1672, 940), product_name=PRODUCTS[product])
            hero = (photo(room, views[lead], eager=True) + '\n' + hero).rstrip()
            preview = photo(room, PRODUCTS[product])
        for page, marker, content in ((index, f'{product}-preview', preview),
                                      (root / f'{product}.html', f'{product}-hero', hero)):
            if page.exists() and f'<!-- {marker}:start -->' in page.read_text():
                replace_marked(page, f'<!-- {marker}:start -->', f'<!-- {marker}:end -->', content)
    fragments=root/'product-readmes';fragments.mkdir(exist_ok=True)
    for product,name in PRODUCTS.items():
        content=[f'# {name} — verified application captures','', 'Actual running application with isolated fictional data.','']
        for entry in rows:
            if entry['product']==product:
                content.extend([f'## {entry["view"].replace("-", " ").title()}', '', f'![{entry["view"]}](../{entry["path"]})', '', f'{entry["availability"]} · {entry["version"]} · {entry["captured_at"][:10]}',''])
        if len(content)==4:content.append('Verified captures pending.')
        (fragments/f'{product}.md').write_text('\n'.join(content).rstrip()+'\n')
    table = ['| Product | View | Build | Capture |', '| --- | --- | --- | --- |']
    for e in rows:
        table.append(f'| {e["product_name"]} | {e["view"]} | {e["version"]} | [PNG]({e["path"]}) |')
    replace_marked(root/'README.md','<!-- verified-gallery:start -->','<!-- verified-gallery:end -->','\n'.join(table))
    root_readme = root.parent/'README.md'
    replace_marked(root_readme,'<!-- verified-gallery:start -->','<!-- verified-gallery:end -->','\n'.join(line.replace('](screenshots/','](docs/screenshots/') for line in table))


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('command',choices=('validate','merge','render','stale'))
    parser.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1])
    parser.add_argument('--bundle',type=Path)
    args=parser.parse_args()
    if args.command=='merge':
        require(args.bundle is not None,'Bundle is required')
        merge(args.root,args.bundle)
    else:
        registry=load_registry(args.root)
        if args.command=='render': render(args.root,registry)
        if args.command=='stale':
            from datetime import timezone
            for product in PRODUCTS:
                rows=[e for e in registry['entries'] if e['product']==product]
                if not rows or product not in registry['watermarks'] or (datetime.now(timezone.utc)-timestamp(registry['watermarks'][product]['checked_at'])).days>30:
                    print(product)


if __name__=='__main__':
    main()
