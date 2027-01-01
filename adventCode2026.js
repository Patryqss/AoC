const fs = require("fs");

// Day 1
const day1_ids = fs.readFileSync('./2026/day1.txt', 'utf-8').split('\n');

function findMostCommonIds(ids) {
  const dict = {};
  for (const id of ids) {
    if (!dict[id]) dict[id] = 0;
    dict[id]++;
  }

  const sorted = Object.entries(dict).sort((a, b) => b[1] - a[1]);
  console.log(sorted.slice(0,3).reduce((a, b) => a * Number(b[0]), 1));
  console.log(sorted.slice(-3).reduce((a, b) => a * Number(b[0]), 1));
}

// Day 2
const day2_waypoints = fs.readFileSync('./2026/day2.txt', 'utf-8').split('');

function travelWithRobot(waypoints) {
  let currentPosition = 'r';
  let steps = 0;
  const pattern = 'roygbv';

  for (const way of waypoints) {
    if (way === currentPosition) steps += 6;
    else {
      const now = pattern.indexOf(currentPosition);
      const then = pattern.indexOf(way);
      if (now < then) steps += then - now;
      else steps += 6 - now + then;
      currentPosition = way;
    }
  }

  console.log(steps);
}

function travelFarWithRobot(waypoints) {
  let steps = waypoints.filter(x => x === 'r').length * 6;
  const pattern = 'roygbv';
  const letters = pattern.split('');
  letters.shift();
  letters.reverse();

  for (const letter of letters) {
    steps += waypoints.filter(x => x === letter).length * 6;
    steps--; // Cause first will make the robot move by 5 steps
  }
  console.log(steps);
}

// Day 3
const day3_trees = fs.readFileSync('./2026/day3.txt', 'utf-8').split('\n').map(row => row.split(''));

function findSquares(trees) {
  let squares = 0;
  let squaresRotated = 0;

  for (let y = 0; y < trees.length - 1; y++) {
    for (let x = 0; x < trees[0].length - 1; x++) {
      if (trees[y][x] === '.') continue;

      for (let i = 1;; i++) {
        if (!trees[y+i] || !trees[y][x+i]) break;
        if (trees[y][x+i] === '#' && trees[y+i][x] === '#' && trees[y+i][x+i] === '#') {
          squares++;
          squaresRotated++;
        }
        for (let j = 1;; j++) {
          if (!trees[y+j] || !trees[y+i] || !trees[y+j+i]) break;
          const point2Coords = [y+j, x+i];
          const point2 = trees[point2Coords[0]][point2Coords[1]];
          if (!point2) break;
          const point3Coords = [point2Coords[0] + i, point2Coords[1] - j];
          const point3 = trees[point3Coords[0]][point3Coords[1]];
          if (!point3) break;
          const point4Coords = [y+i, x-j];
          const point4 = trees[point4Coords[0]][point4Coords[1]];
          if (!point4) break;
          if (point2 === '#' && point3 === '#' && point4 === '#') squaresRotated++;
        }
      }
    }
  }
  console.log(squares);
  console.log(squaresRotated);
}

// Day4
const day4_barcodes = fs.readFileSync('./2026/day4.txt', 'utf-8').split('\n').map(b => b.split(''));
const day4_barcodesTogether = fs.readFileSync('./2026/day4.txt', 'utf-8').split('\n').join('').split('');

function doesCodeMatchBar(bar, code) {
  for (let i = 0; i < bar.length; i++) {
    if (bar[i] === "?" || code[i % code.length] === '?') continue;
    if (bar[i] !== code[i % code.length]) return false;
  }
  return true;
}

function countBarcodesCost(barcodes) {
  let cost = 0;
  const letters = 'roygbv'.split('');

  for (const barcode of barcodes) {
    if (barcode.every(x => x === "?")) {
      cost++;
      continue;
    }

    let min = barcode.length;
    const addCode = (currentCode, i) => {
      if (currentCode.length >= min) return;
      if (doesCodeMatchBar(barcode, currentCode)) {
        min = currentCode.length;
        return;
      }
      if (barcode[i] !== '?') addCode(currentCode + barcode[i], i + 1);
      else {
        for (const letter of letters) {
          addCode(currentCode + letter, i + 1);
        }
      }
    }
    addCode('', 0);
    cost += min;
  }
  console.log(cost);
}

function countLongBarcodeCost(barcode) {
  // Realized the question is about the length, not the exact code, so this method does the trick quite cleverly
  for (let i = 20; i <= barcode.length; i++) {
    if (doesCodeMatchBar(barcode, barcode.slice(0, i))){
      console.log(i);
      break;
    }
  }
}

// Day 5
const day5_buttons = fs.readFileSync('./2026/day5.txt', 'utf-8').split(' ').map(b => b.slice(1,-1));

function getResutlsFromButtons(currentNum, buttons) {
  const results = [];
  for (const button of buttons) {
    if (Number.isInteger(Number(button))) {
      results.push(currentNum * 10 + Number(button));
    } else if (button.startsWith('*')) {
      results.push(currentNum * Number(button[1]));
    } else if (button.startsWith('/')) {
      results.push(Math.floor(currentNum / Number(button[1])));
    } else if (button.includes('->')) {
      results.push(Number(currentNum.toString().split('').map(x => x === button[0] ? button[button.length-1] : x).join('')));
    } else if (button === 'oct') {
      results.push(Number(currentNum.toString(8)));
    } else if (button === 'bksp') {
      results.push(Math.floor(currentNum / 10));
    }
  }

  return results;
}

