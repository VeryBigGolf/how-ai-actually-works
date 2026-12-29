> Replaced on 29 December 2026 by the 36-lesson plan in `DESIGN.md`. Kept as a record.

# Complete AI site: design

Three sample lessons (random forest, CNN and RAG) come first. Once Golf approves them, their style is used for about 50 topics.

## Why

Golf's students should go from zero to choosing, understanding and running any common AI model. They should understand it, not memorise it. Today 21 of the site's 35 screens need scrolling on a laptop, some main buttons are out of sight, and only four kinds of AI are taught.

## Goals

- A student always knows the point of the screen and what to click first.
- The concept comes first. The equations and proofs come after it, behind a link.
- Every equation used on the site is proved or derived somewhere on the site.
- Every major family of AI in use today has a lesson (see the topic list).
- Code uses the real libraries: scikit-learn, Optuna, PyTorch and others.

## Not in this version

- Research-only topics, such as Gaussian processes
- Accounts, grades, or running Python in the browser
- Updating the published page. That waits until Golf asks.

## What would make it a failure

- A main button that is off the screen
- A wall of text or equations before the student has touched anything
- Fake numbers. Everything shown is computed live, as it is now.

## How a lesson works

Every lesson has the same four screens. Data, training and use are taught on screen 4, as labels on the code.

| Screen | What the student does | Bold button |
| --- | --- | --- |
| 1. The problem | Sees where the earlier method fails, then guesses what will fix it | One of two guesses |
| 2. Try it | Plays with the real model and sees if the guess was right | The one action, such as "Add a tree" |
| 3. By hand | Follows one tiny example in small numbers, one step per click | "Next step" |
| 4. The code | Reads short library code in three labelled parts: data, train, use | "Copy code" |

Topics that are not models, such as privacy or choosing a tool, keep the same four screens. Screen 3 becomes one real case worked through, and screen 4 becomes a short checklist when there is no code.

    Random forest                              2 of 4
    The point: many weak trees vote, and the
    vote beats most single trees.

       [ picture you can play with ]

                 ( Add a tree )
    See the proof
    Back                                         Next

## Screen rules

1. Nothing scrolls at 1366 × 650, the space left on a common laptop. On a phone, scrolling is allowed, but the point, the picture and the bold button fit in the first view.
2. "The point" is one sentence at the top of every screen.
3. There is one bold button. After the student has used it, Next becomes the bold one. Next always works, so nobody gets stuck.
4. At most 40 words of explanation. Labels, numbers, code and source text such as handbook passages don't count. Panels don't scroll inside themselves either: long code shows one part at a time (data, train, use).
5. Extra controls stay out of the lesson. If one is worth keeping, it goes on the proof page.
6. Reset is a quiet text link on every simulation.

## Proof pages

"See the proof" is a quiet link on screens 2, 3 and 4. It opens the lesson's proof page, and Back returns to the same screen with the student's work kept. A proof page is also split into screens that do not scroll, one result on each: the claim in plain words, the equation, the steps, then the student's own numbers put in.

Proofs assume school algebra only. Anything beyond that, such as variance or the chain rule, gets its own short "maths you need" page, linked where it is used.

Some topics, such as prompting, have no proof. Their page shows the maths underneath, or says plainly that the evidence is from experiments and links to it.

## The three samples

### Random forest

- **Problem:** one deep tree draws a jagged border around every odd dot, and gets new dots wrong. Guess: one bigger tree, or many different trees?
- **Try it:** "Add a tree" trains a real tree on a random sample of the dots. The student sees the voted border get smoother and the count of mistakes on new dots change.
- **By hand:** six dots, two possible splits. Count the mix on each side and pick the cleaner split. Then three trees vote.
- **Code:** scikit-learn, with a second tab that tunes the forest using Optuna.
- **Proof:** Gini impurity and the best split; why a random sample leaves out about 37% of the dots; why averaging trees that differ lowers the variance; when a majority vote beats one voter.

### CNN

- **Problem:** move a drawing one square sideways and an ordinary network sees totally different inputs. Guess: a bigger network, or one small pattern-finder that slides?
- **Try it:** draw on an 8 × 8 grid. "Slide the filter" moves a 3 × 3 filter across and fills in the feature map. A small trained CNN says which shape it sees.
- **By hand:** one 3 × 3 patch times one filter, added up to one number, then the largest of four.
- **Code:** PyTorch.
- **Proof:** the convolution equation and output size; why shifting the input shifts the feature map; how many weights sharing saves; the gradient of a filter.

