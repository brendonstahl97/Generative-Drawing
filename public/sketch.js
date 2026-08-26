// Config Vars
var draw_vectors = false;
var timeResetMin = 0.33;

var wind;
var ps;
var canvas;
var time = 0;
var timeFrames;

var isClear = true;
var wipeCurrentRadius = 1;

var circleBuffer = 75;
var colorAlpha = 0;
var circleColor;

var lerpAmt = 0;
var colorLerpAmt = 0;
var colorLerpSpeed = 0.002;
var lerpSpeed = 0.03;

function setup() {
  canvas = createCanvas(4 * windowWidth, 4 * windowHeight);
  canvas.position(0, 0, "fixed");
  frameRate(60);
  timeFrames = timeResetMin * 3600;
  reset();

  noStroke();
  isClear = false;
}

function draw() {
  // background(0);
  // if (mouseIsPressed) {
  ps.run(wind);
  // }

  time++;

  if (time > timeFrames) {
    // time = 0;
    if (isClear != true) {
      wipe();
    } else {
      reset();
    }
  }
}

function reset() {
  if (ps != null) {
    ps.particles.forEach((particle) => {
      particle = null;
    });
    ps = null;
  }
  if (wind != null) {
    wind = null;
  }

  time = 0;
  wipeCurrentRadius = 1;
  lerpAmt = 0;
  colorAlpha = 0;
  colorLerpAmt = 0;

  ps = new ParticleSystem();
  wind = new VectorField();

  background(color(64, 5, 122));
  background(0);
  circleColor = ps.partColor;

  wind.createField(draw_vectors);
  isClear = false;
}

function wipe() {
  fill(color(circleColor.x, circleColor.y, circleColor.z, colorAlpha));
  circle(windowWidth / 2, windowHeight / 2, wipeCurrentRadius + circleBuffer);

  fill(0);
  circle(windowWidth / 2, windowHeight / 2, wipeCurrentRadius);

  wipeCurrentRadius = lerp(1, windowWidth, lerpAmt);
  colorAlpha = lerp(0, 255, colorLerpAmt);

  lerpAmt += lerpSpeed;
  colorLerpAmt += colorLerpSpeed;

  if (wipeCurrentRadius > windowWidth * 2) {
    isClear = true;
    console.log("Fully Clear");
  }
}
