"""Trains the two small networks of the CNN lesson in PyTorch, writes js/cnn-weights.js (2 decimals)
and tests/reference/cnn.json, the answers js/cnn-model.js must match."""
import json, os
import torch, torch.nn as nn, torch.nn.functional as F

here = os.path.dirname(os.path.abspath(__file__))
NAMES = ["plus", "cross", "box"]

def shape(name, x, y, s):
    g = torch.zeros(8, 8)
    for i in range(s):
        if name == "plus": g[y + s // 2, x + i] = g[y + i, x + s // 2] = 1
        if name == "cross": g[y + i, x + i] = g[y + i, x + s - 1 - i] = 1
        if name == "box": g[y, x + i] = g[y + s - 1, x + i] = g[y + i, x] = g[y + i, x + s - 1] = 1
    return g

SIZES = {"plus": [3, 5], "cross": [3, 5], "box": [3, 4, 5]}
def centred(n, gen):
    X, Y = [], []
    for _ in range(n):
        k = int(torch.randint(3, (1,), generator=gen)); ss = SIZES[NAMES[k]]; s = ss[int(torch.randint(len(ss), (1,), generator=gen))]; o = (8 - s) // 2
        g = shape(NAMES[k], o, o, s); g = torch.where(torch.rand(8, 8, generator=gen) < .02, 1 - g, g)
        X.append(g); Y.append(k)
    return torch.stack(X), torch.tensor(Y)

class Cnn(nn.Module):
    def __init__(self):
        super().__init__(); self.conv = nn.Conv2d(1, 4, 3); self.out = nn.Linear(4, 3)
    def maps(self, x): return self.conv(x.unsqueeze(1))
    def forward(self, x): return self.out(F.relu(self.maps(x)).amax((2, 3)))

def train(net, X, Y, steps, wd):
    opt = torch.optim.AdamW(net.parameters(), 1e-2, weight_decay=wd)
    for _ in range(steps):
        opt.zero_grad(); F.cross_entropy(net(X), Y).backward(); opt.step()
    with torch.no_grad():
        for p in net.parameters(): p.copy_((p * 100).round() / 100)
    return net

def everywhere():
    return [(k, s, x, y) for k in range(3) for s in SIZES[NAMES[k]] for y in range(9 - s) for x in range(9 - s)]

if __name__ == "__main__":
    gen = torch.Generator().manual_seed(0); X, Y = centred(1500, gen); E = everywhere(); G = torch.stack([shape(NAMES[k], x, y, s) for k, s, x, y in E]); T = torch.tensor([e[0] for e in E])
    best = None
    for seed in range(12):
        torch.manual_seed(seed); net = train(Cnn(), X, Y, 900, .05); acc = (net(G).argmax(1) == T).float().mean().item(); m = F.softmax(net(G), 1)[range(len(T)), T].min().item()
        print(seed, round(acc, 3), round(m, 3), round((net(X).argmax(1) == Y).float().mean().item(), 3))
        if best is None or (acc, m) > best[0]: best = ((acc, m), net)
    cnn = best[1]; torch.manual_seed(0)
    dense = train(nn.Sequential(nn.Flatten(), nn.Linear(64, 16), nn.ReLU(), nn.Linear(16, 3)), X, Y, 400, .05)
    print("dense centred", (dense(X).argmax(1) == Y).float().mean().item(), "everywhere", (dense(G).argmax(1) == T).float().mean().item())
    r = lambda t: [[round(float(v), 2) for v in row] for row in t] if t.dim() > 1 else [round(float(v), 2) for v in t]
    W = dict(K=[r(k[0]) for k in cnn.conv.weight], b=r(cnn.conv.bias), W=r(cnn.out.weight.T), c=r(cnn.out.bias), D1=r(dense[1].weight.T), d1=r(dense[1].bias), D2=r(dense[3].weight.T), d2=r(dense[3].bias))
    open(os.path.join(here, "../../js/cnn-weights.js"), "w").write("/* Trained by tests/reference/cnn.py on centred drawings, rounded to 2 decimals. K, b: the four filters. W, c: the last layer.\n   D1 to d2: the ordinary network, trained on the same drawings. */\nconst CNN_W = " + json.dumps(W, separators=(",", ":")) + ";\n")
    cases = []
    for i in range(8):
        x = torch.rand(8, 8, generator=gen).round(decimals=2) if i % 2 else G[i * 17 % len(E)].clone(); y = i % 3
        cnn.zero_grad(); m = cnn.maps(x[None]); m.retain_grad(); s = cnn.out(F.relu(m).amax((2, 3))); F.cross_entropy(s, torch.tensor([y])).backward()
        cases.append(dict(x=x.tolist(), y=y, maps=m[0].tolist(), scores=s[0].tolist(), p=F.softmax(s, 1)[0].tolist(), dense=dense(x[None])[0].tolist(), delta=m.grad[0].tolist(), dK=cnn.conv.weight.grad[:, 0].tolist(), db=cnn.conv.bias.grad.tolist()))
    json.dump(cases, open(os.path.join(here, "cnn.json"), "w"))
