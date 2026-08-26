class ParticleSystem {
  constructor() {
    this.particles = [];
    this.spawnRate = config.particleSpawnRate;
    this.particleLimit = config.particleSpawnLimit;
    this.pickNewColor();
  }

  pickNewColor() {
    this.partColor = color(
      random(255),
      random(255),
      random(255),
      config.particleAlpha,
    );
  }

  addParticle() {
    for (let i = -1; ++i < this.spawnRate; ) {
      var x = random(0, windowWidth);
      var y = random(0, windowHeight);
      this.particles.push(new Particle(createVector(x, y), this.partColor));
    }
  }

  run(vectorField) {
    this.addParticle();

    this.particles = this.particles.filter((particle) => {
      if (!particle.isDead() && !particle.isOnEdge()) return true;
      return false;
    });

    var numExcessParticles = this.particles.length - this.particleLimit;

    if (numExcessParticles > 0) {
      this.particles.splice(0, numExcessParticles);
    }

    this.particles.map((particle) => {
      particle.run(vectorField);
    });
  }
}
