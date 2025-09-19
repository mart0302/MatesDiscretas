// Elementos del DOM
// Selecciona todos los elementos de la interfaz que necesitamos manipular
const conjuntoInput = document.getElementById('conjunto'); // Input para el conjunto
const relacionesInput = document.getElementById('relaciones'); // Input para las relaciones
const analizarBtn = document.getElementById('analizar-btn'); // Botón de analizar
const spinner = document.getElementById('spinner'); // Spinner de carga
const propiedadesList = document.getElementById('propiedades-list'); // Lista de propiedades
const matrizContainer = document.getElementById('matriz-container'); // Contenedor de matriz
const grafoContainer = document.getElementById('grafo-container'); // Contenedor de grafo
const hasseContainer = document.getElementById('hasse-container'); // Contenedor de diagrama Hasse
const clasesContainer = document.getElementById('clases-container'); // Contenedor de clases
const tabs = document.querySelectorAll('.tab'); // Pestañas de navegación
const tabContents = document.querySelectorAll('.tab-content'); // Contenidos de pestañas
const themeToggle = document.getElementById('theme-toggle'); // Botón de tema claro/oscuro
const exampleButtons = document.querySelectorAll('.example-btn'); // Botones de ejemplos

// Ejemplos predefinidos
// Diferentes tipos de relaciones para probar la aplicación
const examples = {
    equivalencia: {
        conjunto: "1,2,3,4",
        relaciones: "(1,1),(2,2),(3,3),(4,4),(1,2),(2,1),(2,3),(3,2),(3,4),(4,3)"
    },
    orden: {
        conjunto: "1,2,3,4",
        relaciones: "(1,1),(2,2),(3,3),(4,4),(1,2),(1,3),(1,4),(2,3),(2,4),(3,4)"
    },
    simetrica: {
        conjunto: "a,b,c",
        relaciones: "(a,a),(b,b),(c,c),(a,b),(b,a),(b,c),(c,b)"
    },
    reflexiva: {
        conjunto: "x,y,z",
        relaciones: "(x,x),(y,y),(z,z),(x,y),(y,z)"
    }
};

// Manejadores de eventos
// Cuando se hace clic en el botón analizar, ejecuta la función analizarConjunto
analizarBtn.addEventListener('click', analizarConjunto);

// Configuración de las pestañas de navegación
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const tabId = tab.getAttribute('data-tab'); // Obtiene el ID de la pestaña
                
        // Activar pestaña seleccionada
        tabs.forEach(t => t.classList.remove('active')); // Desactiva todas las pestañas
        tabContents.forEach(tc => tc.classList.remove('active')); // Oculta todos los contenidos
                
        tab.classList.add('active'); // Activa la pestaña seleccionada
        document.getElementById(tabId).classList.add('active'); // Muestra el contenido correspondiente
    });
});

// Cambiar tema claro/oscuro
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode'); // Alterna la clase dark-mode
    const icon = themeToggle.querySelector('i'); // Obtiene el icono dentro del botón
            
    if (document.body.classList.contains('dark-mode')) {
        icon.classList.remove('fa-moon'); // Cambia a icono de sol
        icon.classList.add('fa-sun');
        document.documentElement.setAttribute('data-theme', 'dark'); // Establece tema oscuro
    } else {
        icon.classList.remove('fa-sun'); // Cambia a icono de luna
        icon.classList.add('fa-moon');
        document.documentElement.removeAttribute('data-theme'); // Establece tema claro
    }
});

// Cargar ejemplos predefinidos
exampleButtons.forEach(button => {
    button.addEventListener('click', () => {
        const exampleType = button.getAttribute('data-example'); // Obtiene tipo de ejemplo
        const example = examples[exampleType]; // Obtiene el ejemplo correspondiente
                
        conjuntoInput.value = example.conjunto; // Rellena el campo de conjunto
        relacionesInput.value = example.relaciones; // Rellena el campo de relaciones
                
        // Animar el input para llamar la atención
        conjuntoInput.classList.add('highlight'); // Destaca el campo
        relacionesInput.classList.add('highlight');
                
        setTimeout(() => {
            conjuntoInput.classList.remove('highlight'); // Quita el destaque después de 1 segundo
            relacionesInput.classList.remove('highlight');
        }, 1000);
                
        // Analizar automáticamente
        analizarConjunto(); // Ejecuta el análisis con el ejemplo
    });
});