function findReachableNums(buttons) {
  const reachable = new Set();

  const pressButton = (currentNum, numsPressed) => {
    if (numsPressed === 3) {
      reachable.add(currentNum);
      return;
    }

    for (const res of getResutlsFromButtons(currentNum, buttons)) {
      pressButton(res, numsPressed + 1);
    }
  }
  pressButton(0, 0);

  console.log([...reachable].reduce((a, b) => a + b, 0));
}

function findAllReachableNums(buttons) {
  const reachable = new Set();

  const memo = {};
  const pressButton = (currentNum) => {
    if (memo[currentNum] || currentNum >= 10000) return;
    memo[currentNum] = true;
    reachable.add(currentNum);

    for (const res of getResutlsFromButtons(currentNum, buttons)) {
      pressButton(res);
    }
  }
  pressButton(0);

  console.log([...reachable].reduce((a, b) => a + b, 0));
}

// Day 6
const day6_wires = fs.readFileSync('./2026/day6.txt', 'utf-8').split('\n');

function findMiddleId(wires) {
  const grid = {};

  wires.forEach(wire => {
    const [main, others] = wire.split('-');
    if (!grid[main]) grid[main] = new Set();
    others.split(',').forEach(other => {
      grid[main].add(other);
      if (!grid[other]) grid[other] = new Set();
      grid[other].add(main);
    });
  });

  while (Object.keys(grid).length > 1) {
    const toRemove = Object.entries(grid).filter(x => x[1].size < 4).map(x => x[0]);
    for (const removal of toRemove) {
      grid[removal].forEach(other => {
        if (grid[other]) grid[other].delete(removal);
      });
      delete grid[removal];
    }
  }

  console.log(Object.keys(grid)[0])
}

// Works only with my input. I had to manipulate first corner (line 251) and first neighbour (line 255) to get the same rotation of 1,2,3 as in the example
function find2026Coord(wires) {
  const grid = {};

  wires.forEach(wire => {
    const [main, others] = wire.split('-');
    if (!grid[main]) grid[main] = new Set();
    others.split(',').forEach(other => {
      grid[main].add(other);
      if (!grid[other]) grid[other] = new Set();
      grid[other].add(main);
    });
  });

  const gridLength = Math.sqrt(Object.keys(grid).length);
  const placedGrid = Array(gridLength).fill(0).map(x => Array(gridLength));
  
  const corners = Object.entries(grid).filter(x => x[1].size === 2).map(x => x[0]);
  const walls = Object.entries(grid).filter(x => x[1].size === 3).map(x => x[0]);
  const firstCorner = corners[3];
  const inTheGrid = new Set([firstCorner]);

  placedGrid[0][0] = firstCorner;
  const firstCornerNeighbour = [...grid[firstCorner]][1];
  placedGrid[0][1] = firstCornerNeighbour;
  inTheGrid.add(firstCornerNeighbour)
  let lastPlaced = firstCornerNeighbour;
  for (let i = 2; i < gridLength - 1; i++) {
    const connections = [...grid[lastPlaced]];
    const neighbour = connections.find(c => walls.includes(c));
    grid[neighbour].delete(lastPlaced);
    placedGrid[0][i] = neighbour;
    inTheGrid.add(neighbour);
    lastPlaced = neighbour
  }  
  
  const secondCorner = [...grid[lastPlaced]].find(c => corners.includes(c));
  placedGrid[0][gridLength-1] = secondCorner;
  inTheGrid.add(secondCorner);

  const org1 = [47,30];
  const our1 = [];
  const org2026 = [];
  const our2026 = [];

  for (let y = 1; y < gridLength; y++) {
    for (let x = 0; x < gridLength; x++) {
      const aboveMe = placedGrid[y-1][x];
      const me = [...grid[aboveMe]].find(x => !inTheGrid.has(x));
      inTheGrid.add(me);
      if (me === '1') our1.push(x,y);
      if (me === '2026') our2026.push(x,y);
      placedGrid[y][x] = me;
    }
  }

  const diffX = our1[0] - org1[0];
  const diffY = our1[1] - org1[1];
  org2026[0] = our2026[0] - diffX;
  org2026[1] = our2026[1] - diffY;
  console.log(org2026.join(','));
}

// Day 7
const day7_instructions = fs.readFileSync('./2026/day7.txt', 'utf-8').split('\n');
const NUMBER_REGEX = /-?[0-9]+/g;

