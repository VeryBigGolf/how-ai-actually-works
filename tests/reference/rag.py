"""Writes rag.json: scores from scikit-learn that js/rag-model.js must match.
With --stop it prints scikit-learn's English stop words, which js/rag-model.js holds a copy of."""
import json, os, re, sys
from sklearn.feature_extraction.text import TfidfVectorizer, ENGLISH_STOP_WORDS
from sklearn.metrics.pairwise import cosine_similarity

here = os.path.dirname(os.path.abspath(__file__))
if "--stop" in sys.argv:
    print(" ".join(sorted(ENGLISH_STOP_WORDS)))
    sys.exit()
src = open(os.path.join(here, "../../js/rag-model.js")).read()
pages = [f"{a}: {b}" for a, b in re.findall(r"\['([A-Z]\w+)', '([^']+)'\]", src)]
asks = re.findall(r"'([^']+)'", re.findall(r"ASK = \[(.*?)\];", src, re.S)[0])
asks += ["library lunch LIBRARY homework pm", "", "xyzzy", "Is it open? open open mark", "ห้องสมุด library"]
v = TfidfVectorizer(stop_words="english")
P = v.fit_transform(pages)
cases = [dict(q=q, scores=cosine_similarity(v.transform([q]), P)[0].tolist()) for q in asks]
out = dict(pages=pages, words=v.get_feature_names_out().tolist(), idf=v.idf_.tolist(), P=P.toarray().tolist(), cases=cases)
json.dump(out, open(os.path.join(here, "rag.json"), "w"), ensure_ascii=False)
print(len(pages), "pages,", len(asks), "questions")
