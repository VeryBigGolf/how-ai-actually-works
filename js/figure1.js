/* Figure 1 of Vaswani et al. (2017), redrawn as a clickable blueprint.
   Every block has data-b; every wire has the ids of the blocks it feeds in data-to. */
const FIG_BOXES = {
  'e-in': 'Inputs', 'e-emb': 'Input Embedding', 'e-pe': 'Positional Encoding (encoder)', 'e-mha': 'Encoder Multi-Head Attention', 'e-an1': 'Encoder Add & Norm 1', 'e-ff': 'Encoder Feed Forward', 'e-an2': 'Encoder Add & Norm 2',
  'd-in': 'Outputs (shifted right)', 'd-emb': 'Output Embedding', 'd-pe': 'Positional Encoding (decoder)', 'd-mmha': 'Masked Multi-Head Attention', 'd-an1': 'Decoder Add & Norm 1', 'd-xmha': 'Cross-Attention', 'd-an2': 'Decoder Add & Norm 2', 'd-ff': 'Decoder Feed Forward', 'd-an3': 'Decoder Add & Norm 3',
  linear: 'Linear', softmax: 'Softmax', probs: 'Output Probabilities', stack: 'The N× stacks'
};
let figCount = 0;
/* A line drawing on two aligned columns: E and D are the centre lines, W the half width of a block.
   Blocks that do the same job in both stacks sit on the same height. */
