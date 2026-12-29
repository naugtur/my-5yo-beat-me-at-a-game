const { sampleState, compare } = require("./mancala");

const inputSize = sampleState.flat().length;

const nnTools = require("./nn")({ inputSize, neuronCount: 500 });
const mkPlayer = (nn, name) => {
  let faults = 0;
  return {
    name,
    think: (input) => nnTools.think(input, nn),
    punish: () => (faults += 1),
    getFaults: () => faults,
  };
};

let currentGeneration;

const gradeGeneration = (population = []) => {
  // can't imagine a more naive implementation. this is probably the first thing to change
  population
    .sort((a, b) => {
      a = mkPlayer(a, "A");
      b = mkPlayer(b, "B");
      const { winner, turns } = compare(a, b);
      process.stdout.write(`[${winner?.name || "?"}:${turns}/${Math.min(a.getFaults(), b.getFaults())}]`);
      if (winner === a) return 1;
      if (winner === b) return -1;
      return a.getFaults() - b.getFaults();
    })
    .reverse();
};

const pairsFromArray = (arr) => {
  const pairs = [];
  for (let i = 0; i < arr.length; i += 2) {
    pairs.push([arr[i], arr[i + 1]]);
  }
  return pairs;
};

const mutate = (flat) => {
  const mutateIndex = Math.floor(Math.random() * flat.length);
  // drift by a bit but stay within [-1,1]
  flat[mutateIndex] = Math.max(-1, Math.min(1, flat[mutateIndex] + (Math.random() - 0.5) * 0.2));
  return flat;
};
const crossover = (a, b) => {
  const aFlat = nnTools.flatteNN(a);
  const bFlat = nnTools.flatteNN(b);
  const splitPoint = Math.floor(aFlat.length / 2);
  const child1 = aFlat.slice(0, splitPoint).concat(bFlat.slice(splitPoint));
  const child2 = bFlat.slice(0, splitPoint).concat(aFlat.slice(splitPoint));
  return [nnTools.foldNN(mutate(child1)), nnTools.foldNN(mutate(child2))];
};

const sexyEvent = (population) => {
  const kiddos = pairsFromArray(population).flatMap(([a, b]) =>
    crossover(a, b)
  );
  return population.concat(kiddos);
};

const randomizeOrder = (arr) => {
  for (let i = 0; i < arr.length; i++) {
    const swapIndex = Math.floor(Math.random() * arr.length);
    [arr[i], arr[swapIndex]] = [arr[swapIndex], arr[i]];
  }
  return arr;
};

exports.mkPlayer = mkPlayer

exports.seed = currentGeneration = Array(100)
  .fill()
  .map(() => nnTools.randomNN());
exports.evolve = (currentGeneration, maxGeneratoins) => {


  for (let i = 0; i < maxGeneratoins; i++) {
    console.log(`\n Generation ${i}`);
    gradeGeneration(currentGeneration);
    const topHalf = currentGeneration.slice(0, currentGeneration.length / 2);
    currentGeneration = sexyEvent(topHalf);
    currentGeneration = randomizeOrder(currentGeneration);
  }

  return currentGeneration;
};

