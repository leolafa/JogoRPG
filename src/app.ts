import { Guerreiro } from "./Guerreiro";
import { Mago } from "./Mago";
import { Arqueiro } from "./Arqueiro";
import { Personagem } from "./Personagem";
import { Raridade } from "./Enum";
import { Item } from "./Item";
import { Itens, PocaoMana } from "./itens";
import { PersonagemMortoError, InventarioCheioError, ManaInsuficienteError } from "./Error";
import { Arena } from "./Arena";
import * as readline from 'readline'

const rl= readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function perguntarQuestao(questao: string): Promise<string> {
    return new Promise (resolve=> rl.question(questao, resolve));
}
function limparTela(): void {
    console.clear();
}

async function pausar(): Promise<void> {
    await perguntarQuestao('Pressione Enter para continuar...');
}

async function exibirMenuLuta(personagem: Personagem): Promise<string> {
    console.log("=== Jogo de RPG ===");
    console.log('1. Ataque basico');
    console.log('2. Habilidade especial');
    console.log('3. Usar item');
    console.log('4. Ver status');
    console.log('5. Sair da luta');
    const escolha= await perguntarQuestao('Escolha uma ação: ');
    return escolha.trim();

}

async function usarHabilidadeEspecial(jogador: Personagem, inimigo: Personagem, isIA: boolean = false): Promise<boolean>{
    try{
        if (jogador instanceof Guerreiro){
            jogador.golpeDevastador(inimigo);
            return true;
        } else if (jogador instanceof Mago){
            let opcao: string;
            
            if (isIA) {
                // IA escolhe aleatoriamente entre Bola de Fogo e Meditar
                opcao = Math.random() < 0.7 ? '1' : '2'; // 70% chance de atacar, 30% de meditar
                console.log(`${jogador.nome} decidiu usar ${opcao === '1' ? 'Bola de Fogo' : 'Meditar'}!`);
            } else {
                // Jogador escolhe
                opcao = await perguntarQuestao('Usar Bola de Fogo (1) ou Meditar (2)? ');
            }
            
            if (opcao==='1'){
                jogador.bolaDeFogo(inimigo);
                return true;
            } else if (opcao==='2'){
                jogador.meditar();
                return false;
            } else{
                console.log('Opção inválida.');
                return false;
            }
        } else if (jogador instanceof Arqueiro){
            jogador.flechaPrecisa(inimigo);
            return true;
        }
        return false;
    } catch (error) {
        if (error instanceof ManaInsuficienteError){
            console.log(error.message);
            console.log("Usando ataque básico em vez disso.");
            jogador.atacar(inimigo);
            return true;
        }
        throw error;
    }

} 

async function usarItemInventario(personagem:Personagem): Promise<void>{
    if(personagem.inventario.length===0){
        console.log("Inventário vazio.");
        return;
    }

    console.log("╔═══════════════════════════════╗");
    console.log("║       📦 INVENTÁRIO 📦       ║");
    console.log("╚═══════════════════════════════╝\n");

    personagem.inventario.forEach((item, index) => {
        console.log(`${index + 1}. ${item.nome} (Raridade: ${item.descricao})`);
    });


    const escolha= await perguntarQuestao('Escolha o número do item que deseja usar (ou 0 para cancelar): ');
    const indice= parseInt(escolha) - 1;

    if (indice>=0 && indice < personagem.inventario.length){
        personagem.usarItem(indice);
    }else if (escolha !== '0'){
        console.log("Índice inválido.");
    }
}

async function acaoInimigoAutomatica(inimigo: Personagem, jogador: Personagem): Promise<boolean> {
    // IA simples para o inimigo escolher ações aleatoriamente
    const acoes = [1, 2]; // 1 = ataque básico, 2 = habilidade especial
    const acaoEscolhida = acoes[Math.floor(Math.random() * acoes.length)];
    
    console.log(`🤖 ${inimigo.nome} está pensando...`);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Pausa de 1 segundo
    
    try {
        if (acaoEscolhida === 1) {
            console.log(`${inimigo.nome} escolheu usar Ataque Básico!`);
            inimigo.atacar(jogador);
            return true;
        } else {
            console.log(`${inimigo.nome} escolheu usar Habilidade Especial!`);
            return await usarHabilidadeEspecial(inimigo, jogador, true);
        }
    } catch (error) {
        if (error instanceof ManaInsuficienteError) {
            console.log(error.message);
            console.log("Usando ataque básico em vez disso.");
            inimigo.atacar(jogador);
            return true;
        }
        throw error;
    }
}

