# Generative Drawing Particle System

A simple generative drawing webpage using a homemade particle system powered by [p5.js](https://p5js.org/).

## Description

When the webpage is opened, a particle system and a vector field are created. The vector field influences the movement of the particles created by the particle system. Each particle is spawned with a random initial velocity and with a low alpha value. This causes the color in a particular area to be more pronounced if there is a lot of particle overlap. Each particle checks its position relative to the vector field and finds the closest vector and applies it as acceleration. Over time, this makes the particles travel through the vector field and leave trails that simulate many fine pen strokes. After a configurable time interval, the screen is wiped, a new vector field is generated, and a new color is selected for the particles. Config variables can be found in the index.html file.

## Getting Started

### Dependencies

No dependencies are required to run the raw HTML file other than a browser, but in order to build a single minified HTML file, you will need Node and NPM.

### Installing

Clone the repository, then run `npm install` if you need to build it into a single HTML file.

### Building a single HTML file with no external dependencies

```
npm run build
```

Will output a single HTML file with all JavaScript inline and minified to the `dist` directory. I use this for compatibility with iisu HTML widgets.

### Config

| Config                   | Description                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------- |
| `"drawVectors"`          | Whether or not the vectors in the vector field should be drawn                                          |
| `"timeResetMinutes"`     | How long in minutes the drawing should run before resetting                                             |
| `"canvasSizeMultiplier"` | How much larger than the window size should the canvas be drawn to accommodate for window resizing      |
| `"vectorInterval"`       | The interval between each vector placed in both the x and y directions. Smaller is closer together.     |
| `"particleSpawnRate"`    | How many particles should spawn each frame                                                              |
| `"particleSpawnLimit"`   | The maximum number of particles allowed to exist at a given time                                        |
| `"particleAlpha"`        | The alpha value of the color of the particles. Higher makes the particle color more defined immediately.|
| `"particleMaxVelocity"`  | The maximum velocity a particle can reach                                                               |
| `"particleRadius"`       | The size of each particle                                                                               |
| `"particleLifespan"`     | How long a particle should exist. (Particles are also removed when they exit the window.)               |

## License

This project is licensed under the MIT License - see the LICENSE.md file for details.

## AI Disclosure

An AI coding agent was used to convert [compileJS](https://github.com/sean7601/compileJS) made by [sean7601](https://github.com/sean7601) into a simple CLI application for ease of use. This is found in the cli-compiler directory. No other parts of the project were touched by AI agents.

## Acknowledgments

- [compileJS](https://github.com/sean7601/compileJS)