// Función principal de análisis
function analizarConjunto() {
    // Mostrar spinner de carga
    spinner.classList.remove('hidden');
    analizarBtn.disabled = true; // Desactiva el botón durante el análisis
            
    // Usar setTimeout para permitir que la interfaz se actualice
    setTimeout(() => {
        try {
            // Obtener y procesar datos de entrada
            const conjuntoStr = conjuntoInput.value; // Obtiene el texto del conjunto
            const relacionesStr = relacionesInput.value; // Obtiene el texto de relaciones
                    
            const conjunto = parseConjunto(conjuntoStr); // Convierte a array
            const relaciones = parseRelaciones(relacionesStr); // Convierte a array de pares
                    
            // Validar entrada
            if (conjunto.length === 0) {
                alert('Por favor ingresa un conjunto válido');
                return;
            }
                    
            // Analizar propiedades de la relación
            const propiedades = analizarPropiedades(conjunto, relaciones);
                    
            // Mostrar resultados en la interfaz
            mostrarPropiedades(propiedades);
            mostrarMatriz(conjunto, relaciones);
            dibujarGrafo(conjunto, relaciones);
            dibujarDiagramaHasse(conjunto, relaciones, propiedades);
                    
            // Mostrar clases de equivalencia si es relación de equivalencia
            if (propiedades.relacionEquivalencia) {
                mostrarClasesEquivalencia(conjunto, relaciones);
            } else {
                clasesContainer.innerHTML = '<p>La relación no es de equivalencia, por lo tanto no genera clases de equivalencia.</p>';
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Ocurrió un error al procesar los datos. Por favor, verifica el formato de entrada.");
        } finally {
            // Ocultar spinner y habilitar botón
            spinner.classList.add('hidden');
            analizarBtn.disabled = false;
        }
    }, 100);
}
        
// Funciones de parsing (conversión de texto a datos estructurados)
function parseConjunto(conjuntoStr) {
    return conjuntoStr.split(',') // Divide por comas
        .map(item => item.trim()) // Elimina espacios en blanco
        .filter(item => item.length > 0); // Filtra elementos vacíos
}
        
function parseRelaciones(relacionesStr) {
    if (!relacionesStr.trim()) return []; // Si está vacío, retorna array vacío
            
    const regex = /\(([^,]+),([^)]+)\)/g; // Expresión regular para encontrar pares (a,b)
    const relaciones = [];
    let match;
            
    while ((match = regex.exec(relacionesStr)) !== null) {
        const a = match[1].trim(); // Primer elemento del par
        const b = match[2].trim(); // Segundo elemento del par
        relaciones.push([a, b]); // Añade a la lista de relaciones
    }
            
    return relaciones;
}

// Funciones de análisis de propiedades
function analizarPropiedades(conjunto, relaciones) {
    const propiedades = {
        reflexiva: esReflexiva(conjunto, relaciones), // Verifica propiedad reflexiva
        simetrica: esSimetrica(conjunto, relaciones), // Verifica propiedad simétrica
        antisimetrica: esAntisimetrica(conjunto, relaciones), // Verifica propiedad antisimétrica
        transitiva: esTransitiva(conjunto, relaciones), // Verifica propiedad transitiva
        relacionEquivalencia: function() {
            return this.reflexiva && this.simetrica && this.transitiva; // Es equivalencia si cumple las tres
        },
        relacionOrden: function() {
            return this.reflexiva && this.antisimetrica && this.transitiva; // Es orden si cumple estas
        }
    };
            
    propiedades.relacionEquivalencia = propiedades.relacionEquivalencia();
    propiedades.relacionOrden = propiedades.relacionOrden();
            
    return propiedades;
}
        
