"""Build the Modrinth archive and static page from a pinned manifest."""
import hashlib, html, json, re, shutil, sys, zipfile
from pathlib import Path
from urllib.parse import unquote

out = Path(sys.argv[1])
site = out / "site"
site.mkdir(parents=True, exist_ok=True)
pack = json.loads(Path('pack.json').read_text())
catalog = dict(line.split(' ', 1) for line in Path('catalog.txt').read_text().splitlines())
categories = {}
for line in Path('groups.txt').read_text().splitlines():
    label, *ids = line.split()
    for ident in ids:
        assert ident not in categories
        categories[ident] = label
captions = {'8xarMRgl':'玻璃连成一片', '50dA9Sha':'眨眼表情', 'dMP1Fvla':'低火', 'zROZDtXv':'唱片封面',
            '4ueVo9s5':'信号强度', 'WSIGi3v5':'小盾牌'}
previews = []
rows = {}
resources = []
paths = set()
for f in pack['files']:
    url, = f['downloads']
    project, version, filename = re.fullmatch(
        r'https://cdn\.modrinth\.com/data/(\w+)/versions/(\w+)/([^/?#]+)', url).groups()
    filename = unquote(filename)
    kind = 'resourcepack' if filename.endswith('.zip') else 'mod'
    assert re.fullmatch(r"[\w.+\[\] '&-]+\.(jar|zip)", filename)
    assert f['path'] == kind + 's/' + filename and f['path'].lower() not in paths
    if kind == 'resourcepack':
        resources.append('file/' + filename)
    assert f['fileSize'] > 0 and project not in rows
    for key, size in [('sha1',40), ('sha512',128)]:
        assert re.fullmatch('[0-9a-f]{%d}' % size, f['hashes'][key])
    paths.add(f['path'].lower())
    name, info = html.escape(catalog[project]).split('|')
    url = f'https://modrinth.com/{kind}/{project}'
    label = '资源包' if kind == 'resourcepack' else categories[project]
    rows[project] = f'<li data-group="{label}"><a href="{url}/version/{version}">{name}</a><span>{info}</span></li>'
    if kind == 'resourcepack':
        previews.append(f'<a class="pack" data-caption="{captions[project]}" href="{url}"><svg aria-hidden="true"><use href="icons.svg#{project}"/></svg><div><b>{name}</b><br>{info}</div><canvas width="162" height="50" data-id="{project}" aria-hidden="true"></canvas></a>')
assert rows and pack['formatVersion']==1 and pack['game']=='minecraft'
assert re.fullmatch(r'[0-9]+(?:[.][0-9]+)+-[0-9]+',pack['versionId'])
assert all(re.fullmatch(r'[0-9.]+',v) for v in pack['dependencies'].values())
archive = out / 'Fabric-Survival.mrpack'
with zipfile.ZipFile(archive,'w') as z:
    z.writestr(zipfile.ZipInfo('modrinth.index.json'), json.dumps(pack,indent=2), zipfile.ZIP_DEFLATED)
    if resources:
        options = 'resourcePacks:' + json.dumps(['vanilla',*resources],separators=(',',':')) + '\n'
        z.writestr(zipfile.ZipInfo('overrides/options.txt'), options)
with zipfile.ZipFile(archive) as z:
    assert not z.testzip() and json.loads(z.read('modrinth.index.json')) == pack
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
(out/'SHA256SUMS').write_text(f'{digest}  {archive.name}\n')
filters = ''.join(f'<option>{label}</option>' for label in ['资源包', *dict.fromkeys(categories.values())])
page = Path('page.html').read_text()
for key,val in {**pack['dependencies'],'count':len(rows),'jars':len(rows)-len(resources),'packs':len(resources),'mods':''.join(rows.values()),
                'filters':filters,'previews':''.join(reversed(previews)),
                'mb':round(sum(f['fileSize'] for f in pack['files'])/1e6),
                'version':pack['versionId'],'size':round(archive.stat().st_size/1024,1)}.items():
    page = page.replace('@'+key+'@',str(val))
(site/'index.html').write_text(page)
for asset in ('share.png','share-cover.png','forest.js','gallery.js','icons.svg'):
    shutil.copy(asset,site)
print(pack['versionId'], len(rows), digest)
