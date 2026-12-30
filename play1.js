const mancala = require("./mancala");
const fs = require("node:fs");
const { mkPlayer } = require("./evolv");

const rando = (name) => {
  return {
    think: (state) => Math.floor(Math.random() * 6),
    name,
  };
};
const human = (name) => {
  const readCharacter = () => {
    const byte = Buffer.alloc(1);
    const sleepBuffer = new Int32Array(new SharedArrayBuffer(4));
    process.stdin.setRawMode(true);
    try {
      while (true) {
        try {
          if (fs.readSync(process.stdin.fd, byte, 0, 1, null) === 1) {
            return byte.toString();
          }
        } catch (error) {
          if (error.code !== "EAGAIN") {
            throw error;
          }
        }
        Atomics.wait(sleepBuffer, 0, 0, 10);
      }
    } finally {
      process.stdin.setRawMode(false);
    }
  };

  return {
    think: () => {
      console.log(`${name}, enter your move (0-5 or q): `);
      const ch = readCharacter()
      if(ch==='q')
        process.exit(0);
      return Number.parseInt(ch, 10);
    },
    name,
  };
};

// read the population and make one player from that.
const evolved = (name) => {
  currentGeneration = JSON.parse(fs.readFileSync("currentGeneration.json", "utf-8"));
  const nn = currentGeneration[0]; // pick the first neural network from the generation
  return mkPlayer(nn, name);
};

mancala.play(evolved("A"), human("B"));
