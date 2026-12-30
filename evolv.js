const { sampleState, compare, isMoveValid } = require("./mancala");

const inputSize = sampleState.flat().length;
const neuronLengthPenalty = 0.1;
const tournamentOpponents = 4;

const nnTools = require("./nn")({ inputSize, neuronCount: 500 });
const mkPlayer = (nn, name) => {
  const player = {
    name,
    score:
      -nn.filter((weights) => weights.length > 0).length * neuronLengthPenalty,
    think: (input) => {
      const weights = nnTools.think(input, nn);

      const validMove = {
        weight: -Infinity,
        move: -1,
      };
      weights.forEach((weight, move) => {
        if (isMoveValid(input, move)) {
          player.score += weight;
          if (validMove.weight < weight) {
            validMove.weight = weight;
            validMove.move = move;
          }
        } else {
          player.score -= weight;
        }
      });

      return validMove.move;
    },
    getScore: () => player.score,
  };

  return player;
};

let currentGeneration;

const gradeGeneration = (population = []) => {
  const scored = population.map((nn, i) => ({
    nn,
    player: mkPlayer(nn, `P${i}`),
  }));

  scored.forEach((a, index) => {
    takeKFromArray(scored, index + 1, tournamentOpponents).forEach((b) => {
      const { winner, turns } = compare(a.player, b.player);
      if (winner) {
        winner.score += 100;
      }
      process.stdout.write(
        `[${winner?.name || "?"}:${turns}/${a.player.score.toFixed(1)}:${b.player.score.toFixed(1)}]`
      );
    });
  });

  scored.sort((a, b) => b.player.score - a.player.score);
  population.splice(0, population.length, ...scored.map(({ nn }) => nn));
};

const pairsFromArray = (arr) => {
  const pairs = [];
  for (let i = 0; i < arr.length; i += 2) {
    pairs.push([arr[i], arr[i + 1]]);
  }
  return pairs;
};

const takeKFromArray = (arr, start, count) =>
  Array.from({ length: count }, (_, offset) => arr[(start + offset) % arr.length]);

const mutateWeights = (nn) => {
  for (let i = 0; i < 20; i++) {
    const weights = nn[Math.floor(Math.random() * nn.length)];
    if (weights.length === 0) {
      continue;
    }
    const weight = Math.floor(Math.random() * weights.length);
    if (Math.random() < 0.9) {
      // drift by a bit but stay within [-1,1]
      weights[weight] = Math.max(-1, Math.min(1, weights[weight] + (Math.random() - 0.5) * 0.3));
    } else {
      // drop that connection
      weights[weight] = 0;
    }
  }
  return nn;
};
const mutateNN = (nn) => {
  nn = mutateWeights(nn.map((weights) => [...weights]));
  if (Math.random() < 0.1) {
    const removeIndex = Math.floor(Math.random() * nn.length);
    nn[removeIndex] = [];
  }
  return nn;
};

const crossover = (a, b) => {
  const child1 = [];
  const child2 = [];

  for (let i = 0; i < a.length; i++) {
    const aNeuron = a[i];
    const bNeuron = b[i];

    if (aNeuron.length === 0 || bNeuron.length === 0) {
      const first = Math.random() < 0.5 ? aNeuron : bNeuron;
      const second = Math.random() < 0.5 ? aNeuron : bNeuron;
      child1.push([...first]);
      child2.push([...second]);
      continue;
    }

    const splitPoint = Math.floor(Math.random() * (aNeuron.length + 1));
    child1.push(
      aNeuron.slice(0, splitPoint).concat(bNeuron.slice(splitPoint))
    );
    child2.push(
      bNeuron.slice(0, splitPoint).concat(aNeuron.slice(splitPoint))
    );
  }

  return [mutateNN(child1), mutateNN(child2)];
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

exports.seed = (N) => currentGeneration = Array(N).fill().map(() => nnTools.randomNN());
exports.evolve = (currentGeneration, maxGeneratoins) => {
  const populationSize = currentGeneration.length;
  for (let i = 0; i < maxGeneratoins; i++) {
    gradeGeneration(currentGeneration);
    const activeNeurons = currentGeneration[0].filter(
      (weights) => weights.length > 0
    ).length;
    console.log(
      `\n Generation ${i}, best specimen size: ${activeNeurons}`
    );
    const topHalf = currentGeneration.slice(0, populationSize / 2);
    currentGeneration = sexyEvent(topHalf);
    currentGeneration = randomizeOrder(currentGeneration);
  }

  return currentGeneration;
};

