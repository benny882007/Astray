"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const { generateSquareMaze } = require("../maze.js");

function seededRandom(seed) {
    let state = seed >>> 0;
    return function () {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 0x100000000;
    };
}

function passageCount(field) {
    return field.reduce((total, column) =>
        total + column.filter(cell => cell === false).length, 0);
}

function reachablePassages(field) {
    const queue = [[1, 1]];
    const visited = new Set(["1,1"]);
    for (let cursor = 0; cursor < queue.length; cursor += 1) {
        const [x, y] = queue[cursor];
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx;
            const ny = y + dy;
            const key = nx + "," + ny;
            if (nx >= 0 && ny >= 0 && nx < field.dimension && ny < field.dimension &&
                field[nx][ny] === false && !visited.has(key)) {
                visited.add(key);
                queue.push([nx, ny]);
            }
        }
    }
    return visited.size;
}

test("creates a square maze with the requested dimension", () => {
    const maze = generateSquareMaze(11, seededRandom(42));
    assert.equal(maze.length, 11);
    assert.equal(maze.dimension, 11);
    assert.ok(maze.every(column => column.length === 11));
});

test("keeps the outer boundary closed", () => {
    const maze = generateSquareMaze(15, seededRandom(7));
    for (let i = 0; i < maze.dimension; i += 1) {
        assert.equal(maze[0][i], true);
        assert.equal(maze[maze.dimension - 1][i], true);
        assert.equal(maze[i][0], true);
        assert.equal(maze[i][maze.dimension - 1], true);
    }
});

test("all carved passages are connected", () => {
    const maze = generateSquareMaze(21, seededRandom(123));
    assert.equal(reachablePassages(maze), passageCount(maze));
});

test("same random seed produces the same maze", () => {
    assert.deepEqual(generateSquareMaze(17, seededRandom(99)),
        generateSquareMaze(17, seededRandom(99)));
});

test("rejects invalid maze dimensions", () => {
    for (const dimension of [0, 4, 6, 10, 3.5, "11", NaN]) {
        assert.throws(() => generateSquareMaze(dimension), RangeError);
    }
});

test("rejects invalid random source values", () => {
    for (const value of [1, -0.1, NaN, Infinity]) {
        assert.throws(() => generateSquareMaze(11, () => value), RangeError);
    }
    assert.throws(() => generateSquareMaze(11, {}), /Random source/);
});

test("HTML loads local dependencies before the extracted game modules", () => {
    const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
    const scripts = ["Box2dWeb.min.js", "Three.js", "keyboard.js", "jquery.js",
        "maze.js", "library-shelves.js", "game.js"];
    let previous = -1;
    for (const script of scripts) {
        const position = html.indexOf('src="' + script + '"') >= 0
            ? html.indexOf('src="' + script + '"')
            : html.indexOf("src='" + script + "'");
        assert.ok(position > previous, script + " must load in dependency order");
        previous = position;
    }
    assert.ok(!/<script>/.test(html), "game code must stay outside the HTML document");
    assert.match(html, /class="site-header"/);
    assert.match(html, /class="site-footer"/);
    assert.match(html, /--paper:\s*#e9e7dc/);
    assert.match(html, /@media\s*\(max-width:\s*600px\)/);
    assert.match(html, /role="dialog"/);
    assert.match(html, /id="level"/);
    assert.doesNotMatch(html, /#level::before/);
    assert.match(html, /<html lang="ru">/);
    assert.match(html, /Странствіе межъ книжныхъ стеллажей/);
    assert.match(html, /обрѣтите выходъ/);
    assert.match(html, /Удерживайте, дабы узрѣть правила/);
    assert.doesNotMatch(html, /Level/);
    const game = fs.readFileSync(path.join(root, "game.js"), "utf8");
    assert.match(game, /Ступень /);
    assert.match(game, /new THREE\.AmbientLight\(0x66594b\)/);
    assert.match(game, /new THREE\.PointLight\(0xffd0a0, 0\.72\)/);
    assert.match(game, /camera\.position\.set\(-0\.8, -1\.4, 10\.5\)/);
    assert.match(game, /camera\.position\.x \+= \(ballMesh\.position\.x - 1\.8 - camera\.position\.x\) \* 0\.1/);
    assert.match(game, /camera\.position\.y \+= \(ballMesh\.position\.y - 2\.4 - camera\.position\.y\) \* 0\.1/);
    assert.match(game, /camera\.position\.z \+= \(10\.5 - camera\.position\.z\) \* 0\.1/);
    assert.match(game, /camera\.lookAt\(ballMesh\.position\)/);
    assert.match(game, /new THREE\.PerspectiveCamera\(60, aspect, 0\.1, 1000\)/);
    assert.match(game, /camera\.up\.set\(0, 0, 1\)/);
    assert.doesNotMatch(game, /cameraDirection[XY]/);
    assert.match(game, /0\.72 - light\.intensity/);
    assert.doesNotMatch(game, /light\.intensity \+= 0\.1 \* \(1\.0 - light\.intensity\)/);
    assert.doesNotMatch(game, /Level /);
    const shelves = fs.readFileSync(path.join(root, "library-shelves.js"), "utf8");
    assert.match(shelves, /CylinderGeometry/);
    assert.match(shelves, /brassMaterial/);
    assert.match(shelves, /Leather-bound books/);
    assert.match(shelves, /Reserve turned columns/);
    assert.match(shelves, /xOpens && yOpens/);
    assert.match(shelves, /genuine exposed wall corners/);
    assert.match(shelves, /Cornice and plinth follow exposed corridor-facing sides/);
    assert.match(shelves, /Full-length rails meet across straight wall runs/);
    assert.doesNotMatch(shelves, /addBox\(woodGeometry, i, j, 1\.27, 0\.88, 0\.88/);
    assert.match(shelves, /primitiveGeometryCache/);
    assert.match(shelves, /function cachedGeometry/);
    assert.match(shelves, /mergeHelper\.geometry = geometry/);
    assert.match(shelves, /function addCylinder/);
    assert.match(shelves, /function addArch/);
    assert.match(shelves, /neighborX = horizontal \? i : i \+ sign/);
    assert.match(shelves, /field\[neighborX\]\[neighborY\] !== false/);
    assert.match(shelves, /facing a real corridor/);
    assert.match(shelves, /TorusGeometry/);
    assert.match(shelves, /1\.315, !horizontal, 0\.295, 0\.026/);
    assert.match(shelves, /1\.315, !horizontal, 0\.265, 0\.007/);
    assert.match(shelves, /panelGeometry/);
    assert.match(shelves, /panelMaterial/);
    assert.match(shelves, /Deep green inset panels/);
    assert.match(shelves, /horizontal \? faceY \+ sign \* 0\.055 : faceY/);
    assert.match(shelves, /horizontal \? faceX : faceX \+ sign \* 0\.055/);
    assert.match(shelves, /faceY \+ sign \* 0\.065/);
    assert.match(shelves, /faceX \+ sign \* 0\.065/);



});

test("all referenced local runtime assets exist", () => {
    for (const asset of ["Box2dWeb.min.js", "Three.js", "keyboard.js", "jquery.js",
        "maze.js", "library-shelves.js", "game.js", "ball.png", "concrete.png"]) {
        assert.ok(fs.existsSync(path.join(root, asset)), asset + " must exist");
    }
});