function esReflexiva(conjunto, relaciones) {
    for (const elemento of conjunto) {
        let encontrado = false;
        for (const [a, b] of relaciones) {
            if (a === elemento && b === elemento) { // Busca (a,a) para cada elemento
                encontrado = true;
                break;
            }
        }
        if (!encontrado) return false; // Si falta algún (a,a), no es reflexiva
    }
    return true;
}
        
function esSimetrica(conjunto, relaciones) {
    for (const [a, b] of relaciones) {
        if (a !== b) { // Para relaciones no reflexivas
            let encontrado = false;
            for (const [x, y] of relaciones) {
                if (x === b && y === a) { // Busca (b,a) para cada (a,b)
                    encontrado = true;
                    break;
                }
            }
            if (!encontrado) return false; // Si falta (b,a), no es simétrica
        }
    }
    return true;
}
        
function esAntisimetrica(conjunto, relaciones) {
    for (const [a, b] of relaciones) {
        if (a !== b) { // Para relaciones no reflexivas
            for (const [x, y] of relaciones) {
                if (x === b && y === a) { // Si existe (b,a) cuando existe (a,b)
                    return false; // No es antisimétrica
                }
            }
        }
    }
    return true;
}
        
function esTransitiva(conjunto, relaciones) {
    // Crear una matriz de adyacencia para verificar transitividad
    const elementos = conjunto;
    const n = elementos.length;
            
    // Crear matriz de adyacencia (n x n)
    const matriz = Array(n).fill().map(() => Array(n).fill(false));
            
    for (const [a, b] of relaciones) {
        const i = elementos.indexOf(a);
        const j = elementos.indexOf(b);
        if (i !== -1 && j !== -1) {
            matriz[i][j] = true; // Marca la relación en la matriz
        }
    }
            
    // Verificar transitividad usando el algoritmo de Warshall
    const warshall = matriz.map(row => [...row]); // Copia la matriz
            
    for (let k = 0; k < n; k++) {
        for (let i = 0; i < n; i++) {
            for (let j = 0; j < n; j++) {
                // Si hay camino i->k y k->j, entonces hay camino i->j
                warshall[i][j] = warshall[i][j] || (warshall[i][k] && warshall[k][j]);
            }
        }
    }
            
    // Comparar la matriz original con la clausura transitiva
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            if (matriz[i][j] && !warshall[i][j]) {
                return false; // Si hay una relación que no está en la clausura, no es transitiva
            }
        }
    }
            
    return true;
}
        
// Funciones de visualización
function mostrarPropiedades(propiedades) {
    propiedadesList.innerHTML = ''; // Limpia el contenedor
            
    const propiedadesMap = {
        reflexiva: { label: 'Reflexiva', icon: 'fa-undo' },
        simetrica: { label: 'Simétrica', icon: 'fa-exchange-alt' },
        antisimetrica: { label: 'Antisimétrica', icon: 'fa-ban' },
        transitiva: { label: 'Transitiva', icon: 'fa-share' },
        relacionEquivalencia: { label: 'Relación de Equivalencia', icon: 'fa-equals' },
        relacionOrden: { label: 'Relación de Orden', icon: 'fa-list-ol' }
    };
            
    for (const [key, info] of Object.entries(propiedadesMap)) {
        const div = document.createElement('div');
        div.className = `property ${propiedades[key]}`; // Añade clase con el valor (true/false)
                
        const propertyLabel = document.createElement('div');
        propertyLabel.className = 'property-label';
        propertyLabel.innerHTML = `<i class="fas ${info.icon}"></i> ${info.label}`;
                
        const propertyValue = document.createElement('div');
        propertyValue.className = 'property-value';
        propertyValue.textContent = propiedades[key] ? 'Sí' : 'No'; // Muestra Sí o No
                
        div.appendChild(propertyLabel);
        div.appendChild(propertyValue);
                
        propiedadesList.appendChild(div);
    }
}
        