async function batalharTurnos(lutador1:Personagem, lutador2:Personagem): Promise<void>{
    console.log("\n⚔️  ════════════════════════════  ⚔️");
    console.log("      🔥 INÍCIO DA BATALHA! 🔥      ");
    console.log("⚔️  ════════════════════════════  ⚔️\n");
    console.log(`${lutador1.nome} (${lutador1.classe}) vs ${lutador2.nome} (${lutador2.classe})\n`);

    await pausar();
    let rodada=1;
    let atacante= lutador1;
    let defensor= lutador2;
    const heroi = lutador1; // O jogador é sempre o lutador1
    const inimigo = lutador2; // O inimigo é sempre o lutador2

    while(lutador1.estarVivo() && lutador2.estarVivo()){
        limparTela();
        console.log(`\n--- Rodada ${rodada} ---`);
        console.log(`É a vez de ${atacante.nome} (${atacante.classe})`);

        // Exibir status de ambos os lutadores
        console.log(`\n📊 Status da Batalha:`);
        console.log(`${lutador1.nome} - Vida: ${lutador1.vida}/${lutador1.vidamaxima}${lutador1 instanceof Mago || lutador1 instanceof Arqueiro ? ` | Mana: ${lutador1.mana}/${lutador1.manaMaxima}` : ''}`);
        console.log(`${lutador2.nome} - Vida: ${lutador2.vida}/${lutador2.vidamaxima}${lutador2 instanceof Mago || lutador2 instanceof Arqueiro ? ` | Mana: ${lutador2.mana}/${lutador2.manaMaxima}` : ''}`);
        console.log();

        try{
            let turnoExecutado= false;

            // Verificar se é o turno do jogador ou do inimigo
            if (atacante === heroi) {
                // Turno do jogador - pedir input
                const escolha= await exibirMenuLuta(atacante);

                switch(escolha){
                    case '1':
                        atacante.atacar(defensor);
                        turnoExecutado= true;
                        break;
                    case '2':
                        turnoExecutado= await usarHabilidadeEspecial(atacante, defensor);
                        break;
                    case '3':
                        await usarItemInventario(atacante);
                        turnoExecutado= false;
                        break;        
                    case '4':
                        atacante.exibirStatus();
                        defensor.exibirStatus();
                        turnoExecutado= false;
                        break;
                    case '5':
                        console.log(`${atacante.nome} escolheu sair da luta!`);
                        console.log(`${defensor.nome} é declarado vencedor por W.O.!`);
                        return;        
                    default:
                        console.log("Opção inválida. Tente novamente.");
                        turnoExecutado= false;
                        break;
                }
            } else {
                // Turno do inimigo - ação automática
                turnoExecutado = await acaoInimigoAutomatica(atacante, defensor);
            }

            if (!defensor.estarVivo()){
                console.log(`\n💀 ${defensor.nome} foi derrotado! ${atacante.nome} é o vencedor! 💀`);
                break;
            }
            if (turnoExecutado){
                [atacante, defensor]= [defensor, atacante];
                rodada++;
            }    
            await pausar();
        } catch (error) {
            if (error instanceof PersonagemMortoError){
                console.log(error.message);
                break;
            }
        }

    }
    console.log("\n🏆 FIM DA BATALHA! 🏆");
    lutador1.exibirStatus();
    lutador2.exibirStatus();


}

