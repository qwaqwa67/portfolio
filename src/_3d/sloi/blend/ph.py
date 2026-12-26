"""Свободные модели, материалы и свет с Poly Haven (CC0). Складывает в кэш вне репозитория: SLOI_CACHE."""
import os, json, urllib.request, sys

CACHE = os.environ.get('SLOI_CACHE', '/tmp/sloi-cache')
UA = {'User-Agent': 'Mozilla/5.0 (compatible; blend-fetch)'}


def _get(url, path):
    if os.path.exists(path) and os.path.getsize(path):
        return path
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r, open(path + '.part', 'wb') as f:
        f.write(r.read())
    os.replace(path + '.part', path)
    return path


def files(a):
    p = _get('https://api.polyhaven.com/files/' + a, f'{CACHE}/{a}/files.json')
    return json.load(open(p))


def model(a, res='2k'):
    g = files(a)['gltf']
    g = g.get(res) or g.get('1k') or next(iter(g.values()))
    g = g['gltf']
    d = f'{CACHE}/{a}'
    for n, f in g.get('include', {}).items():
        _get(f['url'], f'{d}/{n}')
    return _get(g['url'], f'{d}/{os.path.basename(g["url"])}')


def hdri(a, res='2k'):
    f = files(a)['hdri'][res]['hdr']
    return _get(f['url'], f'{CACHE}/{a}/{a}_{res}.hdr')


def tex(a, res='2k'):
    """словарь карт: Diffuse, Rough, nor_gl, Displacement, AO"""
    o = {}
    for k, v in files(a).items():
        if k in ('Diffuse', 'diff', 'Rough', 'nor_gl', 'Displacement', 'AO', 'Metal', 'col_01', 'Translucent') and res in v:
            f = v[res].get('jpg') or v[res].get('png')
            if f:
                o[k] = _get(f['url'], f'{CACHE}/{a}/{os.path.basename(f["url"])}')
    return o


if __name__ == '__main__':
    for x in sys.argv[2:]:
        r = {'m': model, 'h': hdri, 't': tex}[sys.argv[1]](x)
        print(x, r if isinstance(r, str) else list(r))
