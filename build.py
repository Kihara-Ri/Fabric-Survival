"""Build the Modrinth archive and static page from a pinned manifest."""
import hashlib, html, json, re, shutil, subprocess, sys, zipfile
from pathlib import Path
from agent import default_options, iris_options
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
captions = {'8xarMRgl':'玻璃连成一片', '50dA9Sha':'生物眨眼', 'dMP1Fvla':'低火', 'zROZDtXv':'唱片封面',
            '4ueVo9s5':'信号强度', 'WSIGi3v5':'盾牌与图腾缩小'}
keywords = {'smUP7V3r':'耐久','bEpr0Arc':'投影','uXXizFIs':'内存','gvQqBUqZ':'性能',
                'JygyCSA4':'批量','4I1XuqiY':'EMF','BVzZfTc1':'ETF','yBW8D80W':'动态照明',
                'nvQzSEkH':'识别 实体','mOgUt4GM':'配置','AANobbMI':'钠','iZ10HXDj':'FPS'}
previews = []
projects = {}
rows = {}
resources = []
paths = set()
for f in pack['files']:
    url, = f['downloads']
    project, version, filename = re.fullmatch(
        r'https://cdn\.modrinth\.com/data/(\w+)/versions/(\w+)/([^/?#]+)', url).groups()
    filename = unquote(filename)
    kind = 'shaderpack' if f['path'].startswith('shaderpacks/') else 'resourcepack' if filename.endswith('.zip') else 'mod'
    assert re.fullmatch(r"[\w.+\[\] '&-]+\.(jar|zip)", filename)
    assert f['path'] == kind + 's/' + filename and f['path'].lower() not in paths
    if kind == 'resourcepack':
        resources.append('file/' + filename)
    assert f['fileSize'] > 0 and project not in rows
    for key, size in [('sha1',40), ('sha512',128)]:
        assert re.fullmatch('[0-9a-f]{%d}' % size, f['hashes'][key])
    paths.add(f['path'].lower())
    name, info = html.escape(catalog[project]).split('|')
    section = 'shader' if kind == 'shaderpack' else kind
    url = f'https://modrinth.com/{section}/{project}'
    label = '资源包' if kind == 'resourcepack' else categories[project]
    projects[project] = (name,url)
    key = keywords.get(project,'')
    rows[project] = f'<li data-keywords="{key}" data-group="{label}"><a href="{url}/version/{version}">{name}</a><span>{info}</span></li>'
    if kind == 'resourcepack':
        state = '默认启用' if project in ('4ueVo9s5','50dA9Sha','8xarMRgl') else '手动启用'
        previews.append(f'<a class="pack" data-caption="{captions[project]}" href="{url}"><svg aria-hidden="true"><use href="icons.svg#{project}"/></svg><div><b>{name}</b><br>{state} · {info}</div><canvas width="162" height="50" data-id="{project}" aria-hidden="true"></canvas></a>')
assert rows and pack['formatVersion']==1 and pack['game']=='minecraft'
assert re.fullmatch(r'[0-9]+(?:[.][0-9]+)+-[0-9]+',pack['versionId'])
assert all(re.fullmatch(r'[0-9.]+',v) for v in pack['dependencies'].values())
archive = out / 'Fabric-Survival.mrpack'
with zipfile.ZipFile(archive,'w') as z:
    z.writestr(zipfile.ZipInfo('modrinth.index.json', (2026,12,21,20,43,14)), json.dumps(pack,indent=2), zipfile.ZIP_DEFLATED)
    if resources:
        options = default_options(resources)
        z.writestr(zipfile.ZipInfo('overrides/options.txt', (2026,12,21,20,43,14)), options, zipfile.ZIP_DEFLATED)
    iris = iris_options(pack)
    z.writestr(zipfile.ZipInfo('overrides/config/iris.properties'), iris, zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(archive) as z:
    assert not z.testzip() and json.loads(z.read('modrinth.index.json')) == pack
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
(out/'SHA256SUMS').write_text(f'{digest}  {archive.name}\n')
bindings=json.loads(Path("keys.json").read_text())
assert len(bindings)==len(set(row[2] for row in bindings))
revision = subprocess.check_output(['git','rev-parse','HEAD'], text=True).strip()
assert re.fullmatch('[a-f0-9]{40}',revision)
hashes = {f:hashlib.sha256(Path(f).read_bytes()).hexdigest() for f in ('agent.py','pack.json','keys.json')}
editor = dict(keys=bindings,pack=pack,options=options,iris=iris,revision=revision,hashes=hashes)
(site/"controls.json").write_text(json.dumps(editor,ensure_ascii=False,separators=(',',':')))
scenes = []
for block in Path('scenes.txt').read_text().strip().split('\n\n'):
    title,*entries = block.splitlines()
    points = []
    for entry in entries:
        coords,heading,detail = entry.split('|')
        ident,x,y = coords.split()
        name,url = projects[ident]
        points.append(dict(x=int(x),y=int(y),name=html.unescape(name),url=url,heading=heading,detail=detail))
    scenes.append(dict(title=title,points=points))
assert len(scenes)==6 and all(len(scene["points"])==4 for scene in scenes)
filters = ''.join(f'<option>{label}</option>' for label in ['资源包', *dict.fromkeys(categories.values())])
page = Path('page.html').read_text()
for key,val in {**pack['dependencies'],'count':len(rows),'jars':sum(path.startswith('mods/') for path in paths),'packs':len(resources),'mods':''.join(rows[i] for i in dict.fromkeys([*categories,*reversed(projects)]) if i in rows),
                'scenes':json.dumps(scenes,ensure_ascii=False).replace('<',r'\u003c'),'filters':filters,'previews':''.join(reversed(previews)),
                'mb':round(sum(f['fileSize'] for f in pack['files'])/1e6),
                'version':pack['versionId'],'size':round(archive.stat().st_size/1024,1)}.items():
    page = page.replace('@'+key+'@',str(val))
(site/'index.html').write_text(page)
for asset in ('share.png','share-cover.png','forest.js','scenes.js','gallery.js','controls.js','controls.css','icons.svg'):
    shutil.copy(asset,site)
print(pack['versionId'], len(rows), digest)