function findShovel(instructions) {
  const locations = {};
  
  while (!locations.SHOVEL) {
    for (const inst of instructions) {
      const words = inst.split(' ');
      const loc = words[0];
      if (locations[loc]) continue;
      if (inst.includes('is at')) {
        const coords = inst.match(NUMBER_REGEX).map(Number);
        locations[loc] = coords;
      } else if (inst.includes('is between')) {
        const between1 = words[words.length - 1];
        const between2 = words[words.length - 3];
        if (!locations[between1] || !locations[between2]) continue;
        locations[loc] = [(locations[between1][0] + locations[between2][0]) / 2, (locations[between1][1] + locations[between2][1]) / 2];
      } else {
        const from = words[words.length - 1];
        if (!locations[from]) continue;
        const coords = inst.match(NUMBER_REGEX).map(Number);
        locations[loc] = [locations[from][0] + coords[0], locations[from][1] + coords[1]];
      }
    }
  }

  console.log(locations.SHOVEL.join(','));
}

const { init } = require('z3-solver');

/* 
  I don't like this one at all. At first it was fun, I kept discovering that some instructions can be converted like:
    `A is +3,-2 from B` => `B is -3,+2 from A` or `A between B and C` => `B is on the left of A and C`
  Which kept increasing the number of known locations. I also realized that some intructions are the same but with different name, like:
    `A is between B and C` and `D is between C and B`   which essentially means that A and D are the same
  And then I got stuck. No more things to convert and still almost 400 locations missing. Then I realized that the instructions must form some kind of giant system of equations...
  So yeah, I had to pull Z3, feed it with data and it solved it for me. Boring.
*/
async function findX(instructions) {
  const { Context } = await init();
  const { Solver, Real } = new Context('main');
  const solver = new Solver();

  function makePoint(name) {
    return {
      x: Real.const(`${name}_x`),
      y: Real.const(`${name}_y`),
    };
  }

  const points = {};

  for (const inst of instructions) {
    const words = inst.split(' ');
    const loc = words[0];
    if (!points[loc]) points[loc] = makePoint(loc);

    if (inst.includes('is at')) {
      const coords = inst.match(NUMBER_REGEX).map(Number);
      solver.add(points[loc].x.eq(coords[0]), points[loc].y.eq(coords[1]));
    } else if (inst.includes('is between')) {
      const between1 = words[words.length - 1];
      const between2 = words[words.length - 3];
      if (!points[between1]) points[between1] = makePoint(between1);
      if (!points[between2]) points[between2] = makePoint(between2);
      solver.add(points[loc].x.eq(points[between1].x.add(points[between2].x).div(2)));
      solver.add(points[loc].y.eq(points[between1].y.add(points[between2].y).div(2)));
    } else {
      const from = words[words.length - 1];
      if (!points[from]) points[from] = makePoint(from);
      const coords = inst.match(NUMBER_REGEX).map(Number);
      solver.add(points[loc].x.eq(points[from].x.add(coords[0])), points[loc].y.eq(points[from].y.add(coords[1])));
    }
  }

  await solver.check();
  const model = solver.model();
  console.log([Number(model.eval(points.X.x).toString()), Number(model.eval(points.X.y).toString())].join(','));
}

// Day 8
const day8_passData = fs.readFileSync('./2026/day8.txt', 'utf-8').split('\n').map(x => x.split(': ')[1]);

function generatePassword(passData) {
  const minL = Number(passData[1]) + Number(passData[2]);
  let string = passData[0];
  let N = 0;
  while (string.length < minL) {
    const substring = string.slice(N, N+N+1).split('').reverse().join('');
    string += substring;
    N++;
  }
  const password = string.slice(Number(passData[1]) - 1, minL - 1);
  console.log(password);
}

function sumOfArithm(start, step) {
  return start + (2 * 1 + (step - 1)) / 2 * step;
}

/* 
  This one was fun. I realized that I can check which letters are gonna create the password and just use them in reversed order.
  That already worked, but it took around 3s and my goal is to have everything sub 1s so I just run a second recurrenceStep, (reverse is dropped) and it calculates almost instantly.
*/
function generateLongPassword(passData, recurrenceStep = 0) {
  if (recurrenceStep === 0) {
    passData[1] = Number(passData[1]) + 100000000000000;
  }
  const minL = Number(passData[1]) + Number(passData[2]);
  let realStartFrom;
  for (let i = 1;; i++) {
    const sum = sumOfArithm(passData[0].length, i);
    if (sum > minL) {
      const diffFromSum = sum - minL;
      realStartFrom = diffFromSum + i;
      break;
    }
  }
  
  if (recurrenceStep === 0) {
    passData[1] = realStartFrom + 1;
    generateLongPassword(passData, 1);
    return;
  }
  
  const realMinL = Number(passData[2]) + realStartFrom;
  let string = passData[0];
  let N = 0;
  while (string.length < realMinL) {
    const substring = string.slice(N, N+N+1).split('').reverse().join('');
    string += substring;
    N++;
  }
  const password = string.slice(realStartFrom, realMinL);
  console.log(password);
}

// Day 9
const day9_mainboard = fs.readFileSync('./2026/day9.txt', 'utf-8').split('\n').map(x => x.split(''));

function getCostOfMainboard(mainboard) {
  const cost = { '|': 2, '-': 3, F: 5, '7': 7, L: 11, J: 13 };
  let dots = 0;
  let hashes = 0;
  let totalCost = 0;
  for (let y = 0; y < mainboard.length; y++) {
    for (let x = 0; x < mainboard[0].length; x++) {
      if (mainboard[y][x] === '#') hashes++;
      if (mainboard[y][x] === '.') dots++;
      if (mainboard[y][x] === '.' || mainboard[y][x] === '#') continue;
      totalCost += (1 + y + 1000 * x) * cost[mainboard[y][x]]; 
    }
  }
  return { totalCost, dots, hashes };
}

