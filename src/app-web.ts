import { Guerreiro } from "./Guerreiro.js";
import { Mago } from "./Mago.js";
import { Arqueiro } from "./Arqueiro.js";
import { Personagem } from "./Personagem.js";
import { Raridade } from "./Enum.js";
import { Itens, PocaoMana } from "./itens.js";
import { PersonagemMortoError, InventarioCheioError, ManaInsuficienteError } from "./Error.js";
import { Arena } from "./Arena.js";

// Estado do jogo
let lutadores: Personagem[] = [];
let batalhaAtual: {
    jogador: Personagem;
    inimigo: Personagem;
    turno: 'jogador' | 'inimigo';
} | null = null;
let classeSelcionada: string | null = null;

// Elementos do DOM
const btnCriar = document.getElementById('btn-criar') as HTMLButtonElement;
const nomePersonagemInput = document.getElementById('nome-personagem') as HTMLInputElement;
const listaLutadores = document.getElementById('lista-lutadores') as HTMLDivElement;
const secaoBatalha = document.getElementById('batalha') as HTMLElement;

// Event Listeners
document.querySelectorAll('.classe-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.classe-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        classeSelcionada = (btn as HTMLButtonElement).dataset.classe || null;
    });
});

btnCriar.addEventListener('click', criarPersonagem);

document.getElementById('btn-ataque-basico')?.addEventListener('click', ataqueBasico);
document.getElementById('btn-habilidade')?.addEventListener('click', usarHabilidadeEspecial);
document.getElementById('btn-usar-item')?.addEventListener('click', abrirModalItem);
document.getElementById('btn-sair-batalha')?.addEventListener('click', sairDaBatalha);

document.getElementById('btn-cancelar-item')?.addEventListener('click', () => {
    document.getElementById('modal-item')?.classList.add('hidden');
});

document.getElementById('btn-cancelar-habilidade')?.addEventListener('click', () => {
    document.getElementById('modal-habilidade-mago')?.classList.add('hidden');
});

document.getElementById('btn-bola-fogo')?.addEventListener('click', () => {
    usarBolaFogo();
    document.getElementById('modal-habilidade-mago')?.classList.add('hidden');
});

document.getElementById('btn-meditar')?.addEventListener('click', () => {
    meditar();
    document.getElementById('modal-habilidade-mago')?.classList.add('hidden');
});

document.getElementById('btn-fechar-resultado')?.addEventListener('click', () => {
    document.getElementById('modal-resultado')?.classList.add('hidden');
});

// Funções principais
function criarPersonagem(): void {
    const nome = nomePersonagemInput.value.trim();
    
    if (!nome) {
        alert('Por favor, digite um nome para o personagem!');
        return;
    }

    if (!classeSelcionada) {
        alert('Por favor, escolha uma classe!');
        return;
    }

    if (lutadores.some(l => l.nome === nome)) {
        alert('Já existe um personagem com este nome!');
        return;
    }

    let personagem: Personagem;
    switch (classeSelcionada) {
        case 'guerreiro':
            personagem = new Guerreiro(nome);
            break;
        case 'mago':
            personagem = new Mago(nome);
            break;
        case 'arqueiro':
            personagem = new Arqueiro(nome);
            break;
        default:
            alert('Classe inválida!');
            return;
    }

    // Adicionar alguns itens iniciais
    try {
        personagem.adicionarItem(new Itens(Raridade.Comum));
        personagem.adicionarItem(new Itens(Raridade.Comum));
        personagem.adicionarItem(new Itens(Raridade.Raro));
        
        if (personagem instanceof Mago || personagem instanceof Arqueiro) {
            personagem.adicionarItem(new PocaoMana(Raridade.Comum));
            personagem.adicionarItem(new PocaoMana(Raridade.Raro));
        } else {
            personagem.adicionarItem(new Itens(Raridade.Epico));
        }
    } catch (error) {
        console.log('Erro ao adicionar itens iniciais:', error);
    }

    lutadores.push(personagem);
    atualizarListaLutadores();

    nomePersonagemInput.value = '';
    document.querySelectorAll('.classe-btn').forEach(b => b.classList.remove('selected'));
    classeSelcionada = null;

    alert(`${personagem.nome} foi criado com sucesso!`);
}