function figure1() {
  const u = 'f' + (++figCount), E = 230, D = 550, W = 100, S = 117;
  const wire = (d, to, o = {}) => `<path class="fw ${o.cls || ''}" data-to="${to}" d="${d}"${o.end === false ? '' : ` marker-end="url(#${u}-a${o.m || ''})"`}/>`;
  const box = (id, cx, y, h, cls, label, second) => `<g data-b="${id}" class="${cls}" tabindex="0" role="button" aria-label="${esc(FIG_BOXES[id])}"><rect class="bx" x="${cx - W}" y="${y}" width="${2 * W}" height="${h}" rx="${cls === 'nm' ? h / 2 : 8}"/>${second ? `<text x="${cx}" y="${y + 19}">${label}</text><text x="${cx}" y="${y + 38}">${second}</text>` : `<text x="${cx}" y="${y + h / 2 + 6}">${label}</text>`}</g>`;
  /* positional encoding: the wave outside the stack and the plus on the centre line are one block */
  const pe = (id, cx, main) => `<g data-b="${id}" tabindex="0" role="button" aria-label="${FIG_BOXES[id]}"><circle class="bx" cx="${cx}" cy="664" r="21"/><path class="wave" d="M${cx - 13} 664c4 -14 9 -14 13 0s9 14 13 0"/><text x="${cx}" y="707">Positional</text><text x="${cx}" y="728">Encoding</text>
    <circle class="bx" cx="${main}" cy="664" r="13"/><path class="plus" d="M${main - 6} 664h12M${main} 658v12"/></g>`;
  /* the single line under an attention block that splits into three inputs */
  const split = (x, y0, yb, to) => wire(`M${x} ${y0}V${yb + 24}`, to, { end: false }) + [-1, 1].map(s => wire(`M${x} ${yb + 24}H${x + s * 38}Q${x + s * 48} ${yb + 24} ${x + s * 48} ${yb + 14}V${yb + 3}`, to)).join('') + wire(`M${x} ${yb + 24}V${yb + 3}`, to);
  /* a residual arrow: leaves the centre line at y0, walks around the block, enters Add & Norm at y1 */
  const skip = (x, y0, y1, s, to) => { const ex = x + s * S; return wire(`M${x} ${y0}H${ex - s * 10}Q${ex} ${y0} ${ex} ${y0 - 10}V${y1 + 10}Q${ex} ${y1} ${ex - s * 10} ${y1}H${x + s * (W + 3)}`, to, { cls: 'skip', m: 's' }); };
  return `<svg class="fig1" viewBox="24 2 732 792" role="group" aria-label="The Transformer model architecture. Each block can be opened.">
  <defs>${[['', 'var(--ink)'], ['s', 'var(--axis)'], ['Q', 'var(--Q)'], ['K', 'var(--K)'], ['V', 'var(--V)']].map(([k, c]) => `<marker id="${u}-a${k}" viewBox="0 0 10 10" refX="8.5" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M2 1 9 5 2 9" fill="none" stroke="${c}" stroke-width="${/[QKV]/.test(k) ? 1.9 : 1.3}" stroke-linecap="round" stroke-linejoin="round"/></marker>`).join('')}</defs>
  <g data-b="stack" tabindex="0" role="button" aria-label="The N times stacks"><rect class="cont" x="100" y="358" width="260" height="272" rx="20"/><rect class="cont" x="420" y="186" width="260" height="444" rx="20"/><text x="62" y="504" class="nx">N×</text><text x="718" y="418" class="nx">N×</text></g>
  ${[[E, 'e'], [D, 'd']].map(([x, k]) => wire(`M${x} 768V749`, `${k}-emb`) + wire(`M${x} 708V680`, `${k}-pe`)).join('')}${wire(`M95 664H214`, 'e-pe')}${wire(`M685 664H566`, 'd-pe')}
  ${split(E, 651, 568, 'e-mha')}${skip(E, 610, 506, -1, 'e-an1')}${wire(`M${E} 528V520`, 'e-an1', { end: false })}
  ${wire(`M${E} 492V455`, 'e-ff')}${skip(E, 474, 390, -1, 'e-an2')}${wire(`M${E} 412V404`, 'e-an2', { end: false })}
  ${wire(`M${E - 6} 376V336Q${E - 6} 326 ${E + 4} 326H386Q396 326 396 336V420Q396 430 406 430H492Q502 430 502 420V409`, 'd-xmha', { cls: 'k', m: 'K' })}
  ${wire(`M${E + 6} 376V350Q${E + 6} 340 ${E + 16} 340H372Q382 340 382 350V434Q382 444 392 444H540Q550 444 550 434V409`, 'd-xmha', { cls: 'v', m: 'V' })}
  ${wire(`M${D} 492V466Q${D} 456 ${D + 10} 456H588Q598 456 598 446V409`, 'd-xmha', { cls: 'q', m: 'Q' })}
  <g class="qkv"><text x="488" y="424" style="fill:var(--K-t)">K</text><text x="535" y="424" style="fill:var(--V-t)">V</text><text x="614" y="432" style="fill:var(--Q-t)">Q</text></g>
  ${split(D, 651, 572, 'd-mmha')}${skip(D, 610, 506, 1, 'd-an1')}${wire(`M${D} 526V520`, 'd-an1', { end: false })}
  ${skip(D, 476, 344, 1, 'd-an2')}${wire(`M${D} 366V358`, 'd-an2', { end: false })}
  ${wire(`M${D} 330V283`, 'd-ff')}${skip(D, 306, 218, 1, 'd-an3')}${wire(`M${D} 240V232`, 'd-an3', { end: false })}
  ${wire(`M${D} 204V159`, 'linear')}${wire(`M${D} 118V97`, 'softmax')}${wire(`M${D} 56V35`, 'probs')}
  ${box('e-emb', E, 708, 38, '', 'Input Embedding')}${pe('e-pe', 74, E)}
  ${box('e-mha', E, 528, 40, 'att', 'Multi-Head Attention')}${box('e-an1', E, 492, 28, 'nm', 'Add &amp; Norm')}${box('e-ff', E, 412, 40, '', 'Feed Forward')}${box('e-an2', E, 376, 28, 'nm', 'Add &amp; Norm')}
  ${box('d-emb', D, 708, 38, '', 'Output Embedding')}${pe('d-pe', 706, D)}
  ${box('d-mmha', D, 526, 46, 'att two', 'Masked', 'Multi-Head Attention')}${box('d-an1', D, 492, 28, 'nm', 'Add &amp; Norm')}${box('d-xmha', D, 366, 40, 'att', 'Multi-Head Attention')}${box('d-an2', D, 330, 28, 'nm', 'Add &amp; Norm')}${box('d-ff', D, 240, 40, '', 'Feed Forward')}${box('d-an3', D, 204, 28, 'nm', 'Add &amp; Norm')}
  ${box('linear', D, 118, 38, '', 'Linear')}${box('softmax', D, 56, 38, '', 'Softmax')}
  <g data-b="probs" tabindex="0" role="button" aria-label="Output Probabilities"><rect class="lab-r" x="450" y="4" width="200" height="30" rx="8"/><text x="${D}" y="25">Output Probabilities</text></g>
  <g data-b="e-in" tabindex="0" role="button" aria-label="Inputs"><rect class="lab-r" x="160" y="768" width="140" height="26" rx="8"/><text x="${E}" y="786">Inputs</text></g>
  <g data-b="d-in" tabindex="0" role="button" aria-label="Outputs, shifted right"><rect class="lab-r" x="446" y="768" width="208" height="26" rx="8"/><text x="${D}" y="786">Outputs <tspan class="sub">(shifted right)</tspan></text></g>
  <g class="bridge"><path class="fw" d="M${D} 492V283" marker-end="url(#${u}-a)"/><path class="fw skip" d="M${D} 306H${D + S - 10}Q${D + S} 306 ${D + S} 296V228Q${D + S} 218 ${D + S - 10} 218H${D + W + 3}" marker-end="url(#${u}-as)"/></g></svg>`;
}
function figSelect(svg, id) {
  $$('[data-b]', svg).forEach(g => { const on = g.dataset.b === id; g.classList.toggle('sel', on); g.setAttribute('aria-pressed', on); });
  $$('.fw', svg).forEach(w => w.classList.toggle('hot', w.dataset.to === id));
}
