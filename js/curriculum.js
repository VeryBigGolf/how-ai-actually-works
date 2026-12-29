/* The course, in learning order. This is the only list: the sidebar, the main page, Previous and Next all read it.
   To add a lesson: write js/lessons/<file>.js that calls lesson('<id>', {...}), add its script to index.html, and set ready: 1 here.
   needs: ids of the lessons a reader should know first. covers: shown on the page of a lesson that is not written yet. */
const TRACKS = [
  { t: 'Foundations', d: 'What AI is, how it was built before it could learn, and just enough maths to read the rest.', needs: 'Nothing. Start here.', lessons: [
    { id: 'what-is-ai', t: 'What is AI?', d: 'Score a message for spam, then ask who picked the numbers.', m: 12, ready: 1 },
    { id: 'rules', t: 'Rule-based systems', d: 'Build a loan checker from IF and THEN, and watch sarcasm break it.', m: 14, ready: 1 },
    { id: 'data-maths', t: 'Data and maths intuition', d: 'Arrows, dot products and tables of numbers you can drag.', m: 16, ready: 1 },
    { id: 'evaluation', t: 'Evaluating models', d: 'Why a perfect score is often a bad sign.', m: 20, ready: 1 }] },
  { t: 'Classical machine learning', d: 'The models that still run most of the world: lines, neighbours, trees and clusters.', needs: 'Track 0. School algebra is enough.', lessons: [
    { id: 'linear-regression', t: 'Linear regression', d: 'Fit a line by hand, then let the squares decide.', m: 16, ready: 1 },
    { id: 'gradient-descent', t: 'Gradient descent', d: 'Walk downhill, and see what a bad step size does.', m: 15, ready: 1 },
    { id: 'logistic-regression', t: 'Logistic regression', d: 'Turn a line into a chance of passing the exam.', m: 16, ready: 1 },
    { id: 'features-regularization', t: 'Features and regularization', d: 'Scale the inputs, then make every weight pay rent.', m: 18, ready: 1 },
    { id: 'knn', t: 'K-nearest neighbours', d: 'Ask the closest examples, and learn why distance fails in 500 dimensions.', m: 14, ready: 1 },
    { id: 'naive-bayes', t: 'Naive Bayes', d: 'Bayes as two areas, then a better spam filter.', m: 16, ready: 1 },
    { id: 'svm', t: 'Support vector machines', d: 'Find the widest street between two groups.', m: 17, ready: 1 },
    { id: 'decision-trees', t: 'Decision trees', d: 'Twenty questions, chosen by how much they tidy up.', m: 17, ready: 1 },
    { id: 'random-forest', t: 'Random forests', d: 'Many different trees vote, and their mistakes cancel.', m: 18, ready: 1 },
    { id: 'boosting', t: 'Gradient boosting', d: 'Small trees in a row, each fixing what is left.', m: 18, ready: 1 },
    { id: 'clustering', t: 'Clustering', d: 'Find groups when nobody gave you labels.', m: 17, ready: 1 },
    { id: 'dimensionality', t: 'Fewer dimensions, odd points', d: 'Flatten data with PCA, and catch outliers with random cuts.', m: 17, ready: 1 }] },
  { t: 'Neural networks from scratch', d: 'One neuron first. Then many, and the trick that trains them.', needs: 'Lessons 3, 6 and 7.', lessons: [
    { id: 'perceptron', t: 'The perceptron', d: 'One neuron moves its line, one mistake at a time.', m: 18, ready: 1 },
    { id: 'activations', t: 'Activation functions', d: 'All twelve bends on honest axes, and when to use each.', m: 22, ready: 1 },
    { id: 'mlp', t: 'Multi-layer perceptrons', d: 'Fold the paper, and one straight cut solves XOR.', m: 20, ready: 1 },
    { id: 'backprop', t: 'Backpropagation', d: 'Trace the blame back through a network small enough to check.', m: 20, ready: 1 },
    { id: 'training', t: 'Training deep networks well', d: 'Starting weights, optimisers, dropout and normalisation.', m: 24, ready: 1 }] },
  { t: 'Vision, sequences and structure', d: 'Networks shaped to fit pictures, time and compression.', needs: 'Track 2.', lessons: [
    { id: 'cnn', t: 'Convolutional networks', d: 'One small filter reads the whole picture.', m: 20, ready: 1 },
    { id: 'rnn', t: 'RNN, LSTM and GRU', d: 'Networks that read in order, and what they forget.', m: 20, covers: ['Why the order of words and measurements matters', 'How memory fades over many steps, measured live', 'The gates of the LSTM and GRU, opened one at a time', 'Gradient clipping'] },
    { id: 'autoencoders', t: 'Autoencoders', d: 'Squeeze data through a narrow gap, and see what survives.', m: 18, covers: ['Bottlenecks and reconstruction loss', 'Denoising autoencoders', 'Walking through a latent space', 'The idea behind variational autoencoders'] }] },
  { t: 'Transformers and language models', d: 'Inside the models behind ChatGPT and Claude.', needs: 'Track 2. Lesson 3 for dot products.', lessons: [
    { id: 'tokens', t: 'Tokens and embeddings', d: 'Cut text into pieces, then give each piece a place.', m: 18, covers: ['Byte-pair encoding, one merge at a time', 'Dense vectors against word counts', 'Cosine similarity between meanings', 'Word2Vec and its famous analogies'] },
    { id: 'attention', t: 'Self-attention', d: 'What does "it" mean? Every word looks around to find out.', m: 20, ready: 1 },
    { id: 'transformer', t: 'The Transformer', d: 'Click through the 2017 diagram, with every number live.', m: 35, ready: 1 },
    { id: 'pretraining', t: 'Pretraining and fine-tuning', d: 'From guessing the next word to a useful assistant.', m: 20, covers: ['Next-token prediction and scaling laws', 'Instruction tuning', 'LoRA: small updates to a big matrix', 'RLHF and DPO', 'Reasoning and test-time compute'] },
    { id: 'decoding', t: 'Inference and decoding', d: 'Temperature, top-k and top-p, sampled live.', m: 16, covers: ['Greedy choice against sampling', 'Temperature, top-k and top-p on a live distribution', 'The KV cache', 'Context windows'] }] },
  { t: 'Building with AI, and using it safely', d: 'Search, tools, pictures, sound, rewards, and good judgement.', needs: 'Lesson 27 for most of it. Lessons 31 and 36 can be read early.', lessons: [
    { id: 'prompting', t: 'Prompting and structured outputs', d: 'Say what you want so that a program can use the answer.', m: 15, covers: ['System and user prompts', 'Few-shot examples and step-by-step reasoning', 'Asking for JSON and checking it', 'Ways prompts fail'] },
    { id: 'rag', t: 'Retrieval-augmented generation', d: 'Look it up first, then answer.', m: 20, ready: 1 },
    { id: 'agents', t: 'Tools, MCP and agents', d: 'How a model that only writes text gets things done.', m: 18, covers: ['Function calling, message by message', 'A think, act, observe loop', 'MCP', 'Memory, guardrails and measuring reliability'] },
    { id: 'multimodal', t: 'Vision Transformers and diffusion', d: 'Pictures as tokens, and pictures out of noise.', m: 20, covers: ['Image patches as tokens', 'CLIP and a space shared by words and pictures', 'Adding noise, then learning to remove it'] },
    { id: 'speech', t: 'Speech and audio', d: 'See sound as a picture, then read it.', m: 15, covers: ['Spectrograms from a live waveform', 'Speech recognition and Whisper', 'Text to speech'] },
    { id: 'rl', t: 'Reinforcement learning', d: 'Learn from rewards in a small grid world.', m: 20, covers: ['Agents, rewards and the discount factor', 'Q-learning in a gridworld you can edit', 'Policy gradients and PPO'] },
    { id: 'choosing', t: 'Choosing the right AI, safely', d: 'Match the tool to the job, know the risks, take the final quiz.', m: 20, ready: 1 }] }
];
const LIST = TRACKS.flatMap((tr, k) => tr.lessons.map(l => Object.assign(l, { track: k })));
LIST.forEach((l, i) => { l.n = i + 1; });
const byId = id => LIST.find(l => l.id === id);
const L_ = {}; /* the written lessons, by id */
function lesson(id, o) { L_[id] = o; }
const PRIMERS = [];
const mathsPage = m => PRIMERS.push(m);
/* old addresses, so that saved links still open */
const MOVED = { 'big-picture': 'what-is-ai', 'rule-based': 'rules', 'machine-learning': 'linear-regression', 'neural-networks': 'mlp', compare: 'choosing' };
