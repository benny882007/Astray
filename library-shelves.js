function generate_maze_mesh(field) {
    // Build low, walkable bookcases instead of solid brick blocks.
    // The four-sided shelves keep the maze readable from every corridor.
    var woodGeometry = new THREE.Geometry();
    var shelfGeometry = new THREE.Geometry();
    var bookGeometries = [];
    var woodMaterial = new THREE.MeshPhongMaterial({color: 0x68452d, shininess: 18});
    var shelfMaterial = new THREE.MeshPhongMaterial({color: 0x98683f, shininess: 22});
    var bookMaterials = [
        new THREE.MeshPhongMaterial({color: 0x7d2630}),
        new THREE.MeshPhongMaterial({color: 0x244b45}),
        new THREE.MeshPhongMaterial({color: 0x263c63}),
        new THREE.MeshPhongMaterial({color: 0xb18a43}),
        new THREE.MeshPhongMaterial({color: 0x563d65}),
        new THREE.MeshPhongMaterial({color: 0x9b5735})
    ];
    for (var b = 0; b < bookMaterials.length; b++) {
        bookGeometries[b] = new THREE.Geometry();
    }

    function addBox(target, x, y, z, width, depth, height) {
        var geometry = new THREE.CubeGeometry(width, depth, height);
        var box = new THREE.Mesh(geometry);
        box.position.set(x, y, z);
        THREE.GeometryUtils.merge(target, box);
    }

    for (var i = 0; i < field.dimension; i++) {
        for (var j = 0; j < field.dimension; j++) {
            if (!field[i][j]) continue;

            // Corner uprights and four rows of shelving.
            addBox(woodGeometry, i - 0.43, j - 0.43, 0.62, 0.08, 0.08, 1.24);
            addBox(woodGeometry, i + 0.43, j - 0.43, 0.62, 0.08, 0.08, 1.24);
            addBox(woodGeometry, i - 0.43, j + 0.43, 0.62, 0.08, 0.08, 1.24);
            addBox(woodGeometry, i + 0.43, j + 0.43, 0.62, 0.08, 0.08, 1.24);

            for (var side = 0; side < 4; side++) {
                var horizontal = side < 2;
                var sign = side % 2 === 0 ? -1 : 1;
                var faceX = horizontal ? i : i + sign * 0.47;
                var faceY = horizontal ? j + sign * 0.47 : j;
                var shelfWidth = 0.82;
                var shelfDepth = 0.16;

                // Back panel and shelf boards.
                if (horizontal) {
                    addBox(woodGeometry, i, j + sign * 0.35, 0.68, 0.82, 0.035, 0.82);
                } else {
                    addBox(woodGeometry, i + sign * 0.35, j, 0.68, 0.035, 0.82, 0.82);
                }
                for (var level = 0; level < 3; level++) {
                    var shelfZ = 0.24 + level * 0.43;
                    if (horizontal) {
                        addBox(shelfGeometry, faceX, faceY, shelfZ, shelfWidth, shelfDepth, 0.055);
                    } else {
                        addBox(shelfGeometry, faceX, faceY, shelfZ, shelfDepth, shelfWidth, 0.055);
                    }
                }

                // Short book spines, with varied heights and muted library colors.
                for (var book = 0; book < 6; book++) {
                    var colorIndex = (i * 7 + j * 11 + side * 3 + book) % bookMaterials.length;
                    var bookHeight = 0.25 + ((i + j + book) % 3) * 0.045;
                    var offset = -0.32 + book * 0.13;
                    var bx = horizontal ? i + offset : faceX;
                    var by = horizontal ? faceY : j + offset;
                    var bw = horizontal ? 0.095 : 0.13;
                    var bd = horizontal ? 0.13 : 0.095;
                    for (var row = 0; row < 2; row++) {
                        addBox(bookGeometries[colorIndex], bx, by,
                            0.39 + row * 0.43 + bookHeight / 2,
                            bw, bd, bookHeight);
                    }
                }
            }
        }
    }

    var mesh = new THREE.Object3D();
    mesh.add(new THREE.Mesh(woodGeometry, woodMaterial));
    mesh.add(new THREE.Mesh(shelfGeometry, shelfMaterial));
    for (var c = 0; c < bookGeometries.length; c++) {
        mesh.add(new THREE.Mesh(bookGeometries[c], bookMaterials[c]));
    }
    return mesh;
}
