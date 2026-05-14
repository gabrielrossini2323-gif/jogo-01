// ==========================================
// CONFIGURAÇÃO DA CENA
// ==========================================
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Luzes para vermos os objetos
const luzAmbiente = new THREE.AmbientLight(0x404040, 2);
scene.add(luzAmbiente);
const luzSol = new THREE.PointLight(0xffffff, 3, 1000);
scene.add(luzSol);

// ==========================================
// CRIANDO O UNIVERSO
// ==========================================
// O Sol
const sol = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffdd00 }));
scene.add(sol);

// Planeta 1 (Terra)
const terra = new THREE.Mesh(new THREE.SphereGeometry(15, 32, 32), new THREE.MeshStandardMaterial({ color: 0x2244ff }));
terra.position.set(150, 0, -100);
scene.add(terra);

// ==========================================
// CRIANDO A NAVE ESPACIAL
// ==========================================
const nave = new THREE.Group(); // Agrupa as peças da nave

// Bico da nave (Cone)
const geometriaBico = new THREE.ConeGeometry(1, 3, 8);
geometriaBico.rotateX(Math.PI / 2); // Deita o cone para apontar para frente
const materialNave = new THREE.MeshStandardMaterial({ color: 0xdddddd });
const bico = new THREE.Mesh(geometriaBico, materialNave);
nave.add(bico);

// Corpo da nave (Caixa)
const corpo = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 3), materialNave);
corpo.position.z = 1.5;
nave.add(corpo);

scene.add(nave);
nave.position.set(0, 0, 50); // Posição inicial da nave

// Prende a câmera atrás da nave (Visão 3ª Pessoa)
camera.position.set(0, 3, 10);
camera.lookAt(nave.position);
nave.add(camera); // A câmera agora viaja JUNTO com a nave

// ==========================================
// VARIÁVEIS DE CONTROLE E ESTADO
// ==========================================
const teclas = { w: false, a: false, d: false, shift: false };
let velocidadeAtual = 0;
const velocidadeMaxima = 0.5;
let estadoJogo = "VOANDO"; // Pode ser "VOANDO" ou "APÉ"

// Sistema de Nitro
let nitroPronto = true;
const tempoRecargaNitro = 180000; // 3 minutos em milissegundos
const statusNitroTexto = document.getElementById('status-nitro');
const modoTexto = document.getElementById('modo-texto');

// Escuta as teclas pressionadas
window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'w') teclas.w = true;
    if (e.key.toLowerCase() === 'a') teclas.a = true;
    if (e.key.toLowerCase() === 'd') teclas.d = true;
    if (e.key === 'Shift') teclas.shift = true;
});

window.addEventListener('keyup', (e) => {
    if (e.key.toLowerCase() === 'w') teclas.w = false;
    if (e.key.toLowerCase() === 'a') teclas.a = false;
    if (e.key.toLowerCase() === 'd') teclas.d = false;
    if (e.key === 'Shift') teclas.shift = false;
});

// ==========================================
// LOOP PRINCIPAL DO JOGO
// ==========================================
function animar() {
    requestAnimationFrame(animar);

    if (estadoJogo === "VOANDO") {
        controlarNave();
        verificarAterrissagem();
    } else if (estadoJogo === "APÉ") {
        controlarAstronauta();
    }

    renderer.render(scene, camera);
}

function controlarNave() {
    // Virar a nave (A / D)
    if (tecas.a) nave.rotation.y += 0.05;
    if (teclas.d) nave.rotation.y -= 0.05;

    // Acelerar (W)
    if (teclas.w) {
        velocidadeAtual = velocidadeMaxima;
        
        // Ativar Nitro (Shift)
        if (teclas.shift && nitroPronto) {
            velocidadeAtual = velocidadeMaxima * 5; // Fica 5x mais rápido
            usarNitro();
        }
    } else {
        // Frear lentamente se soltar o W
        velocidadeAtual *= 0.95; 
    }

    // Move a nave para a frente (direção que está apontando)
    nave.translateZ(-velocidadeAtual);
}

function usarNitro() {
    nitroPronto = false;
    statusNitroTexto.innerText = "Nitro: RECARREGANDO (3 min)";
    statusNitroTexto.style.color = "red";

    // O setTimeout espera os 3 minutos (180000ms) para rodar o código dentro dele
    setTimeout(() => {
        nitroPronto = true;
        statusNitroTexto.innerText = "Nitro: PRONTO";
        statusNitroTexto.style.color = "#00ff00";
    }, tempoRecargaNitro);
}

function verificarAterrissagem() {
    // Mede a distância entre a nave e a Terra
    const distanciaTerra = nave.position.distanceTo(terra.position);
    const raioDaTerra = 15;

    // Se bater na superfície (distância menor que o raio + um pouquinho)
    if (distanciaTerra < raioDaTerra + 2) {
        estadoJogo = "APÉ";
        modoTexto.innerText = "MODO EXPLORAÇÃO A PÉ";
        
        // 1. Desgruda a câmera da nave
        nave.remove(camera);
        scene.add(camera);

        // 2. Coloca a câmera (astronauta) do lado de fora da nave
        camera.position.copy(nave.position);
        camera.position.y += 2; // Altura dos olhos do personagem
        camera.position.z += 5; // Fica do lado de fora
        
        // 3. Zera a velocidade da nave para ela ficar estacionada
        velocidadeAtual = 0; 
    }
}

function controlarAstronauta() {
    // Movimentação simples a pé na superfície
    if (teclas.w) camera.translateZ(-0.2); // Anda para frente
    if (teclas.a) camera.rotation.y += 0.03; // Vira a cabeça à esquerda
    if (teclas.d) camera.rotation.y -= 0.03; // Vira a cabeça à direita
}

animar();

// Ajusta a tela
window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
});