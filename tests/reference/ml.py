"""Writes ml.json: what scikit-learn answers for the same data the lessons' maths is tested on. Needs numpy, scipy, scikit-learn."""
import json, pathlib, numpy as np
from sklearn.linear_model import LinearRegression, LogisticRegression, ElasticNet
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.naive_bayes import MultinomialNB
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.neighbors import KNeighborsClassifier
from sklearn.cluster import KMeans, DBSCAN, AgglomerativeClustering
from sklearn.decomposition import PCA
from sklearn.metrics import roc_auc_score, silhouette_score, precision_recall_fscore_support, adjusted_rand_score
from scipy.special import erf

r = np.random.default_rng(0)
X = np.round(r.normal(size=(40, 2)), 3); y = ((X[:, 0] + .7 * X[:, 1] + .5 * r.normal(size=40)) > 0).astype(int)
F = np.round(r.normal(size=(30, 5)), 3); t = np.round(F @ [2, -1, 0, 0, .5] + 3 + .3 * r.normal(size=30), 3)
x1 = np.round(np.sort(r.uniform(0, 10, 25)), 3); y1 = np.round(np.sin(x1) + .1 * r.normal(size=25), 3)
B = np.round(np.vstack([r.normal(c, .4, (12, 2)) for c in ([0, 0], [3, 0], [1.5, 3])]), 3)
Q = np.round(r.normal(size=(12, 2)), 3); s = np.round(r.uniform(size=40), 2)
docs = ["win a free prize now", "free money win", "cheap prize money", "team lunch at noon", "see you at the meeting", "lunch with the team now"]; lab = [1, 1, 1, 0, 0, 0]; ask = ["free lunch", "win money at the meeting", "team prize"]
o = dict(X=X, y=y, F=F, t=t, x1=x1, y1=y1, B=B, Q=Q, s=s, docs=docs, lab=lab, ask=ask)
m = LinearRegression().fit(x1[:, None], y1); o["line"] = [m.coef_[0], m.intercept_]
m = LogisticRegression(C=1 / (40 * .05), tol=1e-10, max_iter=1000).fit(X[:, :1], y); o["logit"] = [m.coef_[0][0], m.intercept_[0]]
o["elastic"] = [[*(m := ElasticNet(alpha=a, l1_ratio=l, tol=1e-12, max_iter=100000).fit(F, t)).coef_, m.intercept_] for a, l in ((.1, 1), (.5, .5), (.3, .05))]
o["svm"] = []
for C, k in ((1, "linear"), (10, "linear"), (1, "rbf")):
    m = SVC(C=C, kernel=k, gamma=1, tol=1e-7).fit(X, y); o["svm"].append(dict(C=C, k=k, sv=sorted(m.support_.tolist()), f=m.decision_function(Q)))
o["tree"] = [DecisionTreeClassifier(criterion=c, max_depth=d, random_state=0).fit(X, y).score(X, y) for c in ("gini", "entropy") for d in (1, 2, 3)]
g = GradientBoostingRegressor(n_estimators=20, learning_rate=.3, max_depth=2, criterion="squared_error", random_state=0).fit(x1[:, None], y1); o["boost"] = g.predict(x1[:, None])
v = CountVectorizer(token_pattern=r"[a-z']+").fit(docs); o["nb"] = [MultinomialNB(alpha=a).fit(v.transform(docs), lab).predict_proba(v.transform(ask))[:, 1] for a in (1, .1)]
o["knn"] = [KNeighborsClassifier(5, metric=k).fit(X, y).predict_proba(Q)[:, 1] for k in ("euclidean", "manhattan", "cosine")]
k = KMeans(3, n_init=10, random_state=0).fit(B); o["inertia"] = k.inertia_; o["sil"] = silhouette_score(B, k.labels_)
o["dbscan"] = DBSCAN(eps=.45, min_samples=4).fit(B).labels_; o["hier"] = AgglomerativeClustering(3, linkage="average").fit(B).labels_
p = PCA(2).fit(X); o["pca"] = [*p.explained_variance_, *np.abs(p.components_[0])]
o["auc"] = roc_auc_score(y, s); o["prf"] = precision_recall_fscore_support(y, s >= .5, average="binary")[:3]
z = np.linspace(-6, 6, 25); o["erf"] = erf(z)
pathlib.Path(__file__).with_name("ml.json").write_text(json.dumps(o, default=lambda a: a.tolist() if hasattr(a, "tolist") else float(a)))
