"""Fabric Survival handoff helper. Python 3.9+, standard library only."""
import argparse
import concurrent.futures
import datetime
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import tempfile
import urllib.request
import zipfile

HERE = Path(__file__).resolve().parent


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def iris_options(pack):
    shaders = [f['path'].split('/')[1] for f in pack['files'] if f['path'].startswith('shaderpacks/')]
    require(len(shaders) == 1 and re.fullmatch(r'[a-zA-Z0-9_.-]+[.]zip', shaders[0]), 'Expected one shader pack')
    return 'enableShaders=true\nshaderPack=' + shaders[0] + '\n'


def default_options(resources):
    enabled = ['file/XK redstone display 26.3.0.zip', 'file/FreshAnimations_v1.11.2_26.1+.zip', 'file/Clear Glass.zip']
    require(set(enabled) <= set(resources), 'Missing default resource pack')
    return 'version:5136\nresourcePacks:' + json.dumps(['vanilla', *enabled], separators=(',', ':')) + '\nincompatibleResourcePacks:[]\n'


def prepare(plan_path):
    plan = json.loads(plan_path.read_text(encoding='utf-8-sig'))
    raw = (HERE / 'pack.json').read_bytes()
    key_data = (HERE / 'keys.json').read_bytes()
    require(sha(raw) == plan['pack'] and sha(key_data) == plan['keys'], 'Wrong manifest or key table')
    pack, keys = json.loads(raw), json.loads(key_data)
    require(pack['versionId'] == plan['version'] and pack['dependencies']['minecraft'] == '26.4',
            'Unsupported pack or Minecraft version')
    require(re.fullmatch(r'[0-9.]+-[0-9]+', pack['versionId']), 'Invalid version')
    changes = plan['changes']
    require(isinstance(changes, list) and len(changes) <= len(keys), 'Invalid changes')
    encoded = json.dumps(changes, separators=(',', ':')).encode()
    require(sha(encoded) == plan['checksum'], 'Incomplete or altered shortcut data')
    resources = []
    seen = set()
    for f in pack['files']:
        path = f['path']
        require(re.fullmatch(r"(mods/[-\w.+\[\] '&]+\.jar|(?:resourcepacks|shaderpacks)/[-\w.+\[\] '&]+\.zip)", path)
                and path.lower() not in seen, 'Invalid or duplicate file')
        seen.add(path.lower())
        require(f['downloads'][0].startswith('https://cdn.modrinth.com/data/'), 'Unexpected source')
        if path.startswith('resourcepacks/'):
            resources.append('file/' + path.split('/')[1])
    opts = default_options(resources)
    configs, used = {}, set()
    for index, value in changes:
        require(type(index) is int and 0 <= index < len(keys) and index not in used, 'Invalid key index')
        used.add(index)
        ident = keys[index][2]
        if ident.startswith('key_'):
            require(re.fullmatch(r'key\.(keyboard|mouse)\.[a-z0-9.]+', value), 'Invalid vanilla key')
            opts += ident + ':' + value + '\n'
        else:
            require(re.fullmatch(r'(?:[A-Z0-9_]+(?:,[A-Z0-9_]+){0,4})?', value), 'Invalid combination')
            filename, paths = ident.split('/')
            require(re.fullmatch('[a-z]+[.]json', filename), 'Invalid config')
            if filename == 'inventoryprofiles.json':
                filename = 'inventoryprofilesnext/' + filename
            for path in paths.split(','):
                obj = configs.setdefault('config/' + filename, {})
                for part in path.split('.'):
                    obj = obj.setdefault(part, {})
                obj['keys'] = value
    files = {'options.txt': opts, 'config/iris.properties': iris_options(pack)}
    files.update({p: json.dumps(v, indent=2) for p, v in configs.items()})
    return pack, files, plan['checksum'][:10]


def valid(path, f):
    return (path.is_file() and path.stat().st_size == f['fileSize'] and
            hashlib.sha512(path.read_bytes()).hexdigest() == f['hashes']['sha512'])