function atualizarListaLutadores(): void {
    listaLutadores.innerHTML = '';

    if (lutadores.length === 0) {
        listaLutadores.innerHTML = '<p class="mensagem-vazia">Nenhum lutador criado ainda. Crie seu primeiro personagem!</p>';
        return;
    }

    lutadores.forEach(lutador => {
        const card = document.createElement('div');
        card.className = 'lutador-card';
        
        const icon = lutador.classe === 'Guerreiro' ? '🗡️' : 
                     lutador.classe === 'Mago' ? '🔮' : '🏹';

        let manaInfo = '';
        if (lutador instanceof Mago || lutador instanceof Arqueiro) {
            manaInfo = `<div>✨ Mana: ${lutador.mana}/${lutador.manaMaxima}</div>`;
        }

        card.innerHTML = `
            <div class="icon">${icon}</div>
            <h3>${lutador.nome}</h3>
            <div class="classe">${lutador.classe}</div>
            <div class="stats-mini">
                <div>❤️ Vida: ${Math.round(lutador.vida)}/${lutador.vidamaxima}</div>
                ${manaInfo}
                <div>⚔️ Ataque: ${lutador.ataque}</div>
                <div>🛡️ Defesa: ${lutador.defesa}</div>
            </div>
        `;

        if (lutador.estarVivo()) {
            const btnBatalha = document.createElement('button');
            btnBatalha.className = 'btn btn-primary btn-iniciar-batalha';
            btnBatalha.innerHTML = '⚔️ Iniciar Batalha';
            btnBatalha.addEventListener('click', () => iniciarBatalha(lutador.nome));
            card.appendChild(btnBatalha);
        } else {
            const mortoText = document.createElement('div');
            mortoText.style.color = 'red';
            mortoText.style.fontWeight = 'bold';
            mortoText.textContent = '💀 Morto';
            card.appendChild(mortoText);
        }

        listaLutadores.appendChild(card);
    });
}

function iniciarBatalha(nomeJogador: string): void {
    const jogador = lutadores.find(l => l.nome === nomeJogador);
    
    if (!jogador || !jogador.estarVivo()) {
        alert('Este personagem está morto e não pode lutar!');
        return;
    }

    // Criar inimigo automaticamente com classe aleatória
    const inimigo = criarInimigoAleatorio();
    comecarBatalha(jogador, inimigo);
}

function criarInimigoAleatorio(): Personagem {
    const nomesInimigos = [
        'Sombra Negra', 'Dragão Vermelho', 'Cavaleiro das Trevas', 
        'Feiticeiro Maligno', 'Arqueiro Sombrio', 'Golem de Pedra',
        'Necromante', 'Guerreiro Caído', 'Assassino Silencioso',
        'Mago Corrupto', 'Berserker', 'Paladino Sombrio'
    ];
    
    const nomeAleatorio = nomesInimigos[Math.floor(Math.random() * nomesInimigos.length)];
    const classeAleatoria = Math.floor(Math.random() * 3); // 0, 1 ou 2
    
    let inimigo: Personagem;
    
    switch (classeAleatoria) {
        case 0:
            inimigo = new Guerreiro(nomeAleatorio);
            break;
        case 1:
            inimigo = new Mago(nomeAleatorio);
            break;
        case 2:
            inimigo = new Arqueiro(nomeAleatorio);
            break;
        default:
            inimigo = new Guerreiro(nomeAleatorio);
    }

    // Adicionar itens ao inimigo
    try {
        inimigo.adicionarItem(new Itens(Raridade.Comum));
        inimigo.adicionarItem(new Itens(Raridade.Raro));
        
        if (inimigo instanceof Mago || inimigo instanceof Arqueiro) {
            inimigo.adicionarItem(new PocaoMana(Raridade.Comum));
        }
    } catch (error) {
        // Ignorar erros de inventário
    }

    return inimigo;
}

function comecarBatalha(jogador: Personagem, inimigo: Personagem): void {
    batalhaAtual = {
        jogador: jogador,
        inimigo: inimigo,
        turno: 'jogador'
    };

    // Ocultar seção de criação e arena
    document.getElementById('criar-personagem')?.classList.add('hidden');
    document.getElementById('arena')?.classList.add('hidden');

    // Mostrar seção de batalha
    secaoBatalha.classList.remove('hidden');

    // Atualizar interface de batalha
    atualizarInterfaceBatalha();

    // Limpar e iniciar log
    const logMensagens = document.getElementById('log-mensagens');
    if (logMensagens) {
        logMensagens.innerHTML = '';
    }
    addLog(`⚔️ Um ${inimigo.classe} selvagem apareceu: ${inimigo.nome}!`, 'especial');
    addLog(`⚔️ Batalha iniciada entre ${jogador.nome} e ${inimigo.nome}!`, 'especial');
    addLog(`É o turno de ${jogador.nome}!`);
}

