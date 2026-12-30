const arr = (length) => Array(length).fill();

// This is not a correct neural net architecture. It's a vague recreation that may work, but there's no real math to it - I intend to use it as a means for a genetic algorithm to encode behavior and it doesn't really matter what I make it learn as long as it is easy to make slow progress.

module.exports = function nnTools({ inputSize, layerSizeMax = 0, neuronCount = 100 }) {
  // make sure the thinking space doesn't wrap around immediately.
  if (layerSizeMax < inputSize) {
    layerSizeMax = inputSize * 2;
  }
  // make sure the layer structure gets utilized at all
  neuronCount = Math.max(neuronCount, layerSizeMax * 2);

  // why should I hardcode any layers, let the net figure out its own architecture
  // so each neuron is using whatever N inputs or intermediate neurons defined before it, therefore the net is simply an array of any length of arrays of N weights
  // N has to be equal to input size so that it all makes sense :D
  const randomNN = () => {
    const nn = arr(neuronCount).map(() =>
      arr(layerSizeMax).map(() => Math.random())
    );

    if (Math.random() < 0.5) {
      const emptyNeuronCount = Math.floor(
        Math.random() * (nn.length - inputSize + 1)
      );
      const available = Array.from(
        { length: nn.length - inputSize },
        (_, index) => index
      );
      for (let i = 0; i < available.length; i++) {
        const swapIndex = Math.floor(Math.random() * available.length);
        [available[i], available[swapIndex]] = [
          available[swapIndex],
          available[i],
        ];
      }
      for (let i = 0; i < emptyNeuronCount; i++) {
        nn[available[i]] = [];
      }
    }

    return nn;
  };

  const think = (input, nn) => {
    // for a good measure
    input = input.flat();
    // I don't really need all the intermediate values as I go on and the order of stuff doesn't need to be chronological in any way, so I can go and overwrite the oldest value, whatever that means about the input.
    // yes, it makes one end of the input much less likely to affect stuff, but looks like the weights are gonna need to make up for it.

    // thinking space is the effective limit on the size of a layer, so it has to be larger than the input size
    const thinkingSpace = [...input, ...Array(layerSizeMax - inputSize).fill(0)];
    //nn can be of any length, so gotta hold on to the last item
    let lastPos;
    nn.forEach((weights, index) => {
      //          tanh acts as an activation function, keeps the values in [-1,1] range
      const output = Math.tanh(weights.reduce((acc, w, i) => acc + w * thinkingSpace[i], 0));
      //                - offset by input size to prevent overwriting the inputs too early
      lastPos = (index + inputSize) % thinkingSpace.length
      thinkingSpace[lastPos] = output;
    });

    // get an array of the last 6 values
    const lastSix = [];
    for (let i = 0; i < 6; i++) {
      lastSix.push(thinkingSpace[(lastPos - i + thinkingSpace.length) % thinkingSpace.length]);
    }

    return lastSix;
  };

  return {
    randomNN,
    think,
  };
};
