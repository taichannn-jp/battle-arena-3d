"""CC0 のアニメーション集から、ゲームのキャラに当てる関節の向きを取り出して motion_data.js を作る。

素材: Quaternius の Universal Animation Library 1 と 2 の無料版、KayKit の Character Pack の Adventurers と Skeletons 。
ここまでのライセンスは CC0 。
蹴り、跳び、宙返りなどは CMU Graphics Lab の収録。商用でも自由に使える。
The data used in this project was obtained from mocap.cs.cmu.edu.
The database was created with funding from NSF EIA-0196217.
BVH 版の入手先: https://github.com/una-dinosauria/cmu-mocap の data
使い方: python3 -I tools/retarget.py <UAL1の.glb> <UAL2の.glb> <Knight.glb> <Skeleton_Mage.glb> <CMUのdataフォルダ>

1コマは 43 個の数値。向きはすべてキャラから見たもの。前が +Z 、上が +Y 、左が +X 。
  腰・胸・頭の回転 3×4 、腰の高さの比 1 、
  上腕と前腕と太ももとすねの向き 左右で 8×3 、手に持つ武器の向き 左右で 2×3
"""
import json
import math
import os
import struct
import sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
from bvh import Bvh

FPS = 30

# 使う動き。名前: [つなげる元の動き] 。振り終わりの戻りは後ろに足す
CLIPS = {
    "slashA": ["Sword_Regular_A", "Sword_Regular_A_Rec"],
    "slashB": ["Sword_Regular_B", "Sword_Regular_B_Rec"],
    "slashC": ["Sword_Regular_C"],
    "swordBig": ["Sword_Attack"],
    "hook": ["Melee_Hook", "Melee_Hook_Rec"],
    "jab": ["Punch_Jab"],
    "cross": ["Punch_Cross"],
    "throw": ["OverhandThrow"],
    "claw": ["Zombie_Scratch"],
    # ここから KayKit 。突き・蹴り・魔法も試したが、本体の動きより小さく見えたので使わない
    "chopDown": ["1H_Melee_Attack_Chop"],
    "chopTwo": ["2H_Melee_Attack_Chop"],
    "spin": ["2H_Melee_Attack_Spin"],
    "dash": ["Sword_Dash_RM"],
    "shield": ["Shield_Dash_RM"],
    "combo": ["Sword_Regular_Combo"],
    "harvest": ["Farm_Harvest"],
    "seed": ["Farm_PlantSeed"],
    "dual": ["Dualwield_Melee_Attack_Chop"],
    "whirl": ["2H_Melee_Attack_Spinning"],
    "wide": ["2H_Melee_Attack_Slice"],
    "jumpChop": ["1H_Melee_Attack_Jump_Chop"],
    "shootTwo": ["2H_Ranged_Shoot"],
    "toss2": ["Throw"],
    "summon": ["Spellcast_Summon"],
    "cheer": ["Cheer"],
}
# 振りの区間を自動で決めるとずれる動きは、コマ番号を指定する
STRIKE = {"cheer": [4, 14]}

# CMU の収録から切り出す動き。名前: (収録, 始まり, 終わり, 振りの区間, (前に向ける部位, 角度))
# コマは 30fps で数える。角度は前が 0 、後ろが 180
CMU = {
    "kickFront": ("135_04", 76, 116, (91, 96), ("RightFoot", 0)),
    "kickRound": ("135_07", 175, 215, (190, 195), ("RightFoot", 0)),
    "kickSide": ("135_11", 134, 174, (149, 154), ("RightFoot", 0)),
    "kickBack": ("135_11", 134, 174, (149, 154), ("RightFoot", 180)),
    "axe": ("90_05", 48, 90, (63, 68), ("RightFoot", 0)),
    "knee": ("86_06", 793, 835, (808, 813), ("RightFoot", 0)),
    "sweep": ("85_14", 332, 374, (347, 352), ("RightFoot", 0)),
    "handSpin": ("85_14", 600, 642, (615, 620), ("hips", 0)),
    "backflip": ("90_19", 155, 197, (170, 175), ("hips", 0)),
    "dive": ("127_23", 10, 52, (23, 28), ("hips", 0)),
    "uppercut": ("86_01", 224, 266, (239, 244), ("RightHand", 0)),
    "woodchop": ("79_01", 67, 109, (82, 87), ("RightHand", 0)),
    "bow": ("79_86", 52, 107, (72, 77), ("LeftHand", 0)),
    "reach": ("02_05", 195, 237, (210, 215), ("RightHand", 0)),
    "push": ("81_10", 328, 370, (343, 348), ("RightHand", 0)),
}
CMU_SEGMENTS = [("LeftArm", "LeftForeArm"), ("LeftForeArm", "LeftHand"), ("RightArm", "RightForeArm"), ("RightForeArm", "RightHand"),
                ("LeftUpLeg", "LeftLeg"), ("LeftLeg", "LeftFoot"), ("RightUpLeg", "RightLeg"), ("RightLeg", "RightFoot")]

