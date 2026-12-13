"""Build the Modrinth archive and static page from a pinned manifest."""
import hashlib, html, json, re, shutil, sys, zipfile
from pathlib import Path
from urllib.parse import unquote

out = Path(sys.argv[1])
site = out / "site"
site.mkdir(parents=True, exist_ok=True)
pack = json.loads(Path('pack.json').read_text())
catalog = dict(line.split(' ', 1) for line in Path('catalog.txt').read_text().splitlines())
rows = {}
resources = []
paths = set()
for f in pack['files']:
    url, = f['downloads']
    project, version, filename = re.fullmatch(
        r'https://cdn\.modrinth\.com/data/(\w+)/versions/(\w+)/([^/?#]+)', url).groups()
    filename = unquote(filename)
    kind = 'resourcepack' if filename.endswith('.zip') else 'mod'
    assert re.fullmatch(r'[\w.+\[\]-]+\.(jar|zip)', filename)
    assert f['path'] == kind + 's/' + filename and f['path'].lower() not in paths
    if kind == 'resourcepack':
        resources.append('file/' + filename)
    assert f['fileSize'] > 0 and project not in rows
    for key, size in [('sha1',40), ('sha512',128)]:
        assert re.fullmatch('[0-9a-f]{%d}' % size, f['hashes'][key])
    paths.add(f['path'].lower())
    name, info = html.escape(catalog[project]).split('|')
    rows[project] = f'<li><a href="https://modrinth.com/{kind}/{project}/version/{version}">{name}</a><span>{info}</span></li>'
assert rows and pack['formatVersion']==1 and pack['game']=='minecraft'
assert re.fullmatch(r'[0-9]+(?:[.][0-9]+)+-[0-9]+',pack['versionId'])
assert all(re.fullmatch(r'[0-9.]+',v) for v in pack['dependencies'].values())
archive = out / 'Fabric-Survival.mrpack'
with zipfile.ZipFile(archive,'w') as z:
    z.writestr(zipfile.ZipInfo('modrinth.index.json'), json.dumps(pack,indent=2), zipfile.ZIP_DEFLATED)
    if resources:
        options = 'resourcePacks:' + json.dumps(['vanilla','fabric',*resources],separators=(',',':')) + '\n'
        z.writestr(zipfile.ZipInfo('overrides/options.txt'), options)
with zipfile.ZipFile(archive) as z:
    assert not z.testzip() and json.loads(z.read('modrinth.index.json')) == pack
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
(out/'SHA256SUMS').write_text(f'{digest}  {archive.name}\n')
page = Path('page.html').read_text()
for key,val in {**pack['dependencies'],'count':len(rows),'jars':len(rows)-len(resources),'packs':len(resources),'mods':''.join(rows.values()),
                'version':pack['versionId'],'size':round(archive.stat().st_size/1024,1)}.items():
    page = page.replace('@'+key+'@',str(val))
(site/'index.html').write_text(page)
for asset in ('share.png','forest.js'):
    shutil.copy(asset,site)
print(pack['versionId'], len(rows), digest)
