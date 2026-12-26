"""BVH 形式の動きを読む。CMU の空手の収録に使う。"""
import math


def qmul(a, b):
    ax, ay, az, aw = a
    bx, by, bz, bw = b
    return (aw * bx + ax * bw + ay * bz - az * by,
            aw * by - ax * bz + ay * bw + az * bx,
            aw * bz + ax * by - ay * bx + az * bw,
            aw * bw - ax * bx - ay * by - az * bz)


def qaxis(axis, deg):
    s = math.sin(math.radians(deg) / 2)
    v = [0.0, 0.0, 0.0]
    v["XYZ".index(axis)] = s
    return (v[0], v[1], v[2], math.cos(math.radians(deg) / 2))


def qrot(q, v):
    x, y, z, _ = qmul(qmul(q, (v[0], v[1], v[2], 0.0)), (-q[0], -q[1], -q[2], q[3]))
    return (x, y, z)


class Bvh:
    def __init__(self, path):
        tok = open(path, encoding="ascii", errors="replace").read().split()
        self.joints = []          # [名前, 親の番号, ずらし, チャンネル]
        stack, i, last = [], 0, None
        while tok[i] != "MOTION":
            t = tok[i]
            if t in ("ROOT", "JOINT"):
                self.joints.append([tok[i + 1], stack[-1] if stack else None, (0, 0, 0), []])
                last = len(self.joints) - 1
                i += 2
            elif t == "End":      # 末端は使わないので読み飛ばす
                while tok[i] != "}":
                    i += 1
                i += 1
            elif t == "{":
                stack.append(last)
                i += 1
            elif t == "}":
                stack.pop()
                i += 1
            elif t == "OFFSET":
                self.joints[stack[-1]][2] = tuple(float(x) for x in tok[i + 1:i + 4])
                i += 4
            elif t == "CHANNELS":
                n = int(tok[i + 1])
                self.joints[stack[-1]][3] = tok[i + 2:i + 2 + n]
                i += 2 + n
            else:
                i += 1
        count = int(tok[i + 2])
        self.dt = float(tok[i + 5])
        values = [float(x) for x in tok[i + 6:]]
        width = sum(len(j[3]) for j in self.joints)
        self.frames = [values[k * width:(k + 1) * width] for k in range(count)]
        self.index = {j[0]: n for n, j in enumerate(self.joints)}

    def pose(self, f):
        """f コマ目の、名前ごとのワールド回転と位置"""
        row, k, out = self.frames[f], 0, []
        for name, parent, offset, channels in self.joints:
            q, p = (0.0, 0.0, 0.0, 1.0), list(offset)
            for ch in channels:
                v = row[k]
                k += 1
                if ch.endswith("rotation"):
                    q = qmul(q, qaxis(ch[0], v))
                else:
                    p["XYZ".index(ch[0])] = v
            if parent is not None:
                pq, pp = out[parent]
                p = [a + b for a, b in zip(pp, qrot(pq, p))]
                q = qmul(pq, q)
            out.append((q, tuple(p)))
        return {j[0]: out[n] for n, j in enumerate(self.joints)}
