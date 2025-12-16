const fs = require("fs");

// Day 1
const day1_rotations = fs.readFileSync('./2025/day1.txt', 'utf-8').split('\n');

function countZeroPositions(rotations) {
  let dial = 50;
  let zeroEnds = 0;
  let zeroClicks = 0;

  rotations.forEach(rotation => {
    const dir = rotation[0];
    const move = Number(rotation.slice(1));

    for (let i = 1; i <= move; i++) {
      if (dir === "R") dial++;
      else dial--;

      if (dial > 99) dial = 0;
      if (dial < 0) dial = 99;
      if (dial === 0) zeroClicks++;
    }
    if (dial === 0) zeroEnds++;
  });

  console.log(zeroEnds);
  console.log(zeroClicks);
}

// Day 2
const day2_ids = fs.readFileSync('./2025/day2.txt', 'utf-8').split(',');

function sumInvalidIds(ids, maxReps) {
  const invalids = new Set();

  ids.forEach(range => {
    const [from, to] = range.split('-');

    for (let reps = 2; reps <= (maxReps || to.length); reps++) {   
      if (from.length % reps === 0 || to.length % reps === 0) {
        if (from.length % reps === 0) {
          let pattern = Number(from.slice(0, from.length / reps));
          while (Number(`${pattern}`.repeat(reps)) < Number(from)) pattern++;

          for (let x = Number(`${pattern}`.repeat(reps)); x <= Number(to); x = Number(`${pattern}`.repeat(reps))) {
            invalids.add(x);
            pattern++;
          }
        } else {
          let pattern = Number(`1${'0'.repeat(Math.floor(from.length / reps))}`);
          for (let x = Number(`${pattern}`.repeat(reps)); x <= Number(to); x = Number(`${pattern}`.repeat(reps))) {
            invalids.add(x);
            pattern++;
          }
        }
      }
    }
  });

  const sum = [...invalids].reduce((a, b) => a + b, 0);
  console.log(sum);
}

// Day 3
const day3_batteries = fs.readFileSync('./2025/day3.txt', 'utf-8').split('\n');

function sumHighestJoltage(batteries) {
  let sum = 0;

  batteries.forEach(bank => {
    const nums = bank.split("").map(Number);
    let front = Math.max(...nums);
    if (nums.indexOf(front) === nums.length - 1) front = Math.max(...nums.filter((x) => x !== front));
    const back = Math.max(...nums.slice(nums.indexOf(front) + 1));
    sum += front * 10 + back;
  });

  console.log(sum);
}

function sumHighestGiantJoltage(batteries) {
  let sum = 0;

  batteries.forEach((bank) => {
    const memo = {};
    const queue = { 0: [""] };
    let id = 0;
    let highest = "0";

    const clearQueue = () => {
      queue[id].shift();
      if (queue[id].length === 0) {
        delete queue[id];
        id++;
      }
    };

    while (id <= bank.length) {
      const currentJoltage = queue[id][0];
      if (currentJoltage.length === 12) {
        if (Number(currentJoltage) > Number(highest)) {
          highest = currentJoltage;
        }
        clearQueue();
        continue;
      }
      if (currentJoltage && Number(highest.slice(0, currentJoltage.length)) > Number(currentJoltage)) {
        clearQueue();
        continue;
      }
      if (memo[[currentJoltage, id].join(",")] || id + (12 - currentJoltage.length) > bank.length) {
        clearQueue();
        continue;
      }
      memo[[currentJoltage, id].join(",")] = true;

      if (!queue[id + 1]) queue[id + 1] = [];
      queue[id + 1].push(currentJoltage); // skip num
      queue[id + 1].push(currentJoltage + bank[id]);
      clearQueue();
    }
    sum += Number(highest);
  });

  console.log(sum);
}

// Day 4
const day4_papers = fs.readFileSync('./2025/day4.txt', 'utf-8').split('\n').map(row => row.split(''));

function countAccessiblePapers(papers) {
  let count = 0;

  for (let y = 0; y < papers.length; y++) {
    for (let x = 0; x < papers[0].length; x++) {
      if (papers[y][x] !== "@") continue;
      let thisCount = 0;
      if (papers[y - 1] && papers[y - 1][x] === "@") thisCount++;
      if (papers[y - 1] && papers[y - 1][x - 1] === "@") thisCount++;
      if (papers[y - 1] && papers[y - 1][x + 1] === "@") thisCount++;
      if (papers[y + 1] && papers[y + 1][x] === "@") thisCount++;
      if (papers[y + 1] && papers[y + 1][x - 1] === "@") thisCount++;
      if (papers[y + 1] && papers[y + 1][x + 1] === "@") thisCount++;
      if (papers[y][x - 1] === "@") thisCount++;
      if (papers[y][x + 1] === "@") thisCount++;
      if (thisCount < 4) count++;
    }
  }

  console.log(count);
}

