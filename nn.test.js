const test = require("node:test");
const assert = require("node:assert");

const nnTools = require("./nn");

test("creates the requested neuron slots and layer width", () => {
  const tools = nnTools({
    inputSize: 3,
    layerSizeMax: 6,
    neuronCount: 10,
  });
  const net = tools.randomNN();

  assert.equal(net.length, 12);
  assert(net.every((weights) => weights.length === 0 || weights.length === 6));
  assert(net.filter((weights) => weights.length > 0).length >= 3);
});

test("returns six move scores", () => {
  const tools = nnTools({
    inputSize: 3,
    layerSizeMax: 6,
    neuronCount: 12,
  });

  const scores = tools.think([1, 2, 3], tools.randomNN());

  assert.equal(scores.length, 6);
  assert(scores.every((score) => score >= -1 && score <= 1));
});