function fillMainboard(mainboard) {
  const filledMainboard = JSON.parse(JSON.stringify(mainboard));
  while (true) {
    let wasChange = false;

    for (let y = 0; y < mainboard.length; y++) {
      for (let x = 0; x < mainboard[0].length; x++) {
        if (filledMainboard[y][x] !== '.') continue;
        let possibleMoves = [];
        if (filledMainboard[y-1] && ['|','F','7'].includes(filledMainboard[y-1][x])) possibleMoves.push('^');
        if (filledMainboard[y+1] && ['|','L','J'].includes(filledMainboard[y+1][x])) possibleMoves.push('v');
        if (filledMainboard[y][x-1] && ['-','F','L'].includes(filledMainboard[y][x-1])) possibleMoves.push('<');
        if (filledMainboard[y][x+1] && ['-','7','J'].includes(filledMainboard[y][x+1])) possibleMoves.push('>');
        if (possibleMoves.length < 2) {
          if (filledMainboard[y-1] && ['.'].includes(filledMainboard[y-1][x])) possibleMoves.push('^');
          if (filledMainboard[y+1] && ['.'].includes(filledMainboard[y+1][x])) possibleMoves.push('v');
          if (filledMainboard[y][x-1] && ['.'].includes(filledMainboard[y][x-1])) possibleMoves.push('<');
          if (filledMainboard[y][x+1] && ['.'].includes(filledMainboard[y][x+1])) possibleMoves.push('>');
        }
        if (possibleMoves.length !== 2) continue;
        wasChange = true;

        if (possibleMoves.includes('^') && possibleMoves.includes('v')) filledMainboard[y][x] = '|';
        else if (possibleMoves.includes('<') && possibleMoves.includes('>')) filledMainboard[y][x] = '-';
        else if (possibleMoves.includes('v') && possibleMoves.includes('>')) filledMainboard[y][x] = 'F';
        else if (possibleMoves.includes('v') && possibleMoves.includes('<')) filledMainboard[y][x] = '7';
        else if (possibleMoves.includes('^') && possibleMoves.includes('>')) filledMainboard[y][x] = 'L';
        else if (possibleMoves.includes('^') && possibleMoves.includes('<')) filledMainboard[y][x] = 'J';
        wasChange = true;
      }
    }

    if (!wasChange) break;
  }

  console.log(getCostOfMainboard(filledMainboard).totalCost);
}

function fillIt(filledMainboard) {
  while (true) {
    let wasChange = false;

    for (let y = 0; y < filledMainboard.length; y++) {
      for (let x = 0; x < filledMainboard[0].length; x++) {
        if (filledMainboard[y][x] !== '.') continue;
        let possibleMoves = [];
        if (filledMainboard[y-1] && ['|','F','7'].includes(filledMainboard[y-1][x])) possibleMoves.push('^');
        if (filledMainboard[y+1] && ['|','L','J'].includes(filledMainboard[y+1][x])) possibleMoves.push('v');
        if (filledMainboard[y][x-1] && ['-','F','L'].includes(filledMainboard[y][x-1])) possibleMoves.push('<');
        if (filledMainboard[y][x+1] && ['-','7','J'].includes(filledMainboard[y][x+1])) possibleMoves.push('>');
        if (possibleMoves.length < 2) {
          if (filledMainboard[y-1] && ['.'].includes(filledMainboard[y-1][x])) possibleMoves.push('^');
          if (filledMainboard[y+1] && ['.'].includes(filledMainboard[y+1][x])) possibleMoves.push('v');
          if (filledMainboard[y][x-1] && ['.'].includes(filledMainboard[y][x-1])) possibleMoves.push('<');
          if (filledMainboard[y][x+1] && ['.'].includes(filledMainboard[y][x+1])) possibleMoves.push('>');
        }
        if (possibleMoves.length !== 2) continue;
        wasChange = true;

        if (possibleMoves.includes('^') && possibleMoves.includes('v')) filledMainboard[y][x] = '|';
        else if (possibleMoves.includes('<') && possibleMoves.includes('>')) filledMainboard[y][x] = '-';
        else if (possibleMoves.includes('v') && possibleMoves.includes('>')) filledMainboard[y][x] = 'F';
        else if (possibleMoves.includes('v') && possibleMoves.includes('<')) filledMainboard[y][x] = '7';
        else if (possibleMoves.includes('^') && possibleMoves.includes('>')) filledMainboard[y][x] = 'L';
        else if (possibleMoves.includes('^') && possibleMoves.includes('<')) filledMainboard[y][x] = 'J';
        wasChange = true;
      }
    }

    if (!wasChange) break;
  }
  return filledMainboard;
}

