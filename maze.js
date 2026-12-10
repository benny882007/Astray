(function (root) {
    "use strict";

    function generateSquareMaze(dimension, random) {
        if (!Number.isInteger(dimension) || dimension < 5 || dimension % 2 === 0) {
            throw new RangeError("Maze dimension must be an odd integer of at least 5.");
        }
        random = random || Math.random;
        if (typeof random !== "function") {
            throw new TypeError("Random source must be a function.");
        }

        var field = new Array(dimension);
        field.dimension = dimension;
        for (var x = 0; x < dimension; x += 1) {
            field[x] = new Array(dimension);
            for (var y = 0; y < dimension; y += 1) field[x][y] = true;
        }

        // Iterative depth-first carving avoids recursion limits on larger levels.
        var stack = [[1, 1]];
        field[1][1] = false;
        while (stack.length > 0) {
            var current = stack[stack.length - 1];
            var cx = current[0];
            var cy = current[1];
            var candidates = [];
            if (cx > 1 && field[cx - 2][cy]) candidates.push([-1, 0]);
            if (cx < dimension - 2 && field[cx + 2][cy]) candidates.push([1, 0]);
            if (cy > 1 && field[cx][cy - 2]) candidates.push([0, -1]);
            if (cy < dimension - 2 && field[cx][cy + 2]) candidates.push([0, 1]);

            if (candidates.length === 0) {
                stack.pop();
                continue;
            }

            var value = random();
            if (typeof value !== "number" || !isFinite(value) || value < 0 || value >= 1) {
                throw new RangeError("Random source must return a finite number in [0, 1).");
            }
            var direction = candidates[Math.floor(value * candidates.length)];
            var nx = cx + direction[0] * 2;
            var ny = cy + direction[1] * 2;
            field[cx + direction[0]][cy + direction[1]] = false;
            field[nx][ny] = false;
            stack.push([nx, ny]);
        }
        return field;
    }

    root.generateSquareMaze = generateSquareMaze;
    if (typeof module !== "undefined" && module.exports) {
        module.exports = { generateSquareMaze: generateSquareMaze };
    }
}(typeof globalThis !== "undefined" ? globalThis : this));
