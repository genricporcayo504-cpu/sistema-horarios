let registros = JSON.parse(localStorage.getItem("registrosHorarios")) || [];

let materiasSistemas = [
    "Dibujo", "Probabilidad y Estadística", "Administración",
    "Teoría de la Investigación I", "Programación I",
    "Taller de Investigación I", "Programación II", "Cultura Empresarial",
    "Programación Orientada a Objetos", "Programación Orientada a Eventos",
    "Taller de Bases de Datos", "Sistemas Operativos", "Redes de Computadoras",
    "Evaluación de Proyectos", "Fundamentos de Bases de Datos", "Simulación",
    "Graficación", "Inteligencia Artificial", "Matemáticas Aplicadas",
    "Matemáticas II", "Matemáticas III", "Matemáticas IV", "Álgebra V",
    "Física I", "Física II", "Física III", "Física IV",
    "Seminario de Administración", "Desarrollo Organizacional",
    "Lenguaje Ensamblador", "Introducción a las Comunicaciones", "Redes I",
    "Sistemas Distribuidos I", "Aplicaciones Web",
    "Bases de Datos Distribuidas", "Programación Web y Bases de Datos"
];

let materiasAdministracion = [
    "Administración I", "Contabilidad I", "Matemáticas Básicas",
    "Introducción a la Economía", "Informática Administrativa",
    "Comunicación Oral y Escrita", "Administración II", "Contabilidad II",
    "Estadística I", "Microeconomía", "Derecho Civil",
    "Metodología de la Investigación", "Mercadotecnia I", "Recursos Humanos I",
    "Finanzas I", "Macroeconomía", "Derecho Mercantil", "Estadística II",
    "Mercadotecnia II", "Recursos Humanos II", "Finanzas II", "Costos I",
    "Comportamiento Organizacional", "Investigación de Mercados",
    "Administración Financiera", "Costos II", "Planeación Estratégica",
    "Desarrollo Organizacional", "Administración de Operaciones", "Emprendimiento",
    "Auditoría Administrativa", "Administración Pública", "Negocios Internacionales",
    "Logística", "Gestión Empresarial", "Calidad Total",
    "Formulación y Evaluación de Proyectos", "Comercio Internacional",
    "Administración de Ventas", "Liderazgo Empresarial", "Consultoría Empresarial",
    "Planeación Financiera", "Seminario de Administración", "Ética Profesional",
    "Innovación Empresarial", "Gestión del Talento Humano",
    "Administración Estratégica", "Desarrollo de Negocios", "Residencia Profesional",
    "Seminario de Titulación", "Prácticas Profesionales", "Proyecto Integrador",
    "Dirección Empresarial", "Alta Gerencia"
];

function actualizarMaterias() {
    let carrera = document.getElementById("carrera");
    let materia = document.getElementById("materia");

    if (!carrera || !materia) return;

    materia.innerHTML = '<option value="">Selecciona una materia</option>';

    let lista = [];

    if (carrera.value.includes("Sistemas")) {
        lista = materiasSistemas;
    } else if (carrera.value.includes("Administración")) {
        lista = materiasAdministracion;
    }

    lista.forEach(function(nombreMateria) {
        let opcion = document.createElement("option");
        opcion.value = nombreMateria;
        opcion.textContent = nombreMateria;
        materia.appendChild(opcion);
    });
}

function registrarClase() {
    let carrera = document.getElementById("carrera").value;
    let grupo = document.getElementById("grupo").value.trim().toUpperCase();
    let docente = document.getElementById("docente").value.trim();
    let materia = document.getElementById("materia").value;
    let horas = parseInt(document.getElementById("horas").value);

    if (carrera === "" || grupo === "" || docente === "" || materia === "" || isNaN(horas)) {
        alert("Llena todos los campos");
        return;
    }

    let asignaciones = repartirHoras(carrera, grupo, docente, horas);

    if (asignaciones === null) {
        alert("No hay espacio suficiente para asignar esta materia");
        return;
    }

    asignaciones.forEach(function(a) {
        registros.push({
            carrera: carrera,
            grupo: grupo,
            docente: docente,
            materia: materia,
            dia: a.dia,
            hora: a.hora
        });
    });

    localStorage.setItem("registrosHorarios", JSON.stringify(registros));

    alert("Clase registrada correctamente");

    document.getElementById("grupo").value = "";
    document.getElementById("docente").value = "";
    document.getElementById("horas").value = "";
}