def verify(root, pack, files):
    bad = [f['path'] for f in pack['files'] if not valid(root / f['path'], f)]
    for name, text in files.items():
        path = root / name
        if not path.is_file():
            bad.append(name)
            continue
        actual = path.read_text(encoding='utf-8-sig')
        if name in ('options.txt', 'config/iris.properties'):
            if not set(text.splitlines()).issubset(actual.splitlines()):
                bad.append(name)
        elif json.loads(text) != json.loads(actual):
            bad.append(name)
    require(not bad, 'Missing or mismatched before first launch: ' + ', '.join(bad))
    print('Verified', len(pack['files']), 'downloads and', len(files), 'settings files in', root)


def populate(root, pack, files, cache):
    def fetch(f):
        path = root / f['path']
        path.parent.mkdir(exist_ok=True)
        if cache and valid(cache / f['path'], f):
            shutil.copyfile(cache / f['path'], path)
        else:
            req = urllib.request.Request(f['downloads'][0], headers={'User-Agent': 'Kihara-Ri/Fabric-Survival'})
            with urllib.request.urlopen(req, timeout=90) as res, path.open('xb') as out:
                shutil.copyfileobj(res, out)
        require(valid(path, f), 'Checksum mismatch: ' + f['path'])
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(fetch, pack['files']))
    for name, text in files.items():
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(text.encode())
    verify(root, pack, files)


def register(root, dest, name, loader, original):
    path = root / 'launcher_profiles.json'
    doc = json.loads(original)
    uid = sha(name.encode())[:32]
    require(uid not in doc['profiles'], 'Existing launcher profile')
    now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
    doc['profiles'][uid] = dict(name=name, type='custom', lastVersionId=loader,
                                gameDir=str(dest), created=now, lastUsed=now)
    with tempfile.NamedTemporaryFile(dir=root, prefix='launcher_profiles.', suffix='.bak', delete=False) as backup:
        backup.write(original)
    print('Local backup:', backup.name)
    with tempfile.NamedTemporaryFile(dir=root, delete=False) as tmp:
        tmp.write(json.dumps(doc, indent=2, ensure_ascii=False).encode())
    try:
        require(path.read_bytes() == original, 'Launcher settings changed, retry after closing launcher')
        os.replace(tmp.name, path)
    finally:
        Path(tmp.name).unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('plan', type=Path)
    parser.add_argument('--cache', type=Path, help='Optional existing instance. Reuse only hash-matched pack files.')
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--mrpack', type=Path)
    group.add_argument('--verify', type=Path, help='Imported game directory before first launch')
    group.add_argument('--new-dir', type=Path, help='New isolated game directory, not a launcher registration')
    group.add_argument('--official', type=Path, help='Closed official launcher root with exact Fabric version installed')
    args = parser.parse_args()
    pack, files, token = prepare(args.plan)
    name = 'Fabric-Survival-' + pack['versionId'] + '-' + token
    if args.verify:
        verify(args.verify, pack, files)
        return
    if args.mrpack:
        with zipfile.ZipFile(args.mrpack, 'x', zipfile.ZIP_DEFLATED) as out:
            out.writestr('modrinth.index.json', json.dumps(pack, indent=2))
            for path, text in files.items():
                out.writestr('overrides/' + path, text)
        print('Ready for import:', args.mrpack)
        return
    if args.official:
        root = args.official.resolve()
        loader = 'fabric-loader-' + pack['dependencies']['fabric-loader'] + '-' + pack['dependencies']['minecraft']
        meta = root / 'versions' / loader / (loader + '.json')
        require(meta.is_file() and json.loads(meta.read_bytes())['id'] == loader, 'Install matching Fabric first')
        profiles = root / 'launcher_profiles.json'
        require(not profiles.is_symlink(), 'Unexpected profile symlink')
        original = profiles.read_bytes()
        dest = root / 'instances' / name
        require(not dest.parent.is_symlink(), 'Unexpected instances symlink')
    else:
        dest = args.new_dir.absolute()
    require(not dest.exists() and not dest.is_symlink(), 'Target exists. Do not overwrite. Verify or choose another name.')
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest.parent, prefix='.fabric-install-') as scratch:
        stage = Path(scratch) / 'instance'
        stage.mkdir()
        populate(stage, pack, files, args.cache)
        require(not dest.exists() and not dest.is_symlink(), 'Target changed')
        stage.rename(dest)
    print('Installed files:', dest)
    if args.official:
        register(root, dest, name, loader, original)
        print('Registered profile:', name)


if __name__ == '__main__':
    main()
