/* My project is inspired by the current global and governmental push for environmental awareness and sustainability. I wanted to explore how interaction can be used as a subtle form of persuasion where user actions directly influence a living digital ecosystem.
I used a Boids to create a dynamic and responsive environment, allowing the ecosystem to feel alive and constantly evolving based on user input. This reinforces the idea that individual actions, even small ones, can collectively impact the environment.
When the user click and drags across the screen, flowers bloom and environmental words gradually disappear. This represents that attention and action done to specific aspects of nature leads to visible growth and regeneration within the ecosystem.
I also added a “press C” interaction to grow bushes. The more the key is pressed, the denser the vegetation becomes, symbolising how consistent and repeated sustainable actions can lead to a richer and healthier environment.
Additionally, I added a "press S” interaction to spawn insects that move freely across the space. However, there is more to it. When flowers are generated through user interaction (Click and Drag), the insects would naturally be drawn towards them.
This creates a dependency loop where living creatures are attracted to areas where nature is nurtured, reinforcing the idea that biodiversity thrives when humans actively care for the environment.
Overall, the system is designed as an interactive feedback loop between human action and ecological response, encouraging users to reflect on how even small contributions can shape and sustain a living ecosystem.
 */

let flock = [];
let bushes = [];
let words = [];
let insects = [];

let blooming = false;

let envWords = [
  "SUSTAIN","REDUCE","REUSE","RECYCLE","GROW","NATURE",
  "FLOWERS","GREEN","EARTH","CARE","FOREST","OCEAN",
  "CLIMATE","REDUCE","RESTORE","BUS","MRT",
  "ENVIRONMENT","ECO","WORLD","EARTH","LIFE","CLEAN",
  "WATER","SOIL","AIR","TREES","ENERGY","CAR"
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("Arial");
  textSize(10);
  fillWords();
}


function draw() {
  background(0,0,0);

  for (let w of words) {
    w.update();
    w.show();
  }

  if (blooming & frameCount % 3 === 0) {
    let count = int(random(1, 10));
    for (let i = 0; i < count; i++) {
      bushes.push(new Bush(random(width), random(height)));
    }
  }

  for (let b of bushes) {
    b.update();
    b.show();
  }

  for (let boid of flock) {
    boid.edges();
    boid.flock(flock);
    boid.update();
    boid.show();
  }

  for (let i of insects) {
    i.edges();
    i.update();
    i.show();
  }

  fill(0, 150);
  noStroke();
  rect(10, height - 90, 280, 75, 8);

  fill(255);
  textSize(12);
  textStyle(NORMAL)
  text(
    "Click and drag mouse to grow flowers\n" +
    "Press 'A' to reset\n" +
    "Press 'C' to grow bushes\n" +
    "Press 'S' to spawn insects",
    20,
    height - 70
  );
}

function fillWords() {
  words = [];
  bushes = [];
  flock = [];
  insects = [];

  let y = 0;

  while (y < height) {
    let x = 0;

    while (x < width) {
      let word = random(envWords);

      words.push(new Word(
        word,
        x + random(-1,1),
        y + random(-1,1)
      ));

      x += textWidth(word) + 14;
    }

    y += 13;
  }
}

class Word {
  constructor(txt,x,y){
    this.txt = txt;
    this.x = x;
    this.y = y;
    this.alpha = 180;
    this.fading = false;
  }

  fade(){
    this.fading = true;
  }

  update(){
    if(this.fading){
      this.alpha -= 3;
      if(this.alpha < 0) this.alpha = 0;
    }
  }

  show(){
    fill(60,130,80,this.alpha);
    noStroke();
    text(this.txt,this.x,this.y);
  }
}

function mouseDragged(){

  for(let w of words){
    let d = dist(mouseX,mouseY,w.x,w.y);
    if(d < 60){
      w.fade();
    }
  }

  for(let i=0;i<3;i++){
    let offset = p5.Vector.random2D().mult(10);
    flock.push(new Boid(mouseX + offset.x, mouseY + offset.y));
  }
}

function keyPressed(){

  if(key === 'A' || key === 'a'){
    flock = [];
    bushes = [];
    insects = [];
    blooming = false;

    fillWords();

    for (let w of words) {
      w.alpha = 180;
      w.fading = false;
    }
  }

  if(key === 'C' || key === 'c'){
   let count = int(map(bushes.length, 0, 300, 5, 20));
   for(let i = 0; i < count; i++){
     bushes.push(new Bush(random(width), random(height)));
    }
  }

  if(key === 'S' || key === 's'){
    for(let i = 0; i < 8; i++){
      insects.push(new Insect(random(width), random(height)));
    }
  }
}

class Boid{
  constructor(x,y){
    this.position = createVector(x,y);
    this.velocity = p5.Vector.random2D();
    this.velocity.setMag(random(1,1.2));
    this.acceleration = createVector();
    this.maxForce = 0.12;
    this.maxSpeed = 1.5;
    this.size = random(1,7);

    this.petal = color(
      random(255),
      random(180,220),
      random(200,255),
      200
    );
  }

  edges(){
    if(this.position.x > width) this.position.x = 0;
    if(this.position.x < 0) this.position.x = width;
    if(this.position.y > height) this.position.y = 0;
    if(this.position.y < 0) this.position.y = height;
  }

  flock(boids){
    let alignment = this.align(boids);
    let cohesion = this.cohesion(boids);
    let separation = this.separation(boids);
    separation.mult(1.8);

    this.acceleration.add(alignment);
    this.acceleration.add(cohesion);
    this.acceleration.add(separation);
  }