function hasClosedLoop(mainboard) {
  const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const connections = { // 0 - up, 1 - right, 2 - down, 3 - left
    '|': [0, 2],
    '-': [1, 3],
    F: [1, 2],
    '7': [2, 3],
    L: [0, 1],
    J: [0, 3],
  };
  const visited = mainboard.map(row => new Array(row.length));

  for (let y = 0; y < mainboard.length; y++) {
    for (let x = 0; x < mainboard[y].length; x++) {
      if (visited[y][x] || !connections[mainboard[y][x]]) continue;

      const stack = [[x, y]];
      visited[y][x] = 1;
      let isClosed = true;
      let size = 1;

      while (stack.length > 0) {
        const [currentX, currentY] = stack.pop();
        let connectedNeighbours = 0;

        for (const direction of connections[mainboard[currentY][currentX]]) {
          const [dx, dy] = directions[direction];
          const nextX = currentX + dx;
          const nextY = currentY + dy;
          const nextConnections = connections[mainboard[nextY]?.[nextX]];
          if (!nextConnections?.includes((direction + 2) % 4)) continue;

          connectedNeighbours++;
          if (visited[nextY][nextX]) continue;
          size++;
          visited[nextY][nextX] = 1;
          stack.push([nextX, nextY]);
        }

        if (connectedNeighbours !== 2) isClosed = false;
      }

      // With at most two connections per tile, a component is a loop iff every tile has two.
      if (isClosed) return size;
    }
  }

  return false;
}

function test(mainboard) {
  let currentBoard = fillIt(mainboard);

  let solved = false;
  const addWire = (currentBoard) => {
    if (solved) return;
    out: for (let y = 0; y < mainboard.length; y++) {
      for (let x = 0; x < mainboard[0].length; x++) {
        if (currentBoard[y][x] !== '.') continue;
        let forcedMoves = [];
        if (currentBoard[y-1] && ['|','F','7'].includes(currentBoard[y-1][x])) forcedMoves.push('^');
        if (currentBoard[y+1] && ['|','L','J'].includes(currentBoard[y+1][x])) forcedMoves.push('v');
        if (currentBoard[y][x-1] && ['-','F','L'].includes(currentBoard[y][x-1])) forcedMoves.push('<');
        if (currentBoard[y][x+1] && ['-','7','J'].includes(currentBoard[y][x+1])) forcedMoves.push('>');
        const possibleMoves = [];
        if (forcedMoves.length > 1 || forcedMoves.length === 0) continue;
        if (currentBoard[y-1] && ['.'].includes(currentBoard[y-1][x])) possibleMoves.push('^');
        if (currentBoard[y+1] && ['.'].includes(currentBoard[y+1][x])) possibleMoves.push('v');
        if (currentBoard[y][x-1] && ['.'].includes(currentBoard[y][x-1])) possibleMoves.push('<');
        if (currentBoard[y][x+1] && ['.'].includes(currentBoard[y][x+1])) possibleMoves.push('>');

        const checkWith = (sign) => {
          const filledMainboard = JSON.parse(JSON.stringify(currentBoard));
          filledMainboard[y][x] = sign;
          fillIt(filledMainboard);
          const stats = getCostOfMainboard(filledMainboard);
          const hasLoop = hasClosedLoop(filledMainboard)
          if (!hasLoop && stats.dots > 0) {
            addWire(filledMainboard);
          }
          if (hasLoop && stats.dots === 0 && hasLoop + stats.hashes === filledMainboard.length * filledMainboard[0].length) {
            console.log(stats.totalCost);
            solved = true;
            return;
          }
        }

        if (forcedMoves[0] === '<') {
          if (possibleMoves.includes('>')) checkWith('-')
          if (possibleMoves.includes('v')) checkWith('7')
          if (possibleMoves.includes('^')) checkWith('J')
        } else if (forcedMoves[0] === '>') {
          if (possibleMoves.includes('<')) checkWith('-')
          if (possibleMoves.includes('v')) checkWith('F')
          if (possibleMoves.includes('^')) checkWith('L')
        } else if (forcedMoves[0] === 'v') {
          if (possibleMoves.includes('^')) checkWith('|')
          if (possibleMoves.includes('<')) checkWith('7')
          if (possibleMoves.includes('>')) checkWith('F')
        } else if (forcedMoves[0] === '^') {
          if (possibleMoves.includes('v')) checkWith('|')
          if (possibleMoves.includes('<')) checkWith('J')
          if (possibleMoves.includes('>')) checkWith('L')
        }
        break out;
      }
    }
  }
  addWire(currentBoard);
}

// Day 10
const day10_regions = fs.readFileSync('./2026/day10.txt', 'utf-8').split('\n\n');
const Graph = require('node-dijkstra');

function moveRobots(regions) {
  let result = 1;
  for (const region of regions) {
    const maze = region.split('\n').map(row => row.split(''));
    const route = new Graph();
    const robots = [];
    const shelters = [];
    for (let y = 0; y < maze.length; y++) {
      for (let x = 0; x < maze[0].length; x++) {
        const from = `${y},${x}`;
        if (maze[y][x] === '#') continue;
        if (maze[y][x] === '@') robots.push(from);
        if (maze[y][x] === 'S') shelters.push(from);
        
        const to = new Map();
        if (maze[y-1][x] !== "#") to.set(`${y-1},${x}`, 1);
        if (maze[y+1][x] !== "#") to.set(`${y+1},${x}`, 1);
        if (maze[y][x-1] !== "#") to.set(`${y},${x-1}`, 1);
        if (maze[y][x+1] !== "#") to.set(`${y},${x+1}`, 1);
        
        route.addNode(from, to);
      }
    }
    let sum = 0;
    for (let i = 0; i < robots.length; i++) {
      sum += route.path(robots[i], shelters[i], { cost: true }).cost;
    }
    result *= sum;
  }
  console.log(result);
}