function removePaper(papers) {
  let count = 0;
  let lastRemove = 0;

  do {
    lastRemove = 0;
    const papersCopy = JSON.parse(JSON.stringify(papers));
    for (let y = 0; y < papers.length; y++) {
      for (let x = 0; x < papers[0].length; x++) {
        if (papers[y][x] !== "@") continue;
        let thisCount = 0;
        if (papers[y - 1] && papers[y - 1][x] === "@") thisCount++;
        if (papers[y - 1] && papers[y - 1][x - 1] === "@") thisCount++;
        if (papers[y - 1] && papers[y - 1][x + 1] === "@") thisCount++;
        if (papers[y + 1] && papers[y + 1][x] === "@") thisCount++;
        if (papers[y + 1] && papers[y + 1][x - 1] === "@") thisCount++;
        if (papers[y + 1] && papers[y + 1][x + 1] === "@") thisCount++;
        if (papers[y][x - 1] === "@") thisCount++;
        if (papers[y][x + 1] === "@") thisCount++;
        if (thisCount < 4) {
          count++;
          papersCopy[y][x] = ".";
          lastRemove++;
        }
      }
    }
    papers = papersCopy;
  } while (lastRemove > 0);

  console.log(count);
}

// Day 5
const [day5_ranges, day5_ingredients] = fs.readFileSync('./2025/day5.txt', 'utf-8').split('\n\n').map(x => x.split('\n'));

function countFreshIngredients(ranges, ingredients) {
  let count = 0;
  const rangesNums = ranges.map(range => {
    const [from, to] = range.split("-").map(Number);
    return [from, to];
  });

  ingredients.forEach(i => {
    if (rangesNums.some((range) => Number(i) >= range[0] && Number(i) <= range[1])) count++;
  });

  console.log(count);
}

// Taken from AoC 2021
function addRange(ranges, rangeToAdd) {
  const allRanges = [...JSON.parse(JSON.stringify(ranges)), rangeToAdd];
  allRanges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return allRanges.reduce((ranges, newRange) => {
    const lastRange = ranges[ranges.length - 1] || [];
    if (lastRange.length > 0 && newRange[0] <= lastRange[1] + 1) { // last +1 because [2,3] & [4,5] can be combined
      // connecting 2 ranges into 1
      if (lastRange[1] < newRange[1]) {
        lastRange[1] = newRange[1];
      }
      return ranges;
    }
    // leaving 2 ranges
    return ranges.concat([newRange]);
  }, []);
}

function countFreshIds(ranges) {
  const rangesNums = ranges.map(range => {
    const [from, to] = range.split("-").map(Number);
    return [from, to];
  });

  let combinedRanges = [];
  rangesNums.forEach(r => {
    combinedRanges = addRange(combinedRanges, r);
  });

  let sum = 0;
  combinedRanges.forEach(r => {
    sum += r[1] - r[0] + 1;
  });
  console.log(sum);
}

// Day 6
const day6_operations = fs.readFileSync('./2025/day6.txt', 'utf-8').split("\n").map(row => row.split(" ").filter(x => !!x));
const day6_operations_raw = fs.readFileSync('./2025/day6.txt', 'utf-8').split("\n");

function makeCephalopodMath(operations) {
  let sum = 0;
  for (let i = 0; i < operations[0].length; i++) {
    const symbol = operations[4][i];
    sum += eval(`${operations[0][i]} ${symbol} ${operations[1][i]} ${symbol} ${operations[2][i]} ${symbol} ${operations[3][i]}`);
  }
  console.log(sum);
}

function makeCorrectCephalopodMath(operations, operationsRaw) {
  let sum = 0;
  let rawIdx = 0;
  for (let i = 0; i < operations[0].length; i++) {
    const symbol = operations[4][i];
    const numsL = Math.max(operations[0][i].length, operations[1][i].length, operations[2][i].length, operations[3][i].length);
    const nums = Array(numsL).fill("");

    let num = 0;
    for (let ri = rawIdx; ri < rawIdx + numsL; ri++) {
      for (let row = 0; row <= 3; row++) {
        nums[num] += operationsRaw[row][ri];
      }
      num++;
    }

    rawIdx += numsL + 1; // +1 cause of space
    sum += nums.map(Number).reduce((a, b) => eval(`${a} ${symbol} ${b}`, symbol === "+" ? 0 : 1));
  }
  console.log(sum);
}