function atualizarInterfaceBatalha(): void {
    if (!batalhaAtual) return;

    const { jogador, inimigo } = batalhaAtual;

    // Atualizar jogador
    const jogadorNomeEl = document.getElementById('jogador-nome');
    if (jogadorNomeEl) jogadorNomeEl.textContent = jogador.nome;
    
    const jogadorIcon = jogador.classe === 'Guerreiro' ? '🗡️' : 
                        jogador.classe === 'Mago' ? '🔮' : '🏹';
    const jogadorIconEl = document.getElementById('jogador-icon');
    if (jogadorIconEl) jogadorIconEl.textContent = jogadorIcon;

    atualizarBarraVida('jogador', jogador);
    
    const jogadorManaContainer = document.querySelector('#jogador-mana-text')?.parentElement;
    if (jogador instanceof Mago || jogador instanceof Arqueiro) {
        jogadorManaContainer?.classList.remove('hidden');
        atualizarBarraMana('jogador', jogador);
    } else {
        jogadorManaContainer?.classList.add('hidden');
    }

    // Atualizar inventário do jogador
    atualizarInventario(jogador);

    // Atualizar inimigo
    const inimigoNomeEl = document.getElementById('inimigo-nome');
    if (inimigoNomeEl) inimigoNomeEl.textContent = inimigo.nome;
    
    const inimigoIcon = inimigo.classe === 'Guerreiro' ? '🗡️' : 
                        inimigo.classe === 'Mago' ? '🔮' : '🏹';
    const inimigoIconEl = document.getElementById('inimigo-icon');
    if (inimigoIconEl) inimigoIconEl.textContent = inimigoIcon;

    atualizarBarraVida('inimigo', inimigo);
    
    const inimigoManaContainer = document.querySelector('#inimigo-mana-text')?.parentElement;
    if (inimigo instanceof Mago || inimigo instanceof Arqueiro) {
        inimigoManaContainer?.classList.remove('hidden');
        atualizarBarraMana('inimigo', inimigo);
    } else {
        inimigoManaContainer?.classList.add('hidden');
    }
}

function atualizarBarraVida(tipo: string, personagem: Personagem): void {
    const porcentagem = (personagem.vida / personagem.vidamaxima) * 100;
    const barraEl = document.getElementById(`${tipo}-vida-bar`);
    const textoEl = document.getElementById(`${tipo}-vida-text`);
    
    if (barraEl) barraEl.style.width = `${porcentagem}%`;
    if (textoEl) textoEl.textContent = `${Math.round(personagem.vida)}/${personagem.vidamaxima}`;
}

function atualizarBarraMana(tipo: string, personagem: Mago | Arqueiro): void {
    const porcentagem = (personagem.mana / personagem.manaMaxima) * 100;
    const barraEl = document.getElementById(`${tipo}-mana-bar`);
    const textoEl = document.getElementById(`${tipo}-mana-text`);
    
    if (barraEl) barraEl.style.width = `${porcentagem}%`;
    if (textoEl) textoEl.textContent = `${Math.round(personagem.mana)}/${personagem.manaMaxima}`;
}

function atualizarInventario(jogador: Personagem): void {
    const inventarioDiv = document.getElementById('jogador-inventario');
    if (!inventarioDiv) return;

    inventarioDiv.innerHTML = '';

    if (jogador.inventario.length === 0) {
        inventarioDiv.innerHTML = '<small>Vazio</small>';
        return;
    }

    jogador.inventario.forEach((item) => {
        const badge = document.createElement('span');
        badge.className = 'item-badge';
        badge.textContent = item.nome;
        badge.title = item.descricao;
        inventarioDiv.appendChild(badge);
    });
}

function addLog(mensagem: string, tipo: string = 'normal'): void {
    const logMensagens = document.getElementById('log-mensagens');
    if (!logMensagens) return;

    const p = document.createElement('p');
    p.textContent = mensagem;
    if (tipo !== 'normal') {
        p.classList.add(tipo);
    }
    logMensagens.appendChild(p);
    logMensagens.scrollTop = logMensagens.scrollHeight;
}

function ataqueBasico(): void {
    if (!batalhaAtual || batalhaAtual.turno !== 'jogador') return;

    const { jogador, inimigo } = batalhaAtual;

    try {
        jogador.atacar(inimigo);
        addLog(`${jogador.nome} atacou ${inimigo.nome}!`);

        if (!inimigo.estarVivo()) {
            addLog(`${inimigo.nome} foi derrotado!`, 'especial');
            finalizarBatalha(true);
            return;
        } else {
            addLog(`${inimigo.nome} agora tem ${Math.round(inimigo.vida)} de vida.`);
        }

        atualizarInterfaceBatalha();
        
        setTimeout(() => {
            turnoInimigo();
        }, 1000);
    } catch (error) {
        if (error instanceof PersonagemMortoError) {
            addLog(`❌ ${error.message}`);
        }
    }
}

