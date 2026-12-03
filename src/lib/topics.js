import { shuffle } from './cards.js';

// Each topic is also the Wikipedia search query, so it must be specific enough to return good articles.
// `colors` tints the Aurora background when a card from that category is on screen.
export const CATEGORIES = {
  space: { label: 'Space', colors: ['#3a29ff', '#00d4ff', '#7a5cff'],
    topics: ['Black holes', 'The Solar System', 'Mars exploration', 'Apollo program', 'Exoplanets', 'Neutron stars', 'The Big Bang', 'Space telescopes'] },
  history: { label: 'History', colors: ['#ff8a3d', '#ffd36b', '#d9482b'],
    topics: ['Ancient Rome', 'Ancient Egypt', 'The Silk Road', 'The Renaissance', 'The Industrial Revolution', 'The Cold War', 'Vikings', 'The French Revolution'] },
  biology: { label: 'Biology', colors: ['#2bd96b', '#b6ff6a', '#0f9d58'],
    topics: ['Evolution', 'The human brain', 'DNA and genetics', 'Deep sea creatures', 'Immune system', 'Photosynthesis', 'Dinosaurs', 'Bacteria and viruses'] },
  physics: { label: 'Physics', colors: ['#5b7bff', '#a45bff', '#00c2ff'],
    topics: ['Quantum mechanics', 'General relativity', 'Particle physics', 'Thermodynamics', 'Electromagnetism', 'Superconductivity', 'Nuclear fusion', 'Light and optics'] },
  chemistry: { label: 'Chemistry', colors: ['#ff4fa3', '#ffb86b', '#b84dff'],
    topics: ['The periodic table', 'Chemical bonds', 'Noble gases', 'Polymers and plastics', 'Acids and bases', 'Catalysts', 'Organic chemistry', 'Alchemy'] },
  earth: { label: 'Earth', colors: ['#16c2a3', '#4db6ff', '#7be0a0'],
    topics: ['Volcanoes', 'Plate tectonics', 'Climate change', 'Ocean currents', 'Hurricanes', 'The ice ages', 'Rainforests', 'Rocks and minerals'] },
  tech: { label: 'Technology', colors: ['#00e0ff', '#6c63ff', '#00ffa3'],
    topics: ['Artificial intelligence', 'History of the internet', 'Cryptography', 'Semiconductors', 'Robotics', 'Operating systems', 'Programming languages', 'Renewable energy'] },
  math: { label: 'Math', colors: ['#ffcf3d', '#ff6b6b', '#ff9f43'],
    topics: ['Prime numbers', 'Famous unsolved problems in mathematics', 'Fractals', 'Game theory', 'Probability paradoxes', 'Topology', 'The golden ratio', 'Infinity in mathematics'] },
  culture: { label: 'Art & Culture', colors: ['#ff5d8f', '#ffb347', '#8f5bff'],
    topics: ['Impressionism', 'Greek mythology', 'Jazz history', 'Gothic architecture', 'Film noir', 'Japanese art', 'Classical composers', 'Street art'] },
  mind: { label: 'Mind & Society', colors: ['#7c9cff', '#ff7ce5', '#5bffd8'],
    topics: ['Cognitive biases', 'Behavioral economics', 'Stoicism', 'Memory and forgetting', 'The history of money', 'Language families', 'Sleep science', 'Ethics and trolley problems'] },
};

export const ALL_TOPICS = Object.values(CATEGORIES).flatMap((c) => c.topics);

const CATEGORY_BY_TOPIC = new Map(
  Object.entries(CATEGORIES).flatMap(([key, c]) => c.topics.map((t) => [t, key])),
);

export const DEFAULT_COLORS = ['#7c9cff', '#b06bff', '#4de1ff'];

// Custom topics the user types in belong to no category.
export function categoryOf(topic) {
  return CATEGORY_BY_TOPIC.get(topic) ?? null;
}

export function colorsFor(topic) {
  const key = categoryOf(topic);
  return key ? CATEGORIES[key].colors : DEFAULT_COLORS;
}

// Round-robin across shuffled categories so a suggestion list is varied, not 12 space topics.
export function suggestTopics(count, exclude = []) {
  const skip = new Set(exclude);
  const lanes = shuffle(Object.values(CATEGORIES)).map((c) => shuffle(c.topics.filter((t) => !skip.has(t))));
  const out = [];
  for (let i = 0; out.length < count && lanes.some((l) => l.length); i = (i + 1) % lanes.length) {
    const next = lanes[i].pop();
    if (next) out.push(next);
  }
  return out;
}
