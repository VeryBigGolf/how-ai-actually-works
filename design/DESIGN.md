# Design: How AI Actually Works

Read this before changing or adding a page. The CSS variables at the top of `css/site.css` are the source of truth for values. `design.json` repeats them for tools.

## The idea

A white page, black text, one blue and one orange, and nothing else. The owner asked for this after two louder versions: minimal, clean, two or three main colours, light only. So a colour on this site always says something. If it says nothing, leave it out.

- **Blue**: where you are, what to press, links, and the first of two things.
- **Orange**: the second of two things, the loss, and what went wrong.
- **Black and grey**: everything else.

## Who it is for

Students who can do school algebra. They should understand, not memorise. So the code comes last, and the proofs wait behind a click on the lesson's own page.

## Every lesson has seven stages

1. **Why it matters**: a concrete problem, what fails with the method before, and a question to guess at.
2. **The idea**: how it works, in plain words.
3. **Play with it**: a live lab, with "What to notice" beside the controls.
4. **By hand**: the same thing with tiny numbers, one step at a time.
5. **Full maths**: proofs, closed until opened. They link to the "maths you need" pages.
6. **Python**: Data, Train, Use.
7. **Quick check**: two to four questions about understanding. Each explanation links back to the control that shows it.

## Decisions

| Decision | Choice | Reason |
| --- | --- | --- |
| Theme | Light only | The owner's decision. Do not add a dark theme or dark boxes |
| Ground | White everywhere. Cards have a thin `#ced5e0` or `#e4e8ef` border and no fill | Clean, and the content stands out by itself |
| Blue | `#4c8ad4` in drawings, `#2b69b8` for buttons, links and text | The darker step keeps white and small text readable |
| Orange | `#d97d0d` in drawings, `#9c5700` for text | The same reason |
| Code | White card, thin border, line numbers. Blue for the language and its functions, orange for values, grey for remarks, black for the rest | Easy to read, with no new colours |
| Headings | Commissioner bold with its flared cut (`FLAR`, `VOLM`) | Sturdy and easy to read on a screen |
| Text and controls | Commissioner | An open, quiet sans that keeps numbers readable |
| Code type | Source Code Pro | Real code only, never labels |
| Maths roles | Q blue, K orange, V black, loss orange. In the attention and Transformer lessons the mask and position are grey, because orange belongs to K there | Three things to tell apart, and still two colours. Equations and diagrams must match |
| More than two groups | Blue, orange, black, grey and their pale steps, each with its own shape | Shape carries the difference |
| Two classes in a plot | Blue filled disc, orange open ring | The shape differs too, so colour is never the only sign |
| Buttons | One solid blue button per group, the rest outlined, Reset as underlined text | The main action is visible at once |
| Chosen option | Pale blue | Weaker than the main action on purpose |
| Guesses and quiz answers | Outlined | A bold answer would look like the right one |
| Depth | None | Flat. Borders are enough |

**Never write a colour into a lesson.** Use the variables at the top of `css/site.css`, or `COL` in `js/ui.js`, which points at them.

## Labs

- The picture is on the left and stays in view while the controls scroll. On a phone it sits on top, and lets go when it would fill more than half the screen.
- Every number is computed on the page. If something cannot run in a browser (a large language model), say so and do not show an answer.
- Every simulation has a Reset.
- Rows are examples or tokens, everywhere.
- Plots never clamp a curve. `Plot` in `js/ui.js` clips at the frame and makes room for the axis labels.

## Refusals

1. No gradients, glows, glass or shadows.
2. No box inside a box.
3. No pills above headings, no hype words.
4. No number that was not computed on the page.

## Adding a lesson

1. In `js/curriculum.js`, find the lesson and add `ready: 1`.
2. Put maths that can be tested in `js/ml.js`, `js/net.js` or a new `*-model.js`, with a test.
3. Write `js/lessons/NN-name.js` with `lesson('id', { lede, needs, why, idea, lab, hand, maths, code, check, init })`. Lesson 9 is a short one to copy from.
4. Add the file to `index.html`, in order.
5. Run the checks in `README.md`. Then look at the page at 1440, 900 and 390 pixels wide.

## Planned

23 recurrent networks, 24 autoencoders, 25 tokens and embeddings, 28 pretraining and alignment, 29 decoding, 30 prompting, 32 agents, 33 multimodal and diffusion, 34 speech, 35 reinforcement learning.