# 骨の名前は素材ごとに違う
BONES = {
    "hips": ("DEF-hips", "pelvis", "hips"), "chest": ("DEF-spine.003", "spine_03", "chest"), "head": ("DEF-head", "Head", "head"),
    "uaL": ("DEF-upper_arm.L", "upperarm_l", "upperarm.l"), "faL": ("DEF-forearm.L", "lowerarm_l", "lowerarm.l"), "haL": ("DEF-hand.L", "hand_l", "hand.l"),
    "uaR": ("DEF-upper_arm.R", "upperarm_r", "upperarm.r"), "faR": ("DEF-forearm.R", "lowerarm_r", "lowerarm.r"), "haR": ("DEF-hand.R", "hand_r", "hand.r"),
    "thL": ("DEF-thigh.L", "thigh_l", "upperleg.l"), "snL": ("DEF-shin.L", "calf_l", "lowerleg.l"), "ftL": ("DEF-foot.L", "foot_l", "foot.l"),
    "thR": ("DEF-thigh.R", "thigh_r", "upperleg.r"), "snR": ("DEF-shin.R", "calf_r", "lowerleg.r"), "ftR": ("DEF-foot.R", "foot_r", "foot.r"),
}
SEGMENTS = [("uaL", "faL"), ("faL", "haL"), ("uaR", "faR"), ("faR", "haR"),
            ("thL", "snL"), ("snL", "ftL"), ("thR", "snR"), ("snR", "ftR")]


def qmul(a, b):
    ax, ay, az, aw = a
    bx, by, bz, bw = b
    return (aw * bx + ax * bw + ay * bz - az * by,
            aw * by - ax * bz + ay * bw + az * bx,
            aw * bz + ax * by - ay * bx + az * bw,
            aw * bw - ax * bx - ay * by - az * bz)


def qinv(q):
    return (-q[0], -q[1], -q[2], q[3])


def qrot(q, v):
    x, y, z, _ = qmul(qmul(q, (v[0], v[1], v[2], 0.0)), qinv(q))
    return (x, y, z)


def qnorm(q):
    n = math.sqrt(sum(c * c for c in q)) or 1.0
    return tuple(c / n for c in q)


def unit(v):
    n = math.sqrt(sum(c * c for c in v)) or 1.0
    return tuple(c / n for c in v)