function moveRobotsSimultaneously(regions) {
  let result = 1;
  const region = regions[1];
  // for (const region of regions) {
    console.log('---');
    const maze = region.split('\n').map(row => row.split(''));
    let step = 0;
    const robotPositions = [];
    const shelterPositions = [];
    for (let y = 0; y < maze.length; y++) {
      for (let x = 0; x < 55; x++) {
        if (maze[y][x] === '@') robotPositions.push({ y, x });
        if (maze[y][x] === 'S') shelterPositions.push({ y, x });
      }
    }
    const queue = { 0: [robotPositions], 1: [] };
    let i = 0;
    const moveQueue = () => {
      i++;
      if (!queue[step][i]) {
        delete queue[step];
        i = 0;
        step++;
        console.log(step, queue[step].length);
        queue[step+1] = [];
      }
    }
    
    const memo = {};
    while (true) {
      const currentPositions = queue[step][i];

      if (currentPositions.every(position => shelterPositions.some(target => target.x === position.x && target.y === position.y))) break;

      const key = currentPositions.map(pos => pos.x + ',' + pos.y).join(';');
      if (memo[key]) {
        moveQueue();
        continue;
      }
      memo[key] = true;
      const upPositions = currentPositions.map(pos => ({ x: pos.x, y: pos.y }));
      for (const pos of upPositions) {
        if (maze[pos.y-1][pos.x] !== '#') pos.y--;
      }
      if (!memo[upPositions.map(pos => pos.x + ',' + pos.y).join(';')]) 
        queue[step+1].push(upPositions);
      const downPositions = currentPositions.map(pos => ({ x: pos.x, y: pos.y }));
      for (const pos of downPositions) {
        if (maze[pos.y+1][pos.x] !== '#') pos.y++;
      }
      if (!memo[downPositions.map(pos => pos.x + ',' + pos.y).join(';')]) 
        queue[step+1].push(downPositions);
      const rightPositions = currentPositions.map(pos => ({ x: pos.x, y: pos.y }));
      for (const pos of rightPositions) {
        if (maze[pos.y][pos.x+1] !== '#') pos.x++;
      }
      if (!memo[rightPositions.map(pos => pos.x + ',' + pos.y).join(';')]) 
        queue[step+1].push(rightPositions);
      const leftPositions = currentPositions.map(pos => ({ x: pos.x, y: pos.y }));
      for (const pos of leftPositions) {
        if (maze[pos.y][pos.x-1] !== '#') pos.x--;
      }
      if (!memo[leftPositions.map(pos => pos.x + ',' + pos.y).join(';')]) 
        queue[step+1].push(leftPositions);
      moveQueue();
    }
    console.log('found after', step, 'steps');
    result *= step;
  // }

  console.log(result * 26768880);
}

// Day 11
const day11_commands = fs.readFileSync('./2026/day11.txt', 'utf-8').split('\n');

function findPi(commands) {
  let acc = 2026;
  for (const command of commands) {
    const [expression, condition] = command.split(' if ');
    if (condition) {
      const valueConditioned = Number(condition.match(NUMBER_REGEX)[0]);
      if (condition.includes('<')) {
        if (acc >= valueConditioned) continue;
      } else {
        if (acc <= valueConditioned) continue;
      }
    }
    const value = Number(expression.match(NUMBER_REGEX)[0]);
    if (expression.includes('acc + ')) {
      acc += value
    } else {
      acc = value - acc;
    }
  }
  console.log(acc);
}

function mergeRanges(ranges) {
  if (ranges.length === 0) return [];
  ranges.sort((a, b) => a[0] - b[0]);

  const merged = [[ranges[0][0], ranges[0][1]]];
  for (let i = 1; i < ranges.length; i++) {
    const [low, high] = ranges[i];
    const last = merged[merged.length - 1];
    if (low <= last[1] + 1) {
      if (high > last[1]) last[1] = high;
    } else {
      merged.push([low, high]);
    }
  }
  return merged;
}

