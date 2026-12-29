const { seed, evolve, mkPlayer } = require("./evolv");
const { play } = require("./mancala");

// try reading currentGeneration from json file
const fs = require("fs");
try {
  currentGeneration = JSON.parse(fs.readFileSync("currentGeneration.json", "utf-8"));
} catch (e) {
  currentGeneration = seed;
}

currentGeneration = evolve(currentGeneration, 100);

fs.writeFileSync("currentGeneration.json", JSON.stringify(currentGeneration), "utf-8");

console.log("DEMO PLAY:")
play(
    mkPlayer(currentGeneration[0], "A"),
    mkPlayer(currentGeneration[1], "B")
  );