function mostrarMatriz(conjunto, relaciones) {
    matrizContainer.innerHTML = ''; // Limpia el contenedor
            
    const table = document.createElement('table');
    table.className = 'matrix';
            
    // Crear encabezados de columna
    let headerRow = document.createElement('tr');
    let emptyCell = document.createElement('td'); // Celda vacía para la esquina
    headerRow.appendChild(emptyCell);
            
    for (const elemento of conjunto) {
        const th = document.createElement('th');
        th.textContent = elemento;
        th.className = 'matrix-cell';
        headerRow.appendChild(th);
    }
            
    table.appendChild(headerRow);
            
    // Crear filas de la matriz
    for (const a of conjunto) {
        const row = document.createElement('tr');
                
        const rowHeader = document.createElement('th');
        rowHeader.textContent = a;
        rowHeader.className = 'matrix-cell';
        row.appendChild(rowHeader);
                
        for (const b of conjunto) {
            const cell = document.createElement('td');
            cell.className = 'matrix-cell';
                    
            // Verificar si la relación existe
            const existe = relaciones.some(([x, y]) => x === a && y === b);
                    
            if (existe) {
                cell.classList.add('true'); // Destaca las celdas con relación
                cell.textContent = '1';
            } else {
                cell.textContent = '0';
            }
                    
            row.appendChild(cell);
        }
                
        table.appendChild(row);
    }
            
    matrizContainer.appendChild(table);
}
        
function dibujarGrafo(conjunto, relaciones) {
    grafoContainer.innerHTML = ''; // Limpia el contenedor
            
    const width = grafoContainer.clientWidth;
    const height = grafoContainer.clientHeight;
            
    const svg = d3.select(grafoContainer)
        .append('svg')
        .attr('width', width)
        .attr('height', height);
            
    // Calcular posiciones de los nodos en un círculo
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 50;
            
    const nodes = conjunto.map((d, i) => {
        const angle = (i * 2 * Math.PI) / conjunto.length - Math.PI / 2; // Ángulo para distribución circular
        return {
            id: d,
            x: centerX + radius * Math.cos(angle), // Coordenada X
            y: centerY + radius * Math.sin(angle)  // Coordenada Y
        };
    });
            
    // Dibujar aristas (conexiones entre nodos)
    const edges = relaciones.map(([source, target]) => {
        const sourceNode = nodes.find(n => n.id === source);
        const targetNode = nodes.find(n => n.id === target);
                
        return {
            source: sourceNode,
            target: targetNode,
            isLoop: source === target // Marca si es un bucle (relación reflexiva)
        };
    });
            
    // Dibujar las aristas
    svg.selectAll('.edge')
        .data(edges)
        .enter()
        .append('path')
        .attr('class', 'edge')
        .attr('d', d => {
            if (d.isLoop) {
                // Dibujar un bucle para las relaciones reflexivas
                const r = 20;
                return `M ${d.source.x} ${d.source.y} C ${d.source.x + r} ${d.source.y - r}, ${d.source.x + r} ${d.source.y - r}, ${d.source.x} ${d.source.y}`;
            } else {
                // Dibujar una línea recta para relaciones normales
                return `M ${d.source.x} ${d.source.y} L ${d.target.x} ${d.target.y}`;
            }
        })
        .attr('fill', 'none')
        .attr('stroke', '#999')
        .attr('stroke-width', 2);
            
    // Dibujar los nodos
    svg.selectAll('.node')
        .data(nodes)
        .enter()
        .append('circle')
        .attr('class', 'node')
        .attr('cx', d => d.x)
        .attr('cy', d => d.y)
        .attr('r', 20)
        .attr('fill', '#4361ee');
            
    // Añadir etiquetas a los nodos
    svg.selectAll('.label')
        .data(nodes)
        .enter()
        .append('text')
        .attr('class', 'label')
        .attr('x', d => d.x)
        .attr('y', d => d.y)
        .attr('text-anchor', 'middle')
        .attr('dy', '.35em')
        .attr('fill', 'white')
        .attr('font-weight', 'bold')
        .text(d => d.id);
}
        