function findAllMatching2026(commands) {
  let solutions = [[2026, 2026]];

  for (let step = commands.length - 1; step >= 0; step--) {
    const updatedSolutions = [];
    const thisCommand = commands[step];
    const [expression, condition] = thisCommand.split(' if ');
    const value = Number(expression.match(NUMBER_REGEX)[0]);
    for (let i = 0; i < solutions.length; i++) {
      const thisRange = solutions[i];

      if (condition) {
        const valueConditioned = Number(condition.match(NUMBER_REGEX)[0]);
        const newRange = [];
        if (expression.includes('acc + ')) {
          newRange[0] = thisRange[0] - value;
          newRange[1] = thisRange[1] - value;
        } else {
          newRange[0] = value - thisRange[0];
          newRange[1] = value - thisRange[1];
        }
        if (newRange[1] < newRange[0]) newRange.reverse();

        if (condition.includes('<')) {
          if (thisRange[0] >= valueConditioned) {
            updatedSolutions.push(thisRange);
          } else if (thisRange[1] >= valueConditioned) {
            updatedSolutions.push([valueConditioned, thisRange[1]]);
          }

          if (newRange[1] < valueConditioned) {
            updatedSolutions.push(newRange);
          } else if (newRange[0] < valueConditioned) {
            updatedSolutions.push([newRange[0], valueConditioned - 1]);
          }
        } else {
          if (thisRange[1] <= valueConditioned) {
            updatedSolutions.push(thisRange);
          } else if (thisRange[0] <= valueConditioned) {
            updatedSolutions.push([thisRange[0], valueConditioned]);
          }

          if (newRange[0] > valueConditioned) {
            updatedSolutions.push(newRange);
          } else if (newRange[1] > valueConditioned) {
            updatedSolutions.push([valueConditioned + 1, newRange[1]]);
          }
        }
      } else {
        if (expression.includes('acc + ')) {
          thisRange[0] = thisRange[0] - value;
          thisRange[1] = thisRange[1] - value;
        } else {
          thisRange[0] = value - thisRange[0];
          thisRange[1] = value - thisRange[1];
        }
        if (thisRange[1] < thisRange[0]) thisRange.reverse();
        updatedSolutions.push(thisRange);
      }
    }
    solutions = mergeRanges(updatedSolutions)
  }

  console.log(solutions.reduce((a, b) => a + b[1] - b[0] + 1, 0));
}

// Day 12
const day12_rooms = fs.readFileSync('./2026/day12.txt', 'utf-8').split('\n\n\n');

// Last days always seems to have intimidating tasks but with easy inputs and I asumed this year was the same.
// The task was still quite hard, but the input made it much easier thanks to the fact that we could always use entrances and exits from exactly the middle of the map.
// Had to take this risk, didn't have any idea for fast and smart solution for a general case xD
function findShortestRecursivePath(roomsData) {
  const rooms = {};
  roomsData.forEach(rd => {
    const [roomId, recursion, mundane] = rd.split("\n\n");
    rooms[roomId[roomId.length-3]] = { recursion: recursion.split('\n').map(row => row.split('')), mundane: mundane.split('\n').map(row => row.split('')) };
  });
  const middle = Math.floor(rooms.T.recursion[0].length / 2);
  const last = rooms.T.recursion[0].length - 1;
  const locationsPositions = { top: `${middle}x0`, right: `${last}x${middle}`, bottom: `${middle}x${last}`, left: `0x${middle}` };
  
  const knownPaths = {};
  const findPath = (currentLetter, depth, from, to) => {
    if (!knownPaths[depth]) knownPaths[depth] = {};
    const key = [currentLetter, from, to].join('-');
    if (knownPaths[depth][key] !== undefined) return knownPaths[depth][key];

    if (depth === 10) {
      const map = rooms[currentLetter].mundane;
      const route = new Graph();
      for (let y = 0; y < map.length; y++) {
        for (let x = 0; x < map[0].length; x++) {
          const from = `${x}x${y}`;
          if (map[y][x] === '#') continue;
          
          const to = new Map();
          if (map[y-1]?.[x] === ".") to.set(`${x}x${y-1}`, 1);
          if (map[y+1]?.[x] === ".") to.set(`${x}x${y+1}`, 1);
          if (map[y][x-1] === ".") to.set(`${x-1}x${y}`, 1);
          if (map[y][x+1] === ".") to.set(`${x+1}x${y}`, 1);
          
          route.addNode(from, to);
        }
      }
      const path = route.path(locationsPositions[from], locationsPositions[to], { cost: true });
      if (path.cost) return knownPaths[depth][key] = path.cost;
      return knownPaths[depth][key] = null;
    } else {
      const map = rooms[currentLetter].recursion;
      const route = new Graph();
      for (let y = 0; y < map.length; y++) {
        for (let x = 0; x < map[0].length; x++) {
          const fromT = `${x}x${y}xT`;
          const fromR = `${x}x${y}xR`;
          const fromB = `${x}x${y}xB`;
          const fromL = `${x}x${y}xL`;
          
          const toT = new Map();
          const toR = new Map();
          const toB = new Map();
          const toL = new Map();

          if (true) { // I had some conditions here but then a lot of the code changed and they're no longer needed. But I have repeated variable names inside those blocks, so I'm gonna keep it xD
            const costR = findPath(map[y][x], depth + 1, 'right', 'top');
            if (costR) {
              toR.set(`${x}x${y}xT`, costR); // we're staying in the same square (useful only on edges)
              if (map[y-1]?.[x]) toR.set(`${x}x${y-1}xB`, costR + 1); // +1 cause we're moving from the edge of one room to another
            }
            const costB = findPath(map[y][x], depth + 1, 'bottom', 'top');
            if (costB) {
              toB.set(`${x}x${y}xT`, costB);
              if (map[y-1]?.[x]) toB.set(`${x}x${y-1}xB`, costB + 1);
            }
            const costL = findPath(map[y][x], depth + 1, 'left', 'top');
            if (costL) {
              toL.set(`${x}x${y}xT`, costL);
              if (map[y-1]?.[x]) toL.set(`${x}x${y-1}xB`, costL + 1);
            }
          }
          if (true) {
            const costT = findPath(map[y][x], depth + 1, 'top', 'bottom');
            if (costT) {
              toT.set(`${x}x${y}xB`, costT);
              if (map[y+1]?.[x]) toT.set(`${x}x${y+1}xT`, costT + 1);
            }
            const costR = findPath(map[y][x], depth + 1, 'right', 'bottom');
            if (costR) {
              toR.set(`${x}x${y}xB`, costR);
              if (map[y+1]?.[x]) toR.set(`${x}x${y+1}xT`, costR + 1);
            }
            const costL = findPath(map[y][x], depth + 1, 'left', 'bottom');
            if (costL) {
              toL.set(`${x}x${y}xB`, costL);
              if (map[y+1]?.[x]) toL.set(`${x}x${y+1}xT`, costL + 1);
            }
          }
          if (true) {
            const costT = findPath(map[y][x], depth + 1, 'top', 'left');
            if (costT) {
              toT.set(`${x}x${y}xL`, costT);
              if (map[y][x-1]) toT.set(`${x-1}x${y}xR`, costT + 1);
            }
            const costR = findPath(map[y][x], depth + 1, 'right', 'left');
            if (costR) {
              toR.set(`${x}x${y}xL`, costR);
              if (map[y][x-1]) toR.set(`${x-1}x${y}xR`, costR + 1);
            }
            const costB = findPath(map[y][x], depth + 1, 'bottom', 'left');
            if (costB) {
              toB.set(`${x}x${y}xL`, costB);
              if (map[y][x-1]) toB.set(`${x-1}x${y}xR`, costB + 1);
            }
          }
          if (true) {
            const costT = findPath(map[y][x], depth + 1, 'top', 'right');
            if (costT) {
              toT.set(`${x}x${y}xR`, costT);
              if (map[y][x+1]) toT.set(`${x+1}x${y}xL`, costT + 1);
            }
            const costB = findPath(map[y][x], depth + 1, 'bottom', 'right');
            if (costB) {
              toB.set(`${x}x${y}xR`, costB);
              if (map[y][x+1]) toB.set(`${x+1}x${y}xL`, costB + 1);
            }
            const costL = findPath(map[y][x], depth + 1, 'left', 'right');
            if (costL) {
              toL.set(`${x}x${y}xR`, costL);
              if (map[y][x+1]) toL.set(`${x+1}x${y}xL`, costL + 1);
            }
          }
          
          route.addNode(fromT, toT).addNode(fromR, toR).addNode(fromB, toB).addNode(fromL, toL);
        }
      }
      const fromLetter = from[0].toUpperCase();
      const toLetter = to[0].toUpperCase();
      const path = route.path(locationsPositions[from] + `x${fromLetter}`, locationsPositions[to] + `x${toLetter}`, { cost: true });
      if (path.cost) return knownPaths[depth][key] = path.cost;
      return knownPaths[depth][key] = null;
    }
  }

  const path = findPath("T", 1, "left", "right");
  console.log(path);
}