function usarHabilidadeEspecial(): void {
    if (!batalhaAtual || batalhaAtual.turno !== 'jogador') return;

    const { jogador, inimigo } = batalhaAtual;

    try {
        if (jogador instanceof Guerreiro) {
            jogador.golpeDevastador(inimigo);
            addLog(`${jogador.nome} usou Golpe Devastador!`, 'especial');

            if (!inimigo.estarVivo()) {
                addLog(`${inimigo.nome} foi derrotado!`, 'especial');
                finalizarBatalha(true);
                return;
            }

            atualizarInterfaceBatalha();
            setTimeout(() => turnoInimigo(), 1000);

        } else if (jogador instanceof Mago) {
            document.getElementById('modal-habilidade-mago')?.classList.remove('hidden');

        } else if (jogador instanceof Arqueiro) {
            jogador.flechaPrecisa(inimigo);
            addLog(`${jogador.nome} usou Flecha Precisa!`, 'especial');

            if (!inimigo.estarVivo()) {
                addLog(`${inimigo.nome} foi derrotado!`, 'especial');
                finalizarBatalha(true);
                return;
            }

            atualizarInterfaceBatalha();
            setTimeout(() => turnoInimigo(), 1000);
        }
    } catch (error) {
        if (error instanceof ManaInsuficienteError) {
            addLog(`❌ ${error.message}`);
            addLog(`Usando ataque básico em vez disso.`);
            setTimeout(() => ataqueBasico(), 500);
        } else if (error instanceof PersonagemMortoError) {
            addLog(`❌ ${error.message}`);
        }
    }
}

function usarBolaFogo(): void {
    if (!batalhaAtual) return;
    const { jogador, inimigo } = batalhaAtual;

    if (!(jogador instanceof Mago)) return;

    try {
        jogador.bolaDeFogo(inimigo);
        addLog(`${jogador.nome} lançou Bola de Fogo! 🔥`, 'especial');

        if (!inimigo.estarVivo()) {
            addLog(`${inimigo.nome} foi derrotado!`, 'especial');
            finalizarBatalha(true);
            return;
        }

        atualizarInterfaceBatalha();
        setTimeout(() => turnoInimigo(), 1000);

    } catch (error) {
        if (error instanceof ManaInsuficienteError) {
            addLog(`❌ ${error.message}`);
            addLog(`Usando ataque básico em vez disso.`);
            setTimeout(() => ataqueBasico(), 500);
        }
    }
}

function meditar(): void {
    if (!batalhaAtual) return;
    const { jogador } = batalhaAtual;

    if (!(jogador instanceof Mago)) return;

    jogador.meditar();
    addLog(`${jogador.nome} meditou e recuperou mana! 🧘`, 'cura');

    atualizarInterfaceBatalha();
    setTimeout(() => turnoInimigo(), 1000);
}

function abrirModalItem(): void {
    if (!batalhaAtual || batalhaAtual.turno !== 'jogador') return;

    const { jogador } = batalhaAtual;

    if (jogador.inventario.length === 0) {
        addLog('❌ Inventário vazio!');
        return;
    }

    const modal = document.getElementById('modal-item');
    const modalInventario = document.getElementById('modal-inventario');

    if (!modal || !modalInventario) return;

    modalInventario.innerHTML = '';

    jogador.inventario.forEach((item, index) => {
        const opcao = document.createElement('div');
        opcao.className = 'item-opcao';
        opcao.innerHTML = `
            <div>
                <strong>${item.nome}</strong>
                <br>
                <small>${item.descricao}</small>
            </div>
        `;
        opcao.addEventListener('click', () => {
            usarItem(index);
            modal.classList.add('hidden');
        });
        modalInventario.appendChild(opcao);
    });

    modal.classList.remove('hidden');
}

function usarItem(indice: number): void {
    if (!batalhaAtual) return;
    const { jogador } = batalhaAtual;

    try {
        jogador.usarItem(indice);
        addLog(`${jogador.nome} usou um item!`, 'cura');

        atualizarInterfaceBatalha();
        setTimeout(() => turnoInimigo(), 1000);

    } catch (error) {
        if (error instanceof Error) {
            addLog(`❌ ${error.message}`);
        }
    }
}

