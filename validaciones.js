let ventanaExpandida = null;

// RANGOS BINGO
const columnas = {
    B: [1, 15],
    I: [16, 30],
    N: [31, 45],
    G: [46, 60],
    O: [61, 75]
};

const listaNumeros = document.getElementById("listaNumeros");

// ESTADO DEL BINGO 
let estado = {
    B: [],
    I: [],
    N: [],
    G: [],
    O: []
};

//TABLERO PRINCIPAL
for (const letra in columnas) {
    const [inicio, fin] = columnas[letra];
    const contenedor = document.getElementById("col" + letra);

    for (let i = inicio; i <= fin; i++) {
        const bola = document.createElement("div");
        bola.classList.add("bolita");
        bola.textContent = i;
        bola.dataset.num = i;
        bola.dataset.letra = letra;

        estado[letra].push({ valor: i, marcada: false });

        bola.addEventListener("click", () => marcarNumero(letra, i, bola));
        contenedor.appendChild(bola);
    }
}

// MARCAR NÚMERO (en el tablero principal)
function marcarNumero(letra, numero, bola) {
    if (bola.classList.contains("marcada")) return;

    bola.classList.add("marcada");


    const obj = estado[letra].find(x => x.valor === numero);
    obj.marcada = true;


    const li = document.createElement("li");
    li.textContent = `${letra}-${numero}`;
    li.dataset.num = numero;
    li.dataset.letra = letra;

    li.addEventListener("click", () => {
        li.remove();
        desmarcarNumero(letra, numero);
    });

    listaNumeros.appendChild(li);


    enviarMarcaAExpandido(`${letra}-${numero}`, true);


}

// DESMARQUE DE NÚMERO 
function desmarcarNumero(letra, numero) {
    const bola = document.querySelector(
        `.bolita[data-letra='${letra}'][data-num='${numero}']`
    );
    if (bola) bola.classList.remove("marcada");

    const obj = estado[letra].find(x => x.valor === numero);
    if (obj) obj.marcada = false;

    // notificar expandido de la desmarca
    enviarMarcaAExpandido(`${letra}-${numero}`, false);
}

function enviarMarcaAExpandido(codigo, marcado) {
    if (ventanaExpandida && !ventanaExpandida.closed) {
        const msg = (marcado ? "MARK:" : "UNMARK:") + codigo;
        ventanaExpandida.postMessage(msg, "*");
    }
}


function enviarInitAExpandido() {
    if (ventanaExpandida && !ventanaExpandida.closed) {
        const marcados = obtenerMarcadosComoStrings();
        ventanaExpandida.postMessage({ tipo: "INIT", datos: marcados }, "*");
    }
}

function obtenerMarcadosComoStrings() {
    const out = [];
    Object.entries(estado).forEach(([letra, arr]) => {
        arr.forEach(item => {
            if (item.marcada) out.push(`${letra}-${item.valor}`);
        });
    });
    return out;
}

// ABRIR PESTAÑA EXPANDIDA + handshake 
document.getElementById("btnExpandir")?.addEventListener("click", () => {


    if (ventanaExpandida && !ventanaExpandida.closed) {
        ventanaExpandida.focus();
        enviarInitAExpandido();
        return;
    }

    ventanaExpandida = window.open("tablero_exp.html", "_blank", "width=1200,height=800");


    const pingInterval = setInterval(() => {
        if (!ventanaExpandida || ventanaExpandida.closed) {
            clearInterval(pingInterval);
            return;
        }
        ventanaExpandida.postMessage("PING", "*");
    }, 250);

    function onMessage(e) {
        if (e.data === "PONG") {
            clearInterval(pingInterval);

            enviarInitAExpandido();
            window.removeEventListener("message", onMessage);
        }
    }
    window.addEventListener("message", onMessage);
});