// -----Answers for solved days-----
// Uncomment proper lines to get them
// Total runtime: 0.884 sec
const start = Date.now();

// console.log('Day 1, part 1 & 2:');
// findMostCommonIds(day1_ids);

// console.log('Day 2, part 1:');
// travelWithRobot(day2_waypoints);
// console.log('Day 2, part 2:');
// travelFarWithRobot(day2_waypoints);

// console.log('Day 3, part 1 & 2:');
// findSquares(day3_trees);

// console.log('Day 4, part 1:');
// countBarcodesCost(day4_barcodes);
// console.log('Day 4, part 2:');
// countLongBarcodeCost(day4_barcodesTogether);

// console.log('Day 5, part 1:');
// findReachableNums(day5_buttons);
// console.log('Day 5, part 2:');
// findAllReachableNums(day5_buttons);

// console.log('Day 6, part 1:');
// findMiddleId(day6_wires);
// console.log('Day 6, part 2:');
// find2026Coord(day6_wires);

// console.log('Day 7, part 1:');
// findShovel(day7_instructions);
// console.log('Day 7, part 2:');
// findX(day7_instructions).then(() => {

// console.log('Day 8, part 1:');
// generatePassword(day8_passData);
// console.log('Day 8, part 2:');
// generateLongPassword(day8_passData);

// console.log('Day 9, part 1:');
// fillMainboard(day9_mainboard);
// console.log('Day 9, part 2:');
// test(day9_mainboard);

// console.log('Day 10, part 1:');
// moveRobots(day10_regions);
// console.log('Day 10, part 2:');
// moveRobotsSimultaneously(day10_regions);

// console.log('Day 11, part 1:');
// findPi(day11_commands);
// console.log('Day 11, part 2:');
// findAllMatching2026(day11_commands);

// console.log('Day 12:');
// findShortestRecursivePath(day12_rooms);
  
const end = Date.now();
console.log('Compile time: ', (end - start) / 1000, 'sek');
// });