// Day 7
const day7_map = fs.readFileSync('./2025/day7.txt', 'utf-8').split("\n").map(row => row.split(""));

function splitBeam(map) {
  const splittersUsed = new Set();

  const memo = {};
  const moveBeam = (x, y) => {
    if (y === map.length - 1) return 1; // No more splitters, end of timeline
    if (memo[[x, y].join(",")]) return memo[[x, y].join(",")];

    let thisTimelines = 0;

    if (map[y + 1][x] === ".") thisTimelines += moveBeam(x, y + 1);
    else { // splitter found
      splittersUsed.add([x, y + 1].join(","));
      thisTimelines += moveBeam(x - 1, y + 1);
      thisTimelines += moveBeam(x + 1, y + 1);
    }

    return (memo[[x, y].join(",")] = thisTimelines);
  };

  const timelines = moveBeam(map[0].indexOf("S"), 0);
  console.log(splittersUsed.size);
  console.log(timelines);
}

// Day 8
const day8_boxes = fs.readFileSync('./2025/day8.txt', 'utf-8').split("\n").map(row => row.split(",").map(Number));

function connect1000Boxes(boxes) {
  const distances = [];

  for (let boxA = 0; boxA < boxes.length; boxA++) {
    for (let boxB = boxA + 1; boxB < boxes.length; boxB++) {
      const boxACoords = boxes[boxA];
      const boxBCoords = boxes[boxB];
      const distance = Math.sqrt((boxACoords[0] - boxBCoords[0]) ** 2 + (boxACoords[1] - boxBCoords[1]) ** 2 + (boxACoords[2] - boxBCoords[2]) ** 2);
      distances.push({ distance, boxA, boxB });
    }
  }

  distances.sort((a, b) => a.distance - b.distance);

  let connectionsLeft = 1000;
  const circuts = boxes.map((b, id) => [id]);

  const connectClosest = () => {
    const closest = distances.shift();
    const circutA = circuts.findIndex((c) => c.includes(closest.boxA));
    const circutB = circuts.findIndex((c) => c.includes(closest.boxB));
    if (circutA !== circutB) {
      if (circutB > circutA) {
        const [toConnect] = circuts.splice(circutB, 1);
        circuts[circutA].push(...toConnect);
      } else {
        const [toConnect] = circuts.splice(circutA, 1);
        circuts[circutB].push(...toConnect);
      }
    }
    return closest;
  };

  while (connectionsLeft > 0) {
    connectClosest();
    connectionsLeft--;
  }

  circuts.sort((a, b) => b.length - a.length);
  console.log(circuts[0].length * circuts[1].length * circuts[2].length);

  // Part 2
  let lastConnected;
  while (circuts.length > 1) {
    lastConnected = connectClosest();
  }

  console.log(boxes[lastConnected.boxA][0] * boxes[lastConnected.boxB][0]);
}

// Day 9
const day9_tiles = fs.readFileSync('./2025/day9.txt', 'utf-8').split("\n").map(row => row.split(",").map(Number));

function findLargestRectangle(tiles) {
  const topTiles = [];
  const bottomTiles = [];
  const maxY = Math.max(...tiles.map(t => t[1]));

  tiles.forEach(tile => {
    if (tile[1] < maxY / 2) topTiles.push(tile);
    else bottomTiles.push(tile);
  });

  let largestRectangle = 0;
  topTiles.forEach(topTile => {
    const [tx, ty] = topTile;
    bottomTiles.forEach(bottomTile => {
      const [bx, by] = bottomTile;
      const area = (Math.abs(bx - tx) + 1) * (Math.abs(by - ty) + 1);
      if (area > largestRectangle) largestRectangle = area;
    })
  });

  console.log(largestRectangle);
}

// Ray Casting algorithm
function isPointInPolygon(point, polygon) {
  const [x, y] = point;
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0],
      yi = polygon[i][1];
    const xj = polygon[j][0],
      yj = polygon[j][1];

    // Check if the point is within the Y-range of the edge and if the point is to the left of the edge
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;

    if (intersect) {
      inside = !inside;
    }
  }

  return inside;
}

