function generate_maze_mesh(field) {
    // Traditional library fittings: walnut frames, shaped rails and leather-bound volumes.
    // Geometry is merged by material to remain compatible with the bundled Three.js r49.
    var woodGeometry = new THREE.Geometry();
    var shelfGeometry = new THREE.Geometry();
    var brassGeometry = new THREE.Geometry();
    var panelGeometry = new THREE.Geometry();
    var bookGeometries = [];
    var primitiveGeometryCache = {};
    var mergeHelper = new THREE.Mesh(new THREE.Geometry());
    var woodMaterial = new THREE.MeshPhongMaterial({color: 0x3b1f19, specular: 0x21130f, shininess: 12});
    var shelfMaterial = new THREE.MeshPhongMaterial({color: 0x583322, specular: 0x2a1b13, shininess: 14});
    var brassMaterial = new THREE.MeshPhongMaterial({color: 0x98713a, specular: 0x4b351b, shininess: 28});
    var panelMaterial = new THREE.MeshPhongMaterial({color: 0x1d3028, shininess: 18});
    var bookMaterials = [
        new THREE.MeshPhongMaterial({color: 0x672b32, shininess: 24}),
        new THREE.MeshPhongMaterial({color: 0x25463d, shininess: 22}),
        new THREE.MeshPhongMaterial({color: 0x293b55, shininess: 25}),
        new THREE.MeshPhongMaterial({color: 0x92703b, shininess: 26}),
        new THREE.MeshPhongMaterial({color: 0x51405a, shininess: 24}),
        new THREE.MeshPhongMaterial({color: 0x824b32, shininess: 24})
    ];
    for (var b = 0; b < bookMaterials.length; b++) {
        bookGeometries[b] = new THREE.Geometry();
    }

    function cachedGeometry(key, create) {
        if (!primitiveGeometryCache[key]) {
            primitiveGeometryCache[key] = create();
        }
        return primitiveGeometryCache[key];
    }

    function mergeMesh(target, geometry, x, y, z, rx, ry, rz) {
        mergeHelper.geometry = geometry;
        mergeHelper.position.set(x, y, z);
        mergeHelper.rotation.set(rx || 0, ry || 0, rz || 0);
        mergeHelper.updateMatrix();
        THREE.GeometryUtils.merge(target, mergeHelper);
    }

    function addBox(target, x, y, z, width, depth, height, rotation) {
        var key = "box:" + width + ":" + depth + ":" + height;
        var geometry = cachedGeometry(key, function () {
            return new THREE.CubeGeometry(width, depth, height);
        });
        mergeMesh(target, geometry, x, y, z, 0, 0, rotation || 0);
    }

    function addCylinder(radius, length, segments) {
        var key = "cylinder:" + radius + ":" + length + ":" + segments;
        return cachedGeometry(key, function () {
            return new THREE.CylinderGeometry(radius, radius, length, segments, 1);
        });
    }

    function addArch(target, x, y, z, verticalFace, radius, tube) {
        var key = "arch:" + radius + ":" + tube;
        var geometry = cachedGeometry(key, function () {
            return new THREE.TorusGeometry(radius, tube, 6, 16, Math.PI);
        });
        mergeMesh(target, geometry, x, y, z, Math.PI / 2,
            0, verticalFace ? Math.PI / 2 : 0);
    }

    function addRoundRail(target, x, y, z, length, radius, alongX) {
        mergeMesh(target, addCylinder(radius, length, 8), x, y, z, 0, 0,
            alongX ? Math.PI / 2 : 0);
    }

    function addPost(x, y) {
        var post = cachedGeometry("post:0.052:0.065:1.28:10", function () {
            return new THREE.CylinderGeometry(0.052, 0.065, 1.28, 10, 1);
        });
        mergeMesh(woodGeometry, post, x, y, 0.64, Math.PI / 2, 0, 0);
        // Brass collars break up the tall, plain vertical silhouette.
        for (var band = 0; band < 3; band++) {
            var collar = cachedGeometry("collar:0.069:0.025:10", function () {
                return new THREE.CylinderGeometry(0.069, 0.069, 0.025, 10, 1);
            });
            mergeMesh(brassGeometry, collar, x, y, 0.22 + band * 0.43,
                Math.PI / 2, 0, 0);
        }
    }

    for (var i = 0; i < field.dimension; i++) {
        for (var j = 0; j < field.dimension; j++) {
            if (!field[i][j]) continue;

            // Reserve turned columns for genuine exposed wall corners.
            // Repeating four posts in every grid cell creates a picket/voxel
            // silhouette along otherwise continuous library walls.
            for (var cornerX = -1; cornerX <= 1; cornerX += 2) {
                for (var cornerY = -1; cornerY <= 1; cornerY += 2) {
                    var alongX = i + cornerX;
                    var alongY = j + cornerY;
                    var xOpens = alongX >= 0 && alongX < field.dimension &&
                        field[alongX][j] === false;
                    var yOpens = alongY >= 0 && alongY < field.dimension &&
                        field[i][alongY] === false;
                    if (xOpens && yOpens) {
                        addPost(i + cornerX * 0.43, j + cornerY * 0.43);
                    }
                }
            }

            // Cornice and plinth follow exposed corridor-facing sides.
            // Full cell-sized caps made the wall tops read as stacked voxels;
            // these joined rails preserve the architectural outline instead.

            for (var side = 0; side < 4; side++) {
                var horizontal = side < 2;
                var sign = side % 2 === 0 ? -1 : 1;
                var faceX = horizontal ? i : i + sign * 0.47;
                var faceY = horizontal ? j + sign * 0.47 : j;
                var backX = horizontal ? i : i + sign * 0.35;
                var backY = horizontal ? j + sign * 0.35 : j;
                var neighborX = horizontal ? i : i + sign;
                var neighborY = horizontal ? j + sign : j;

                // Build a decorated bay only on the side facing a real corridor.
                // Hidden faces between adjacent wall cells remain plain, avoiding
                // overlapping shelves and the repeated ring-like arch pattern.
                if (neighborX < 0 || neighborY < 0 ||
                    neighborX >= field.dimension || neighborY >= field.dimension ||
                    field[neighborX][neighborY] !== false) {
                    continue;
                }

                // Full-length rails meet across straight wall runs, forming
                // continuous cornice and plinth lines after material merging.
                if (horizontal) {
                    addBox(woodGeometry, i, faceY, 1.27, 1.0, 0.12, 0.075);
                    addBox(woodGeometry, i, faceY, 0.055, 1.0, 0.12, 0.07);
                    addBox(brassGeometry, i, faceY + sign * 0.055,
                        1.315, 0.9, 0.018, 0.012);
                } else {
                    addBox(woodGeometry, faceX, j, 1.27, 0.12, 1.0, 0.075);
                    addBox(woodGeometry, faceX, j, 0.055, 0.12, 1.0, 0.07);
                    addBox(brassGeometry, faceX + sign * 0.055, j,
                        1.315, 0.018, 0.9, 0.012);
                }

                // Deep green inset panels echo the library's upholstered wall bays.
                if (horizontal) {
                    addBox(panelGeometry, backX, backY, 0.69, 0.76, 0.025, 0.78);
                } else {
                    addBox(panelGeometry, backX, backY, 0.69, 0.025, 0.76, 0.78);
                }

                // A raised mahogany arch and fine gilt inner bead crown each bay.
                // Keep the arch inside the shelf bay: oversized torus trim
                // protrudes beyond the wall and reads as repeated loose rings.
                addArch(woodGeometry, horizontal ? i : faceX,
                    horizontal ? faceY : j, 1.315, !horizontal, 0.295, 0.026);
                addArch(brassGeometry, horizontal ? i : faceX,
                    horizontal ? faceY : j, 1.315, !horizontal, 0.265, 0.007);

                for (var level = 0; level < 3; level++) {
                    var shelfZ = 0.24 + level * 0.43;
                    if (horizontal) {
                        addBox(shelfGeometry, faceX, faceY, shelfZ, 0.82, 0.15, 0.055);
                    } else {
                        addBox(shelfGeometry, faceX, faceY, shelfZ, 0.15, 0.82, 0.055);
                    }
                    // Rounded front edge catches the light like polished wood.
                    addRoundRail(shelfGeometry,
                        horizontal ? faceX : faceX + sign * 0.055,
                        horizontal ? faceY + sign * 0.055 : faceY,
                        shelfZ + 0.012, 0.82, 0.035, horizontal);
                    // Fine brass line beneath each shelf.
                    if (horizontal) {
                        addBox(brassGeometry, faceX, faceY + sign * 0.065,
                            shelfZ - 0.035, 0.72, 0.009, 0.012);
                    } else {
                        addBox(brassGeometry, faceX + sign * 0.065, faceY,
                            shelfZ - 0.035, 0.009, 0.72, 0.012);
                    }
                }

                // Leather-bound books: varied heights, slight lean and gilt bands.
                for (var book = 0; book < 6; book++) {
                    var colorIndex = (i * 7 + j * 11 + side * 3 + book) % bookMaterials.length;
                    var bookHeight = 0.25 + ((i + j * 2 + book) % 4) * 0.035;
                    var offset = -0.31 + book * 0.125;
                    var lean = ((book % 3) - 1) * 0.035;
                    var bx = horizontal ? i + offset : faceX;
                    var by = horizontal ? faceY : j + offset;
                    var bw = horizontal ? 0.088 : 0.12;
                    var bd = horizontal ? 0.12 : 0.088;

                    for (var row = 0; row < 2; row++) {
                        var baseZ = 0.27 + row * 0.43;
                        var centerZ = baseZ + bookHeight / 2;
                        addBox(bookGeometries[colorIndex], bx, by,
                            centerZ, bw, bd, bookHeight, lean);

                        // Two narrow gilt rules on each visible spine.
                        var bandX = bx + (horizontal ? 0 : (sign * 0.052));
                        var bandY = by + (horizontal ? (sign * 0.052) : 0);
                        var bandWidth = horizontal ? 0.012 : 0.006;
                        var bandDepth = horizontal ? 0.006 : 0.012;
                        for (var gilt = 0; gilt < 2; gilt++) {
                            addBox(brassGeometry, bandX, bandY,
                                baseZ + 0.045 + gilt * 0.035,
                                bandWidth, bandDepth, 0.009, lean);
                        }
                    }
                }
            }
        }
    }

    var mesh = new THREE.Object3D();
    mesh.add(new THREE.Mesh(woodGeometry, woodMaterial));
    mesh.add(new THREE.Mesh(shelfGeometry, shelfMaterial));
    mesh.add(new THREE.Mesh(brassGeometry, brassMaterial));
    mesh.add(new THREE.Mesh(panelGeometry, panelMaterial));
    for (var c = 0; c < bookGeometries.length; c++) {
        mesh.add(new THREE.Mesh(bookGeometries[c], bookMaterials[c]));
    }
    return mesh;
}