class Glb:
    def __init__(self, path):
        data = open(path, "rb").read()
        size = struct.unpack("<I", data[12:16])[0]
        self.json = json.loads(data[20:20 + size])
        rest = 20 + size
        length = struct.unpack("<I", data[rest:rest + 4])[0]
        self.bin = data[rest + 8:rest + 8 + length]
        self.nodes = self.json["nodes"]
        self.parent = {c: i for i, n in enumerate(self.nodes) for c in n.get("children", [])}
        self.index = {n.get("name"): i for i, n in enumerate(self.nodes)}
        self.anims = {a["name"]: a for a in self.json.get("animations", [])}

    def read(self, i):
        acc = self.json["accessors"][i]
        view = self.json["bufferViews"][acc["bufferView"]]
        width = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}[acc["type"]]
        code, size, scale = {5126: ("f", 4, 1.0), 5122: ("h", 2, 1 / 32767), 5120: ("b", 1, 1 / 127),
                             5123: ("H", 2, 1 / 65535), 5121: ("B", 1, 1 / 255)}[acc["componentType"]]
        stride = view.get("byteStride", width * size)
        start = view.get("byteOffset", 0) + acc.get("byteOffset", 0)
        out = []
        for k in range(acc["count"]):
            vals = struct.unpack_from("<" + code * width, self.bin, start + k * stride)
            out.append(tuple(v * scale for v in vals))
        return out

    def channels(self, name):
        anim = self.anims[name]
        tracks = {}
        for ch in anim["channels"]:
            s = anim["samplers"][ch["sampler"]]
            times = [t[0] for t in self.read(s["input"])]
            values = self.read(s["output"])
            if s.get("interpolation") == "CUBICSPLINE":
                values = values[1::3]
            tracks[(ch["target"]["node"], ch["target"]["path"])] = (times, values, s.get("interpolation", "LINEAR"))
        return tracks, max(t[0][-1] for t in tracks.values())

    def pose(self, tracks, t):
        """時刻 t の、各ノードのワールド回転と位置を返す関数"""
        cache = {}

        def local(i, path, default):
            tr = tracks.get((i, path))
            if not tr:
                return tuple(self.nodes[i].get(path, default))
            times, values, mode = tr
            if t <= times[0]:
                return values[0]
            if t >= times[-1]:
                return values[-1]
            k = next(j for j in range(1, len(times)) if times[j] >= t)
            if mode == "STEP":
                return values[k - 1]
            u = (t - times[k - 1]) / (times[k] - times[k - 1])
            a, b = values[k - 1], values[k]
            if path == "rotation" and sum(x * y for x, y in zip(a, b)) < 0:
                b = tuple(-x for x in b)
            v = tuple(x + (y - x) * u for x, y in zip(a, b))
            return qnorm(v) if path == "rotation" else v

        def world(i):
            if i in cache:
                return cache[i]
            r = local(i, "rotation", (0, 0, 0, 1))
            p = local(i, "translation", (0, 0, 0))
            s = local(i, "scale", (1, 1, 1))
            if i in self.parent:
                pr, pp, ps = world(self.parent[i])
                p = tuple(a + b for a, b in zip(pp, qrot(pr, tuple(x * y for x, y in zip(p, ps)))))
                r = qmul(pr, r)
                s = tuple(x * y for x, y in zip(s, ps))
            cache[i] = (qnorm(r), p, s)
            return cache[i]

        return world

    def bone(self, key):
        return next(self.index[n] for n in BONES[key] if n in self.index)


def frames_of(glb, name):
    """1つの動きを FPS でコマにする。戻り値はコマの列と、各コマの手の位置"""
    tracks, dur = glb.channels(name)
    rest = glb.pose({}, 0)
    rest_q = {k: rest(glb.bone(k))[0] for k in ("hips", "chest", "head", "haL", "haR")}
    rest_h = rest(glb.bone("hips"))[1][1]
    frames, hands = [], []
    for f in range(int(round(dur * FPS)) + 1):
        w = glb.pose(tracks, min(f / FPS, dur))
        pos = lambda k: w(glb.bone(k))[1]
        delta = lambda k: qnorm(qmul(w(glb.bone(k))[0], qinv(rest_q[k])))
        row = []
        for k in ("hips", "chest", "head"):
            row += delta(k)
        row.append(pos("hips")[1] / rest_h)
        for a, b in SEGMENTS:
            row += unit(tuple(y - x for x, y in zip(pos(a), pos(b))))
        # 手を横に広げた基本姿勢で剣を握ると、刃は前を向く
        for k in ("haL", "haR"):
            row += unit(qrot(delta(k), (0, 0, 1)))
        frames.append(row)
        chest = pos("chest")
        hands.append([tuple(a - b for a, b in zip(pos(k), chest)) for k in ("haL", "haR")])
    return frames, hands