function findLargestRectangleInsidePolygon(tiles) {
  const topTiles = [];
  const bottomTiles = [];

  // The points create a circle-like shape with a divider somewhere in the center, which prevents rectangles to be formed from top to bottom
  const dividerY = [];

  for (let tileA = 0; tileA < tiles.length - 1; tileA++) {
    const tileB = tileA + 1;
    if (tiles[tileA][0] === tiles[tileB][0]) {
    } else {
      if (Math.abs(tiles[tileA][0] - tiles[tileB][0]) > 50000) {
        dividerY.push(tiles[tileA][1]);
      }
    }
  }
  dividerY.sort((a, b) => a - b);

  tiles.forEach(tile => {
    if (tile[1] <= dividerY[0]) topTiles.push(tile);
    else if (tile[1] >= dividerY[1]) bottomTiles.push(tile);
  });

  let largestRectangle = 0;
  const checkPointsInHalf = (tiles) => {
    tiles.forEach(tileA => {
      const [ax, ay] = tileA;
      tiles.forEach(tileB => {
        const [bx, by] = tileB;

        // Check if opposite corners are in the polygon
        if (!isPointInPolygon([ax, by], tiles) || !isPointInPolygon([bx, ay], tiles)) {
          return;
        }

        const [smallerY, biggerY] = [ay, by].sort((a, b) => a - b);
        // Check points on vertical sides of rectangle (those on horizontal "should" match cause it's a semi-circle)
        for (let y = smallerY + 1; y < biggerY; y++) {
          if (!isPointInPolygon([ax, y], tiles) || !isPointInPolygon([bx, y], tiles)) return;
        }

        const area = (Math.abs(bx - ax) + 1) * (Math.abs(by - ay) + 1);
        if (area > largestRectangle) largestRectangle = area;
      });
    });
  };
  checkPointsInHalf(topTiles);
  checkPointsInHalf(bottomTiles);

  console.log(largestRectangle);
}

// Day 10
const day10_lights = fs.readFileSync('./2025/day10.txt', 'utf-8').split("\n").map(row => row.split(" "));

String.prototype.replaceAt = function(index, replacement) {
  return this.substr(0, index) + replacement + this.substr(index + replacement.length);
}

function turnOnLights(lights) {
  let buttonPresses = 0;

  lights.forEach(light => {
    const pattern = light.shift().slice(1, -1);
    light.pop(); // Remove last one as it's irrelevant in this part
    const moves = light.map(l => l.slice(1, -1).split(',').map(Number))

    const queue = { 0: [pattern.replaceAll('#', '.')] }
    const memo = {};
    let presses = 0;

    const clearQueue = () => {
      queue[presses].shift();
      if (queue[presses].length === 0) {
        delete queue[presses];
        presses++;
      }
    };
    let patternFound = false;
    while (!patternFound) {
      const currentLights = queue[presses][0];
      if (currentLights === pattern) {
        joltageSet = true;
        break;
      }
      if (memo[currentLights]) {
        clearQueue();
        continue;
      }
      memo[currentLights] = true;

      if (!queue[presses + 1]) queue[presses + 1] = [];
      for (let m = 0; m < moves.length; m++) {
        let newLights = currentLights;
        moves[m].forEach(light => {
          newLights = newLights.replaceAt(light, newLights[light] === '#' ? '.' : '#');
        });
        queue[presses + 1].push(newLights);
      }

      clearQueue();
    }
    
    buttonPresses += presses;
  });

  console.log(buttonPresses);
}

const { init } = require('z3-solver');
/* 
  From first example `(3) (1,3) (2) (2,3) (0,2) (0,1) {3,5,4,7}, we cam make an equation like this:
  3p + 5q + 4r + 7s = a*s + b*q + b*s + c*r + d*r + d*s + e*p + e*r + f*p + f*q
  Which can be converted to: 3p + 5q + 4r + 7s = p(e+f) + q(b+f) + r(c+d+e) + s(a+b+d)
  And then splitted into many easier equations: 3 = e + f, 5 = b + f, 4 = c + d + e, 7 = a + b + d
*/
async function setupJoltage(lights) {
  const { Context } = await init();
  const { Optimize, Int } = new Context("main");

  const variableNames = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm'];
  let buttonPresses = 0;

  for (const light of lights) {
    const solver = new Optimize();
    const pattern = light.pop().slice(1, -1).split(",").map(Number);
    light.shift(); // First is irrelevant in this part
    const moves = light.map((l) => l.slice(1, -1).split(",").map(Number));

    const variables = [];
    moves.forEach((m, id) => {
      variables.push(Int.const(variableNames[id]));
    });

    pattern.forEach((joltage, id) => {
      const appearsIn = [];
      moves.forEach((m, mId) => {
        if (m.includes(id)) appearsIn.push(mId);
      });
      solver.add(appearsIn.slice(1).reduce((a, b) => a.add(variables[b]), variables[appearsIn[0]]).eq(joltage));
    });

    for (const v of variables) {
      solver.add(v.ge(0)); // Each must be >= 0
    }

    const sum = variables.slice(1).reduce((a, b) => a.add(b), variables[0]);
    solver.minimize(sum);

    await solver.check();
    const model = solver.model();
    buttonPresses += Number(model.eval(sum).toString());
  }

  console.log(buttonPresses);
}

