class Particle {
  constructor(locationVect, partColor) {
    this.acceleration = createVector(0, -0.01);
    this.velocity = createVector(random(-0.5, 0.5), random(-0.5, 0.5));
    this.pos = locationVect.copy();
    this.maxVel = config.particleMaxVelocity;
    this.radius = config.particleRadius;
    this.partColor = partColor;
    this.forceMultiplier = random(0.005, 0.001);
    this.lifespan = config.particleLifespan * 60
  }

  update() {
    this.lifespan -= 1
    this.velocity.add(this.acceleration);
    this.pos.add(this.velocity);
    this.velocity.limit(this.maxVel);
  }

  display() {
    noStroke();
    fill(this.partColor);
    ellipse(this.pos.x, this.pos.y, this.radius, this.radius);
  }

  getForce(vectorField) {
    var x = floor(this.pos.x / vectorField.interval);
    var y = floor(this.pos.y / vectorField.interval);
    var index = x + y * wind.cols;
    var force = wind.forceVectors[index];
    this.applyForce(force);
  }

  applyForce(force) {
    if (force != null) {
      var newforce = force.setMag(this.forceMultiplier);
      this.acceleration.add(newforce);
    }
  }

  run(vectorField) {
    this.getForce(vectorField);
    this.update();
    this.display();
  }

  isDead() {
    return this.lifespan <= 0 ? true : false;
  }

  isOnEdge() {
    if (
      this.pos.x < 1 ||
      this.pos.x > windowWidth - 1 ||
      this.pos.y < 1 ||
      this.pos.y > windowHeight - 1
    ) {
      return true;
    } else {
      return false;
    }
  }
}
