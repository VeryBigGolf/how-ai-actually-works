# How AI Actually Works

**Live site:** https://verybiggolf.github.io/how-ai-actually-works/

An interactive textbook, from IF and THEN rules to the Transformer. Open the live site above, or open `index.html` in any modern browser. No build step, server, account or internet connection is needed.

26 of the 36 lessons are written: 1 to 22, 26, 27, 31 and 36. The other ten are listed as "Planned" and say so when you open them.

## Where things are

- `js/curriculum.js`: the tracks and all 36 lessons in order, with title, one-line description, minutes and `ready`
- `js/lessons/NN-name.js`: one file per lesson, with its text, labs, proofs, Python and questions
- `js/shell.js`: addresses, sidebar, progress, and the seven stages every lesson is poured into. `js/home.js`: the main page
- `js/ui.js`: plots, sliders, buttons, step-by-step examples, code tabs and questions
- `js/ml.js`, `js/net.js`, and the `*-model.js` files: the maths, with no page code. The tests run these files
- `js/figure1.js`, `js/toy.js`, `js/toy-weights.js`, `js/ch4-*.js`: the clickable Figure 1 and the small Transformer behind it
- `js/dense-model.js`: real sentence embeddings (all-MiniLM-L6-v2, Apache 2.0) for the search lab of lesson 31
- `js/primers.js`, `js/maths.js`: the short "maths you need" pages
- `css/site.css`: page, sidebar, lesson. `css/labs.css`: what single labs need
- `vendor/`: KaTeX 0.16.22 (MIT) and the fonts Commissioner and Source Code Pro (SIL Open Font License)
- `design/DESIGN.md`: the design decisions, and how to add a lesson

Progress is kept in the browser of each student. Nothing is sent anywhere.

## Checks

The site does not need the `tests` folder.

- `node --test tests/*.test.js`: the maths, compared with scikit-learn, PyTorch and exact answers
- `node tests/screens.mjs`: every page at four window sizes. Fails on overflow, clipped text, broken formulas, labels outside a drawing, or two main buttons
- `node tests/behaviour.mjs`: presses every control and follows every link
- `python tests/browsers.py firefox` or `webkit`: the same pages in other browsers

The second and third need Playwright, the last one Selenium.