function turnoInimigo(): void {
    if (!batalhaAtual) return;

    batalhaAtual.turno = 'inimigo';
    const { jogador, inimigo } = batalhaAtual;

    addLog(`É o turno de ${inimigo.nome}!`);

    // IA com decisões mais variadas e estratégicas
    const vidaPercentual = inimigo.vida / inimigo.vidamaxima;
    let usarItem = false;
    let usarHabilidade = false;

    // Decidir se usa item (se vida baixa e tem poção)
    if (vidaPercentual < 0.3 && inimigo.inventario.length > 0) {
        const temPocaoCura = inimigo.inventario.some(item => item instanceof Itens);
        if (temPocaoCura && Math.random() < 0.6) { // 60% de chance de usar
            usarItem = true;
        }
    }

    // Decidir se usa habilidade (chance maior quando tem mana/recurso)
    if (!usarItem) {
        if (inimigo instanceof Guerreiro) {
            usarHabilidade = Math.random() < 0.4; // 40% de usar habilidade
        } else if (inimigo instanceof Mago) {
            if (inimigo.mana < 30) {
                usarHabilidade = Math.random() < 0.7; // 70% de meditar se mana baixa
            } else {
                usarHabilidade = Math.random() < 0.5; // 50% de usar bola de fogo
            }
        } else if (inimigo instanceof Arqueiro) {
            usarHabilidade = inimigo.mana >= 20 && Math.random() < 0.45; // 45% se tiver mana
        }
    }

    try {
        // Usar item se decidido
        if (usarItem) {
            const indicePocao = inimigo.inventario.findIndex(item => item instanceof Itens);
            if (indicePocao >= 0) {
                inimigo.usarItem(indicePocao);
                addLog(`${inimigo.nome} usou uma poção de cura!`, 'cura');
            }
        }
        // Usar habilidade se decidido
        else if (usarHabilidade) {
            if (inimigo instanceof Guerreiro) {
                inimigo.golpeDevastador(jogador);
                addLog(`${inimigo.nome} usou Golpe Devastador!`, 'especial');
            } else if (inimigo instanceof Mago) {
                if (inimigo.mana >= 30 && Math.random() < 0.75) { // 75% ataque, 25% meditar
                    inimigo.bolaDeFogo(jogador);
                    addLog(`${inimigo.nome} lançou Bola de Fogo! 🔥`, 'especial');
                } else {
                    inimigo.meditar();
                    addLog(`${inimigo.nome} meditou e recuperou mana! 🧘`, 'cura');
                }
            } else if (inimigo instanceof Arqueiro) {
                if (inimigo.mana >= 20) {
                    inimigo.flechaPrecisa(jogador);
                    addLog(`${inimigo.nome} usou Flecha Precisa!`, 'especial');
                } else {
                    inimigo.atacar(jogador);
                    addLog(`${inimigo.nome} atacou!`);
                }
            }
        }
        // Ataque básico
        else {
            inimigo.atacar(jogador);
            addLog(`${inimigo.nome} atacou!`);
        }
    } catch (error) {
        if (error instanceof ManaInsuficienteError) {
            inimigo.atacar(jogador);
            addLog(`${inimigo.nome} atacou!`);
        }
    }

    if (!jogador.estarVivo()) {
        addLog(`${jogador.nome} foi derrotado!`, 'especial');
        finalizarBatalha(false);
        return;
    } else {
        addLog(`${jogador.nome} agora tem ${Math.round(jogador.vida)} de vida.`);
    }

    atualizarInterfaceBatalha();

    batalhaAtual.turno = 'jogador';
    addLog(`É o turno de ${jogador.nome}!`);
}

function finalizarBatalha(vitoria: boolean): void {
    if (!batalhaAtual) return;

    const modal = document.getElementById('modal-resultado');
    const titulo = document.getElementById('resultado-titulo');
    const mensagem = document.getElementById('resultado-mensagem');

    if (!modal || !titulo || !mensagem) return;

    if (vitoria) {
        titulo.textContent = '🎉 Vitória!';
        mensagem.textContent = `${batalhaAtual.jogador.nome} venceu a batalha contra ${batalhaAtual.inimigo.nome}!`;
    } else {
        titulo.textContent = '💀 Derrota';
        mensagem.textContent = `${batalhaAtual.jogador.nome} foi derrotado por ${batalhaAtual.inimigo.nome}!`;
    }

    modal.classList.remove('hidden');

    setTimeout(() => {
        modal.classList.add('hidden');
        sairDaBatalha();
    }, 3000);
}

function sairDaBatalha(): void {
    batalhaAtual = null;

    secaoBatalha.classList.add('hidden');
    document.getElementById('criar-personagem')?.classList.remove('hidden');
    document.getElementById('arena')?.classList.remove('hidden');

    atualizarListaLutadores();
}

// Inicializar
atualizarListaLutadores();