  align(boids){
    let perception = 40;
    let steering = createVector();
    let total = 0;

    for(let other of boids){
      let d = dist(this.position.x,this.position.y,other.position.x,other.position.y);
      if(other != this && d < perception){
        steering.add(other.velocity);
        total++;
      }
    }

    if(total>0){
      steering.div(total);
      steering.setMag(this.maxSpeed);
      steering.sub(this.velocity);
      steering.limit(this.maxForce);
    }
    return steering;
  }

  cohesion(boids){
    let perception = 50;
    let steering = createVector();
    let total = 0;

    for(let other of boids){
      let d = dist(this.position.x,this.position.y,other.position.x,other.position.y);
      if(other != this && d < perception){
        steering.add(other.position);
        total++;
      }
    }

    if(total>0){
      steering.div(total);
      steering.sub(this.position);
      steering.setMag(this.maxSpeed);
      steering.sub(this.velocity);
      steering.limit(this.maxForce);
    }
    return steering;
  }

  separation(boids){
    let perception = 20;
    let steering = createVector();
    let total = 0;

    for(let other of boids){
      let d = dist(this.position.x,this.position.y,other.position.x,other.position.y);
      if(other != this && d < perception){
        let diff = p5.Vector.sub(this.position,other.position);
        diff.div(d*d);
        steering.add(diff);
        total++;
      }
    }

    if(total>0){
      steering.div(total);
      steering.setMag(this.maxSpeed);
      steering.sub(this.velocity);
      steering.limit(this.maxForce);
    }
    return steering;
  }

  update(){
    this.position.add(this.velocity);
    this.velocity.add(this.acceleration);
    this.velocity.limit(this.maxSpeed);
    this.acceleration.mult(0);
  }

  show(){
    push();
    translate(this.position.x,this.position.y);

    noStroke();
    fill(this.petal);

    for(let i=0;i<6;i++){
      ellipse(0,this.size,this.size*0.9,this.size*1.3);
      rotate(TWO_PI/6);
    }

    fill(255,220,120);
    ellipse(0,0,this.size,this.size);

    pop();
  }
}

class Bush{
  constructor(x,y){
    this.x = x;
    this.y = y;
    this.targetSize = random(10,80);
    this.size = 0;
  }

  update(){
    this.size = lerp(this.size, this.targetSize, 0.08);
  }

  show(){
    push();
    translate(this.x,this.y);

    noStroke();

    fill(70,150,90,200);
    ellipse(0,0,this.size);
    ellipse(-this.size*0.4,0,this.size*0.8);
    ellipse(this.size*0.4,0,this.size*0.8);

    fill(100,180,110,180);
    ellipse(0,-this.size*0.2,this.size*0.7);

    pop();
  }
}

class Insect{
  constructor(x,y){
    this.position = createVector(x,y);
    this.velocity = p5.Vector.random2D();
    this.acceleration = createVector();
    this.maxSpeed = random(1.2,2);
    this.maxForce = 0.05;

    this.size = random(4,18);

    this.type = random(["bee","butterfly"]);

    this.butterflyColor = color(
      random(150,255),
      random(150,255),
      random(150,255),
      220
    );
  }

  edges(){
    if(this.position.x > width) this.position.x = 0;
    if(this.position.x < 0) this.position.x = width;
    if(this.position.y > height) this.position.y = 0;
    if(this.position.y < 0) this.position.y = height;
  }

  followFlowers(){
    if(flock.length === 0) return;

    let closest = null;
    let record = Infinity;

    for(let f of flock){
      let d = dist(this.position.x,this.position.y,
                   f.position.x,f.position.y);

      if(d < record){
        record = d;
        closest = f;
      }
    }

    if(closest){
      let desired = p5.Vector.sub(closest.position,this.position);
      desired.setMag(this.maxSpeed);
      let steer = p5.Vector.sub(desired,this.velocity);
      steer.limit(this.maxForce);
      this.acceleration.add(steer);
    }
  }

  update(){
    this.followFlowers();

    this.velocity.add(this.acceleration);
    this.velocity.limit(this.maxSpeed);
    this.position.add(this.velocity);
    this.acceleration.mult(0);
  }

  show(){
    push();
    translate(this.position.x,this.position.y);
    noStroke();

    if(this.type === "bee"){
      fill(255,210,0);
      ellipse(0,0,this.size,this.size*0.7);

      stroke(0);
      strokeWeight(1);
      line(-this.size*0.2,-2,-this.size*0.2,2);
      line(this.size*0.2,-2,this.size*0.2,2);

      noStroke();
      fill(255,255,255,180);
      ellipse(-this.size*0.25,-this.size*0.4,this.size*0.7,this.size*0.5);
      ellipse(this.size*0.25,-this.size*0.4,this.size*0.7,this.size*0.5);

    }else{
      fill(this.butterflyColor);
      ellipse(-this.size*0.4,0,this.size,this.size*0.9);
      ellipse(this.size*0.4,0,this.size,this.size*0.9);

      fill(red(this.butterflyColor),
           green(this.butterflyColor),
           blue(this.butterflyColor),
           180);
      ellipse(-this.size*0.3,this.size*0.4,this.size*0.7);
      ellipse(this.size*0.3,this.size*0.4,this.size*0.7);

      fill(60);
      ellipse(0,0,this.size*0.2,this.size);
    }

    pop();
  }
}