// Day 11
const day11_devices = fs.readFileSync('./2025/day11.txt', 'utf-8').split("\n").map(row => row.split(" "));

function countPathsToOut(devices) {
  const paths = {};
  JSON.parse(JSON.stringify(devices)).forEach(d => {
    const source = d.shift().slice(0,-1);
    paths[source] = d;
  });
  
  const memo = {};
  const toNextDevice = (device) => {
    if (memo[device]) return memo[device];
    if (device === 'out') return 1;
    let thisPaths = 0;

    for (const path of paths[device]) {
      thisPaths += toNextDevice(path);
    }
    return memo[device] = thisPaths;
  }
  const result = toNextDevice('you');
  console.log(result);
}

function countPathsToOutThroughOthers(devices) {
  const paths = {};
  JSON.parse(JSON.stringify(devices)).forEach(d => {
    const source = d.shift().slice(0,-1);
    paths[source] = d;
  });
  
  const memo = {};
  const toNextDevice = (device, fft, dac) => {
    const id = [device, fft, dac];
    if (memo[id] !== undefined) return memo[id];
    if (device === 'out') {
      if (fft && dac) return 1;
      return 0;
    }
    let thisPaths = 0;

    for (const path of paths[device]) {
      thisPaths += toNextDevice(path, fft || path === 'fft', dac || path === 'dac');
    }
    return memo[id] = thisPaths;
  }
  const result = toNextDevice('svr', false, false);
  console.log(result);
}

// Day 12
const day12_presents = fs.readFileSync('./2025/day12_presents.txt', 'utf-8').split("\n\n").map(present => present.split("\n").map(row => row.split("")));
const day12_trees = fs.readFileSync('./2025/day12_trees.txt', 'utf-8').split("\n").map(row => row.split(" "));

// Used the most stupid idea I had and it turned out to be correct xD
// No flipping, no fitting, just check if a whole 3x3 boxes fit under the tree
function countFittingPresents(presents, trees) {
  let count = 0;
  trees.forEach(tree => {
    const size = tree.shift().slice(0,-1);
    const [x,y] = size.split('x').map(Number);
    const area = x * y;
    const maxSpace = tree.reduce((a, b) => a + Number(b), 0) * 9;
    if (area >= maxSpace) count++;
  });

  console.log(count);
}


// -----Answers for solved days-----
// Uncomment proper lines to get them
// Total runtime: 13.2 sec

// console.log('Day 1, part 1 & 2:');
// countZeroPositions(day1_rotations);

// console.log('Day 2, part 1:');
// sumInvalidIds(day2_ids, 2);
// console.log('Day 2, part 2:');
// sumInvalidIds(day2_ids);

// console.log('Day 3, part 1:');
// sumHighestJoltage(day3_batteries);
// console.log('Day 3, part 2:');
// sumHighestGiantJoltage(day3_batteries);

// console.log('Day 4, part 1:');
// countAccessiblePapers(day4_papers);
// console.log('Day 4, part 2:');
// removePaper(day4_papers);

// console.log('Day 5, part 1:');
// countFreshIngredients(day5_ranges, day5_ingredients);
// console.log('Day 5, part 2:');
// countFreshIds(day5_ranges);

// console.log('Day 6, part 1:');
// makeCephalopodMath(day6_operations);
// console.log('Day 6, part 2:');
// makeCorrectCephalopodMath(day6_operations, day6_operations_raw);

// console.log('Day 7, part 1 & 2:');
// splitBeam(day7_map);

// console.log('Day 8, part 1 & 2:');
// connect1000Boxes(day8_boxes);

// console.log('Day 9, part 1:');
// findLargestRectangle(day9_tiles);
// console.log('Day 9, part 2:');
// findLargestRectangleInsidePolygon(day9_tiles);

// console.log('Day 10, part 1:');
// turnOnLights(JSON.parse(JSON.stringify(day10_lights)));
// console.log('Day 10, part 2:');
// setupJoltage(day10_lights);

// console.log('Day 11, part 1:');
// countPathsToOut(day11_devices);
// console.log('Day 11, part 2:');
// countPathsToOutThroughOthers(day11_devices);

// console.log('Day 12:');
// countFittingPresents(day12_presents, day12_trees);
