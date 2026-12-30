const { sampleState, compare, isMoveValid } = require("./mancala");

const inputSize = sampleState.flat().length;

const nnTools = require("./nn")({ inputSize, neuronCount: 500 });
const mkPlayer = (nn, name) => {
  const player = {
    name,
    score: 0,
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

  pairsFromArray(scored).forEach(([a, b], index) => {
    if (!b) {
      return;
    }

    const { winner, turns } = compare(a.player, b.player);
    if (winner) {
      winner.score += 100;
    }
    process.stdout.write(
      `[${winner?.name || "?"}:${turns}/${a.player.score.toFixed(1)}:${b.player.score.toFixed(1)}]`
    );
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

const mutate = (flat) => {
  for (let i = 0; i < 20; i++) {
    const mutateIndex = Math.floor(Math.random() * flat.length);
    if (Math.random() < 0.9) {
      // drift by a bit but stay within [-1,1]
      flat[mutateIndex] = Math.max(-1, Math.min(1, flat[mutateIndex] + (Math.random() - 0.5) * 0.3));
    } else {
      // drop that connection
      flat[mutateIndex] = 0;
    }
  }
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

exports.seed = currentGeneration = Array(300)
  .fill()
  .map(() => nnTools.randomNN());
exports.evolve = (currentGeneration, maxGeneratoins) => {
  const populationSize = currentGeneration.length;
  for (let i = 0; i < maxGeneratoins; i++) {
    console.log(`\n Generation ${i}: ${currentGeneration.length}`);
    gradeGeneration(currentGeneration);
    const topHalf = currentGeneration.slice(0, populationSize / 2);
    currentGeneration = sexyEvent(topHalf);
    currentGeneration = randomizeOrder(currentGeneration);
  }

  return currentGeneration;
};

