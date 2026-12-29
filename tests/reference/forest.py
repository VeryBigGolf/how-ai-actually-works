"""Writes forest.json: trees grown by scikit-learn that js/forest-model.js must match."""
import json, os
import numpy as np
from sklearn.tree import DecisionTreeClassifier

out = []
for seed in range(6):
    r = np.random.default_rng(seed)
    X = r.uniform(-1.6, 1.6, (80, 2)); y = ((X[:, 1] > np.sin(2.4 * X[:, 0]) * .7) ^ (r.random(80) < .15)).astype(int)
    X = X.astype(np.float32).astype(float)  # scikit-learn splits on 32-bit values
    for depth in (1, 2):
        m = DecisionTreeClassifier(max_depth=depth, random_state=0).fit(X, y); t = m.tree_
        n, imp, l, rr = t.weighted_n_node_samples, t.impurity, t.children_left[0], t.children_right[0]
        ask = r.uniform(-1.6, 1.6, (200, 2)).astype(np.float32).astype(float)
        out.append(dict(depth=depth, rows=[[*map(float, a), int(b)] for a, b in zip(X, y)], f=int(t.feature[0]), t=float(t.threshold[0]),
                        score=float((n[l] * imp[l] + n[rr] * imp[rr]) / n[0]), ask=ask.tolist(), says=m.predict(ask).tolist()))
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'forest.json'), 'w'))