async function main(): Promise<void>{
    try{
        limparTela();
        console.log("╔══════════════════════════════════════╗");
        console.log("║                                      ║");
        console.log("║       ⚔️  ODISSEIA FINAL  ⚔️        ║");
        console.log("║                                      ║");
        console.log("╚══════════════════════════════════════╝\n");

        await pausar();

        // Criação do herói do jogador
        console.log("\n--- Criação do Herói ---\n");
        const nomeHeroi = await perguntarQuestao("Digite o nome do seu herói: ");
        const nomeHeroiFinal = nomeHeroi.trim() || "Herói";

        console.log("\nEscolha a classe do seu herói:");
        console.log("1. ⚔️  Guerreiro - Força brutal e resistência");
        console.log("2. 🔮 Mago - Magia poderosa e habilidades arcanas");
        console.log("3. 🏹 Arqueiro - Precisão e agilidade mortal");
        
        const escolhaClasse = await perguntarQuestao("Digite o número da classe: ");
        
        let heroi: Personagem;
        
        switch(escolhaClasse.trim()) {
            case '1':
                heroi = new Guerreiro(nomeHeroiFinal);
                console.log(`\n⚔️  ${nomeHeroiFinal}, o Guerreiro, está pronto para a batalha!`);
                break;
            case '2':
                heroi = new Mago(nomeHeroiFinal);
                console.log(`\n🔮 ${nomeHeroiFinal}, o Mago, domina as artes arcanas!`);
                break;
            case '3':
                heroi = new Arqueiro(nomeHeroiFinal);
                console.log(`\n🏹 ${nomeHeroiFinal}, o Arqueiro, nunca erra o alvo!`);
                break;
            default:
                console.log("Classe inválida! Criando um Guerreiro por padrão...");
                heroi = new Guerreiro(nomeHeroiFinal);
                break;
        }

        await pausar();
        

        limparTela();

        // Criação do inimigo
        console.log("\n--- Criação do Inimigo ---\n");
        const nomeInimigo = await perguntarQuestao("Digite o nome do inimigo: ");
        const nomeInimigoFinal = nomeInimigo.trim() || "Inimigo";
        
        // Escolha aleatória da classe do inimigo
        const classeAleatoria = Math.floor(Math.random() * 3) + 1;
        let inimigo: Personagem;
        
        switch(classeAleatoria) {
            case 1:
                inimigo = new Guerreiro(nomeInimigoFinal);
                console.log(`\n⚔️  ${nomeInimigoFinal}, o Guerreiro, surgiu para o combate!`);
                break;
            case 2:
                inimigo = new Mago(nomeInimigoFinal);
                console.log(`\n🔮 ${nomeInimigoFinal}, o Mago, apareceu com poderes arcanos!`);
                break;
            case 3:
                inimigo = new Arqueiro(nomeInimigoFinal);
                console.log(`\n🏹 ${nomeInimigoFinal}, o Arqueiro, está pronto para atirar!`);
                break;
            default:
                inimigo = new Guerreiro(nomeInimigoFinal);
                break;
        }

        await pausar();

        limparTela();

        // Adicionar itens apropriados baseado na classe do herói (limite: 5 itens)
        console.log("\n--- Preparando inventário inicial ---\n");
        
        if (heroi instanceof Guerreiro) {
            // Guerreiro: Foco em poções de cura
            heroi.adicionarItem(new Itens(Raridade.Comum));
            heroi.adicionarItem(new Itens(Raridade.Comum));
            heroi.adicionarItem(new Itens(Raridade.Raro));
            heroi.adicionarItem(new Itens(Raridade.Epico));
            console.log("Guerreiro equipado com poções de cura!");
        } else if (heroi instanceof Mago) {
            // Mago: Mix de poções de cura e mana
            heroi.adicionarItem(new Itens(Raridade.Comum));
            heroi.adicionarItem(new Itens(Raridade.Raro));
            heroi.adicionarItem(new PocaoMana(Raridade.Raro));
            heroi.adicionarItem(new PocaoMana(Raridade.Epico));
            console.log("Mago equipado com poções de cura e mana!");
        } else if (heroi instanceof Arqueiro) {
            // Arqueiro: Mix de poções de cura e mana
            heroi.adicionarItem(new Itens(Raridade.Comum));
            heroi.adicionarItem(new Itens(Raridade.Raro));
            heroi.adicionarItem(new PocaoMana(Raridade.Comum));
            heroi.adicionarItem(new PocaoMana(Raridade.Raro));
            console.log("Arqueiro equipado com poções de cura e mana!");
        }

        await pausar();



        //Criaando a arena
        limparTela();

        console.log("\n--- Bem-vindo à Arena de Batalha ---\n");
        const arena= new Arena();
        arena.adicionarLutador(heroi);
        arena.adicionarLutador(inimigo);

        arena.listarLutadores();
        await pausar();

        limparTela();
        await pausar();

        console.log("STATUS DETALHADO DOS LUTADORES:");
        heroi.exibirStatus();
        inimigo.exibirStatus();
        await pausar();


        limparTela();

        console.log("Tentando adicionar item em inventário cheio...");
        try{
            for (let i=0; i<10; i++){
                heroi.adicionarItem(new Itens(Raridade.Comum));
            }
        } catch (error) {
            console.log("Erro ao adicionar item: Inventário cheio.");
        }

        console.log("Tentando usar habilidade sem mana suficiente...");
        try{
            if (heroi instanceof Mago){
                heroi.mana=10; //Definindo mana baixa
                heroi.bolaDeFogo(inimigo);
            }
        } catch (error) {
            console.log("Erro ao usar habilidade: Mana insuficiente.");
            await pausar();
        }

        limparTela();

        //Início da batalha
        arena.listarLutadores();
        await pausar();

        limparTela();

        await batalharTurnos(heroi, inimigo);

        await pausar();

        console.log("\n╔══════════════════════════════════════╗");
        console.log("║         FIM DA ODISSEIA!            ║");
        console.log("╚══════════════════════════════════════╝\n");

    } catch (error) {
        console.error("\n⚠️  Ocorreu um erro durante o jogo:");
        console.error(error);
    } finally {
        rl.close();
    }
}

// Inicia o jogo
main().catch((error) => {
    console.error("Erro não tratado no jogo:");
    console.error(error);
    rl.close();
});



