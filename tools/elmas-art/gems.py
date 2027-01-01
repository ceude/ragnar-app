import sys, math
sys.path.insert(0, '/home/claude/blend')
from common import *

OUT = '/home/claude/blend/out/'


def gem(kind, path, res=256, samples=160):
    reset()
    world('courtyard.exr', 2.6, rot=0.6)
    if kind == 'red':
        g = brilliant('G', r=1.0, table=0.55, crown=0.36, pav=0.9)
        g.data.materials.append(gem_mat('ruby', (0.92, 0.03, 0.09), ior=1.77, absorb=1.1))
    else:
        g = brilliant('G', r=1.0, table=0.56, crown=0.34, pav=0.88)
        g.data.materials.append(gem_mat('dia', (0.97, 0.99, 1.0), ior=2.42, absorb=0.05))
    g.rotation_euler = (0, 0, math.radians(11))
    light('AREA', (0, -1.5, 6), 2200, size=3.0)
    light('AREA', (3.5, -3, 3.5), 900, size=1.2)
    light('AREA', (-4, -2, 3), 600, size=2.0, color=(1, 0.95, 0.9))
    light('POINT', (0.8, -2.2, 3.2), 250)
    camera((0, -3.9, 4.9), target=(0, 0, -0.18), lens=72)
    render(path, res=res, samples=samples)


if __name__ == '__main__':
    import os
    os.makedirs(OUT, exist_ok=True)
    which = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['red', 'white']
    for w in which:
        gem(w, OUT + 'gem_' + w + '.png')