function dibujarDiagramaHasse(conjunto, relaciones, propiedades) {
    hasseContainer.innerHTML = ''; // Limpia el contenedor
            
    if (!propiedades.relacionOrden) {
        // Si no es relación de orden, no se puede dibujar diagrama de Hasse
        hasseContainer.innerHTML = `
            <div style="padding: 20px; text-align: center; color: var(--gray);">
                <i class="fas fa-exclamation-triangle" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                <p>La relación no es de orden, no se puede generar un diagrama de Hasse válido.</p>
            </div>
        `;
        return;
    }
            
    // Implementación del diagrama de Hasse según la definición de la imagen:
    // 1. Eliminar lazos (relaciones reflexivas)
    // 2. Eliminar aristas que representan la propiedad transitiva
    // 3. Dibujar sin flechas, con puntos como nodos
            
    const width = hasseContainer.clientWidth;
    const height = hasseContainer.clientHeight;
            
    const svg = d3.select(hasseContainer)
        .append('svg')
        .attr('width', width)
        .attr('height', height);
            
    // Paso 1: Eliminar relaciones reflexivas (lazos)
    const relacionesSinReflexivas = relaciones.filter(([a, b]) => a !== b);
            
    // Paso 2: Eliminar relaciones transitivas (redundantes)
    const hasseRelations = eliminarRelacionesTransitivas(conjunto, relacionesSinReflexivas);
            
    // Paso 3: Organizar elementos por niveles (elementos minimales abajo, maximales arriba)
    const niveles = calcularNiveles(conjunto, hasseRelations);
            
    // Calcular posiciones de los nodos
    const nodePositions = {};
    const nivelCount = Object.keys(niveles).length;
            
    Object.entries(niveles).forEach(([nivel, elementos], index) => {
        const y = height * (parseInt(nivel) + 1) / (nivelCount + 1);
                
        elementos.forEach((element, i) => {
            const x = width * (i + 1) / (elementos.length + 1);
            nodePositions[element] = { x, y };
        });
    });
            
    // Dibujar aristas (sin flechas)
    hasseRelations.forEach(([source, target]) => {
        if (nodePositions[source] && nodePositions[target]) {
            svg.append('line')
                .attr('x1', nodePositions[source].x)
                .attr('y1', nodePositions[source].y)
                .attr('x2', nodePositions[target].x)
                .attr('y2', nodePositions[target].y)
                .attr('stroke', '#4361ee')
                .attr('stroke-width', 2);
        }
    });
            
    // Dibujar nodos (puntos en lugar de círculos, según la definición)
    conjunto.forEach(element => {
        if (nodePositions[element]) {
            // Punto en lugar de círculo (más fiel al diagrama de Hasse)
            svg.append('circle')
                .attr('cx', nodePositions[element].x)
                .attr('cy', nodePositions[element].y)
                .attr('r', 4) // Punto pequeño en lugar de círculo grande
                .attr('fill', '#4361ee');
                    
            // Etiqueta al lado del punto, no dentro
            svg.append('text')
                .attr('x', nodePositions[element].x + 10)
                .attr('y', nodePositions[element].y)
                .attr('text-anchor', 'start')
                .attr('dy', '.35em')
                .attr('fill', '#4361ee')
                .attr('font-weight', 'bold')
                .text(element);
        }
    });
}

// Función auxiliar para eliminar relaciones transitivas
function eliminarRelacionesTransitivas(conjunto, relaciones) {
    const hasseRelations = [];
            
    for (const [a, b] of relaciones) {
        let esDirecta = true;
                
        // Verificar si existe un camino más largo entre a y b
        for (const elemento of conjunto) {
            if (elemento !== a && elemento !== b) {
                // Si existe a -> elemento y elemento -> b, entonces a -> b es transitiva
                const existeCamino = relaciones.some(([x, y]) => x === a && y === elemento) &&
                                   relaciones.some(([x, y]) => x === elemento && y === b);
                if (existeCamino) {
                    esDirecta = false;
                    break;
                }
            }
        }
                
        if (esDirecta) {
            hasseRelations.push([a, b]);
        }
    }
            
    return hasseRelations;
}

