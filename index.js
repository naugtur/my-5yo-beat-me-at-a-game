const { seed, evolve, mkPlayer } = require("./evolv");
const { play } = require("./mancala");
let currentGeneration;

// try reading currentGeneration from json file
const fs = require("fs");
try {
    currentGeneration = JSON.parse(fs.readFileSync("currentGeneration.json", "utf-8"));
} catch (e) {
    currentGeneration = seed(200);
}
for (let i = 0; i < 100; i++) {

    currentGeneration = evolve(currentGeneration, 10);

    fs.writeFileSync("currentGeneration.json", JSON.stringify(currentGeneration), "utf-8");

}

console.log("DEMO PLAY:")
play(
    mkPlayer(currentGeneration[0], "A"),
    mkPlayer(currentGeneration[1], "B")
);