def strike_window(hands):
    """手がいちばん速く動く所を、振りの区間とする"""
    speed = [0.0] + [max(math.dist(a[i], b[i]) for i in (0, 1)) for a, b in zip(hands, hands[1:])]
    peak = max(range(len(speed)), key=speed.__getitem__)
    lo, hi = peak, peak
    while lo > 1 and speed[lo - 1] > speed[peak] * 0.35:
        lo -= 1
    while hi < len(speed) - 1 and speed[hi + 1] > speed[peak] * 0.35:
        hi += 1
    return [max(lo - 1, 0), hi]


def glb_clip(files, sources):
    """glb の動きをつなげて1つにする"""
    frames, hands, first = [], [], None
    for src in sources:
        glb = next((g for g in files if src in g.anims), None)
        if glb is None:
            raise SystemExit("動きが見つかりません: " + src)
        f, h = frames_of(glb, src)
        if first is None:
            first = len(f)
        frames += f
        hands += h
    return {"n": len(frames), "strike": strike_window(hands[:first]),
            "d": [round(v, 3) for row in frames for v in row]}


BVH_CACHE = {}


def cmu_take(cmu, take):
    """CMU の収録を読む。コマ番号はすべて 30fps で数える"""
    if take not in BVH_CACHE:
        bvh = Bvh(os.path.join(cmu, "%03d" % int(take.split("_")[0]), take + ".bvh"))
        step = max(1, round(1 / FPS / bvh.dt))
        count = len(bvh.frames) // step
        feet = ("LeftFoot", "RightFoot")
        floor = min(bvh.pose(f * step)[k][1][1] for f in range(1, count, 3) for k in feet)
        heights = sorted(bvh.pose(f * step)["Hips"][1][1] for f in range(1, count, 5))
        BVH_CACHE[take] = (bvh, step, floor, heights[int(len(heights) * 0.7)] - floor)
    return BVH_CACHE[take]


def cmu_clip(cmu, take, start, end, strike, aim=("hips", 0)):
    """収録の start から end を切り出す。aim は (前に向けたい部位, 向ける角度)"""
    bvh, step, floor, stand = cmu_take(cmu, take)
    at = lambda f: bvh.pose(min(max(f, 1) * step, len(bvh.frames) - 1))
    limb, degrees = aim
    if limb == "hips":
        fx, _, fz = qrot(at(start)["Hips"][0], (0, 0, 1))
    else:
        hit = at(strike[1])
        fx = hit[limb][1][0] - hit["Hips"][1][0]
        fz = hit[limb][1][2] - hit["Hips"][1][2]
    half = (math.radians(degrees) - math.atan2(fx, fz)) / 2
    turn = (0.0, math.sin(half), 0.0, math.cos(half))
    rows = []
    for f in range(start, end + 1):
        w = at(f)
        row = []
        for k in ("Hips", "Spine1", "Head"):
            row += qnorm(qmul(turn, w[k][0]))
        row.append((w["Hips"][1][1] - floor) / stand)
        for a, b in CMU_SEGMENTS:
            row += unit(qrot(turn, tuple(y - x for x, y in zip(w[a][1], w[b][1]))))
        row += [0.0] * 6          # 手の向きが分からないので、武器の向きは本体のまま
        rows.append(row)
    return {"n": len(rows), "strike": [strike[0] - start, strike[1] - start], "d": [round(v, 3) for r in rows for v in r]}


def main(paths):
    *paths, cmu = paths
    files = [Glb(p) for p in paths]
    out = {}
    for name, sources in CLIPS.items():
        out[name] = glb_clip(files, sources)
        out[name]["strike"] = STRIKE.get(name, out[name]["strike"])
    for name, spec in CMU.items():
        out[name] = cmu_clip(cmu, *spec)
    for name in out:
        print(f"{name:10s} {out[name]['n']:3d}コマ 振り {out[name]['strike']}")
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    with open(os.path.join(here, "motion_data.js"), "w", encoding="utf-8") as fp:
        fp.write("/* tools/retarget.py が作る。素材は Quaternius Universal Animation Library 1・2 と KayKit (CC0)、CMU mocap (mocap.cs.cmu.edu, NSF EIA-0196217) */\n")
        fp.write("window.MOTION_FPS=%d;window.MOTION_CLIPS=%s;\n" % (FPS, json.dumps(out, separators=(",", ":"))))


if __name__ == "__main__":
    main(sys.argv[1:])