// Función auxiliar para calcular niveles en el diagrama de Hasse
function calcularNiveles(conjunto, relaciones) {
    const niveles = {};
    const elementosVisitados = new Set();
    let nivelActual = 0;
            
    // Encontrar elementos minimales (sin predecesores)
    const elementosMinimales = conjunto.filter(elemento => {
        return !relaciones.some(([a, b]) => b === elemento && a !== elemento);
    });
            
    niveles[nivelActual] = elementosMinimales;
    elementosMinimales.forEach(e => elementosVisitados.add(e));
    nivelActual++;
            
    // Calcular niveles sucesivos
    while (elementosVisitados.size < conjunto.length) {
        const nivelPrevio = niveles[nivelActual - 1];
        const nuevosElementos = [];
                
        for (const elemento of conjunto) {
            if (!elementosVisitados.has(elemento)) {
                // Verificar si todos sus predecesores inmediatos están en el nivel anterior
                const predecesores = relaciones
                    .filter(([a, b]) => b === elemento)
                    .map(([a]) => a);
                                
                if (predecesores.every(p => nivelPrevio.includes(p))) {
                    nuevosElementos.push(elemento);
                }
            }
        }
                
        niveles[nivelActual] = nuevosElementos;
        nuevosElementos.forEach(e => elementosVisitados.add(e));
        nivelActual++;
    }
            
    return niveles;
}
        
function mostrarClasesEquivalencia(conjunto, relaciones) {
    clasesContainer.innerHTML = ''; // Limpia el contenedor
            
    // Encontrar las clases de equivalencia usando BFS
    const clases = [];
    const elementosVisitados = new Set();
            
    for (const elemento of conjunto) {
        if (!elementosVisitados.has(elemento)) {
            // Encontrar todos los elementos relacionados con este
            const clase = new Set([elemento]);
            elementosVisitados.add(elemento);
                    
            // Usar BFS para encontrar todos los elementos relacionados
            const cola = [elemento];
                    
            while (cola.length > 0) {
                const actual = cola.shift();
                        
                for (const [a, b] of relaciones) {
                    if (a === actual && !clase.has(b)) {
                        clase.add(b);
                        elementosVisitados.add(b);
                        cola.push(b);
                    }
                    if (b === actual && !clase.has(a)) {
                        clase.add(a);
                        elementosVisitados.add(a);
                        cola.push(a);
                    }
                }
            }
                    
            clases.push(Array.from(clase));
        }
    }
            
    // Mostrar las clases de equivalencia
    if (clases.length === 0) {
        clasesContainer.innerHTML = '<p>No se encontraron clases de equivalencia.</p>';
        return;
    }
            
    const titulo = document.createElement('h4');
    titulo.textContent = `Clases de Equivalencia (${clases.length} encontradas)`;
    clasesContainer.appendChild(titulo);
            
    clases.forEach((clase, index) => {
        const classBox = document.createElement('div');
        classBox.className = 'class-box';
                
        const classTitle = document.createElement('div');
        classTitle.className = 'class-title';
        classTitle.textContent = `Clase [${clase[0]}]`; // Usa el primer elemento como representante
                
        const classElements = document.createElement('div');
        classElements.className = 'class-elements';
                
        clase.forEach(element => {
            const elementSpan = document.createElement('span');
            elementSpan.className = 'class-element';
            elementSpan.textContent = element;
            classElements.appendChild(elementSpan);
        });
                
        classBox.appendChild(classTitle);
        classBox.appendChild(classElements);
                
        clasesContainer.appendChild(classBox);
    });
}
        
// Ejemplo inicial para probar
conjuntoInput.value = "1,2,3,4";
relacionesInput.value = "(1,1),(2,2),(3,3),(4,4),(1,2),(2,1),(2,3),(3,2),(3,4),(4,3)";