function repartirHoras(carrera, grupo, docente, horasTotales) {

    let bloques = [];

    switch(horasTotales){

        case 2:
            bloques = [2];
            break;

        case 3:
            bloques = [3];
            break;

        case 4:
            bloques = [2,2];
            break;

        case 5:
            bloques = [3,2];
            break;

        case 6:
            bloques = [3,3];
            break;

        default:
            return null;
    }

    let diasDisponibles = [1,2,3,4,5];

    diasDisponibles.sort(() => Math.random() - 0.5);

    let resultado = [];

    for(let bloque of bloques){

        let asignado = false;

        for(let dia of diasDisponibles){

            let inicio = buscarHorarioDisponible(
                carrera,
                grupo,
                docente,
                dia,
                bloque
            );

            if(inicio !== null){

                for(let i=0;i<bloque;i++){

                    resultado.push({
                        dia: dia,
                        hora: inicio + i
                    });

                }

                diasDisponibles =
                    diasDisponibles.filter(d => d !== dia);

                asignado = true;
                break;
            }
        }

        if(!asignado){
            return null;
        }
    }

    return resultado;
}

function buscarHorarioDisponible(carrera, grupo, docente, dia, horasBloque) {
    const MAX_HORA = 11;

    let horasPosibles = [1,2,3,4,5,6,7,8,9];

    horasPosibles.sort(() => Math.random() - 0.5);

    for (let h = 0; h < horasPosibles.length; h++) {
        let hora = horasPosibles[h];

        if (hora + horasBloque - 1 > MAX_HORA) {
            continue;
        }

        let disponible = true;

        for (let i = 0; i < horasBloque; i++) {
            let choqueGrupo = registros.find(r =>
                r.carrera === carrera &&
                r.grupo === grupo &&
                r.dia === dia &&
                r.hora === hora + i
            );

            let choqueDocente = registros.find(r =>
                r.docente.toLowerCase() === docente.toLowerCase() &&
                r.dia === dia &&
                r.hora === hora + i
            );

            if (choqueGrupo || choqueDocente) {
                disponible = false;
                break;
            }
        }

        if (disponible) {
            return hora;
        }
    }

    return null;
}

function cargarAdmin() {
    actualizarContadores();
    actualizarTablaRegistros();

    if (registros.length > 0) {
        let ultimo = registros[registros.length - 1];

        document.getElementById("filtroCarrera").value = ultimo.carrera;
        document.getElementById("filtroGrupo").value = ultimo.grupo;

        mostrarHorario();
    }
}

function actualizarContadores() {
    let docentes = [...new Set(registros.map(r => r.docente))];
    let grupos = [...new Set(registros.map(r => r.grupo))];

    document.getElementById("totalDocentes").innerText = docentes.length;
    document.getElementById("totalGrupos").innerText = grupos.length;
    document.getElementById("totalClases").innerText = registros.length;
}

