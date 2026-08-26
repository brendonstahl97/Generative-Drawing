class VectorField {
  constructor(canvas) {
    this.interval = config.vectorInterval;
    this.cols = floor(canvas.width / this.interval);
    this.rows = floor(canvas.height / this.interval);

    this.step = 0.1;
    this.zOffset = 0;
    this.forceVectors = [];
  }

  createField(draw_vectors = false) {
    noiseSeed(random(-100, 100));

    var xOffset = 0;

    for (let x = 0; x < this.cols; x++) {
      var yOffset = 0;

      for (let y = 0; y < this.rows; y++) {
        var index = x + y * this.cols;
        var angle = noise(xOffset, yOffset, this.zOffset) * (TWO_PI * 4);
        var v = p5.Vector.fromAngle(angle);
        v.setMag(random(0.01, 0.5));

        this.forceVectors[index] = v;
        yOffset += this.step;

        if (draw_vectors) stroke(255, 50);

        push();
        translate(x * this.interval, y * this.interval);
        rotate(v.heading());
        line(0, 0, this.interval, 0);
        pop();
      }
      xOffset += this.step;
    }
  }
}