### RAG

- **Problem:** a language model has never read your school's handbook, so it can only guess. Guess: retrain the model, or hand it the right page?
- **Try it:** pick or type a question about a short made-up handbook. "Find the page" scores every passage live, and the best ones drop into the prompt. The student compares the prompt with and without them.
- **By hand:** a question and two passages as small word-count vectors, and the angle between them.
- **Code:** scikit-learn for the search, then a small open language model from Hugging Face. It is free and needs no account or key.
- **Proof:** TF-IDF; cosine similarity from the dot product; why nearest by angle and nearest by distance agree for unit vectors.
- **Limit:** the site works offline, so no language model runs in it. The lesson shows the exact prompt and never a made-up answer. It searches by shared words, shows a synonym that this misses, and explains that real systems use learned embeddings to fix it.

## Approaches considered

| Approach | Trade-off | Decision |
| --- | --- | --- |
| Three sample lessons first, then the rest | One extra review, but mistakes are fixed in 3 lessons and not 50 | Picked by Golf, 29 December 2026 |
| Build all topics in one go | No review until the end, and any mistake is in every lesson | Not picked |
| Keep the old lessons and add new ones | Least work, but old screens still scroll and there are two styles | Not picked |

For depth, Golf picked short lessons with the full maths behind a link, over full maths on every screen or one-screen summaries.

## Order of work

1. Build the three samples in the site folder on Golf's computer. They appear as a "New lessons" row on the main page. The old lessons are not touched.
2. Golf tries them. Changes go into the shared style first.
3. Build the rest one part at a time: predicting, finding patterns, data, real projects, neural networks, language models, building with LLMs, images and actions, safety.
4. Existing lessons move into the new style when their part comes up. Their simulations and maths are kept, mostly on proof pages.
5. The main page becomes one Start button and the ten parts in order, each opening to its lessons.

## Topic list

1. **Start:** what AI is, rules, choosing the right tool
2. **Data:** train/test split, leakage, scores, overfitting and cross-validation
3. **Predicting:** linear regression, logistic regression, KNN, naive Bayes, SVM, decision tree, random forest, boosting (XGBoost, LightGBM, CatBoost)
4. **Finding patterns:** k-means, DBSCAN, hierarchical clustering, PCA, t-SNE/UMAP, anomaly detection
5. **Real projects:** pipelines, Optuna, SHAP, putting a model online
6. **Neural networks:** training, optimisers, dropout, CNN, RNN/LSTM, autoencoders
7. **Language models:** tokens, embeddings, Transformers, pretraining, fine-tuning (LoRA), RLHF, reasoning
8. **Building with LLMs:** prompting, RAG, tools and MCP, agents, testing answers
9. **Images, sound and actions:** vision transformers, diffusion, speech, reinforcement learning
10. **Using AI safely:** bias, made-up answers, privacy

## Constraints

- Plain HTML, CSS and JavaScript with no build step. It opens from the folder and works offline, with KaTeX and fonts included.
- Keep the current look in `design/DESIGN.md`: white page, Old Standard headings, grey sheet for anything you can touch.
- Keep the fixed rules: rows are samples or tokens, shape badges, KaTeX for all maths, and Q blue, K amber, V green, loss and mask rose, position violet.
- Works with a keyboard and on a phone.

## Done when

- At 1366 × 650, no screen of the three lessons or their proof pages scrolls, and each has one bold button in view.
- All code was run as printed. Given the same inputs, the browser's calculations match scikit-learn, PyTorch or a hand calculation. Random draws may differ.
- Each step works in Chromium and Firefox, and in Safari's engine if it can be run.
- Golf can finish each lesson without asking what to click.

## Calls made while writing this

These were not discussed with Golf, so they are worth checking:

- Proofs start from school algebra.
- The language-model code uses a free open model, not a paid service.
- Topics that are not models swap the code for a checklist.
- Models too large for a browser, such as image generators, get a tiny live version. Whether to also show labelled recordings of a real one is decided when that part starts.

## Left to the builder

File layout, how lessons plug into the current page switcher, exact wording, datasets and random seeds, the shapes the CNN recognises, handbook text, and whether the CNN's weights are trained in the browser or shipped.