function actualizarTablaRegistros() {

    let tabla = document.getElementById("tablaRegistros");

    if (!tabla) return;

    tabla.innerHTML = `
        <tr>
            <th>Carrera</th>
            <th>Grupo</th>
            <th>Docente</th>
            <th>Materia</th>
            <th>Día</th>
            <th>Horario</th>
            <th>Acción</th>
        </tr>
    `;

    let agrupados = {};

    registros.forEach(function(r) {

        let clave =
            r.carrera + "|" +
            r.grupo + "|" +
            r.docente + "|" +
            r.materia + "|" +
            r.dia;

        if (!agrupados[clave]) {
            agrupados[clave] = [];
        }

        agrupados[clave].push(r.hora);
    });

    for (let clave in agrupados) {

        let datos = clave.split("|");

        let carrera = datos[0];
        let grupo = datos[1];
        let docente = datos[2];
        let materia = datos[3];
        let dia = parseInt(datos[4]);

        let horas = agrupados[clave];

        horas.sort((a, b) => a - b);

        let inicio = horas[0];
        let fin = horas[horas.length - 1] + 1;

        tabla.innerHTML += `
            <tr>
                <td>${carrera}</td>
                <td>${grupo}</td>
                <td>${docente}</td>
                <td>${materia}</td>
                <td>${obtenerDia(dia)}</td>
                <td>${convertirHora(inicio)} - ${convertirHora(fin)}</td>
                <td>
                    <button onclick="eliminarMateria('${materia}','${grupo}')">
                        Eliminar
                    </button>
                </td>
            </tr>
        `;
    }
}

function mostrarHorario() {
    let carrera = document.getElementById("filtroCarrera").value;
    let grupo = document.getElementById("filtroGrupo").value.trim().toUpperCase();

    if (carrera === "" || grupo === "") {
        alert("Selecciona carrera y escribe grupo");
        return;
    }

    limpiarTablaHorario();

    document.getElementById("tituloHorario").innerText =
        "Horario de " + carrera + " - Grupo " + grupo;

    let tabla = document.getElementById("horario");

    registros.forEach(function(r) {
        if (r.carrera === carrera && r.grupo === grupo) {
            let celda = tabla.rows[r.hora].cells[r.dia];

            celda.innerHTML = `
                <strong>${r.materia}</strong><br>
                <small>${r.docente}</small><br>
                <small>${r.grupo}</small>
            `;

            celda.classList.add("ocupado");
        }
    });
}

function limpiarTablaHorario() {
    let tabla = document.getElementById("horario");

    if (!tabla) return;

    for (let fila = 1; fila < tabla.rows.length; fila++) {
        for (let columna = 1; columna < tabla.rows[fila].cells.length; columna++) {
            tabla.rows[fila].cells[columna].innerHTML = "";
            tabla.rows[fila].cells[columna].classList.remove("ocupado");
        }
    }
}

function limpiarTodo() {
    let confirmar = confirm("¿Seguro que quieres borrar todos los registros?");

    if (confirmar) {
        registros = [];
        localStorage.removeItem("registrosHorarios");
        limpiarTablaHorario();
        actualizarTablaRegistros();
        actualizarContadores();
        document.getElementById("tituloHorario").innerText = "Horario Generado";
        alert("Sistema limpiado correctamente");
    }
}

function obtenerDia(numero) {
    if (numero === 1) return "Lunes";
    if (numero === 2) return "Martes";
    if (numero === 3) return "Miércoles";
    if (numero === 4) return "Jueves";
    if (numero === 5) return "Viernes";
}

function obtenerHora(numero) {
    let horas = {
        1: "7:00 - 8:00",
        2: "8:00 - 9:00",
        3: "9:00 - 10:00",
        4: "10:00 - 11:00",
        5: "11:00 - 12:00",
        6: "12:00 - 13:00",
        7: "13:00 - 14:00",
        8: "14:00 - 15:00",
        9: "15:00 - 16:00",
        10: "16:00 - 17:00",
        11: "17:00 - 18:00"
    };

    return horas[numero];
}

function convertirHora(numero) {
    return (numero + 6) + ":00";
}
function eliminarMateria(materia, grupo) {

    let confirmar = confirm(
        "¿Deseas eliminar la materia '" +
        materia +
        "' del grupo '" +
        grupo +
        "'?"
    );

    if (!confirmar) return;

    registros = registros.filter(r =>
        !(r.materia === materia && r.grupo === grupo)
    );

    localStorage.setItem(
        "registrosHorarios",
        JSON.stringify(registros)
    );

    actualizarTablaRegistros();
    actualizarContadores();

    alert("Materia eliminada correctamente");
}

window.addEventListener("DOMContentLoaded", function() {
    actualizarMaterias();

    if (document.getElementById("tablaRegistros")) {
        cargarAdmin();
    }
});