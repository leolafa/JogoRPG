import { Personagem } from "./Personagem.js"; 
import { PersonagemMortoError } from "./Error.js";


export class Arena{
    private lutadores: Personagem[];

    constructor(){
        this.lutadores = [];
    }

    public adicionarLutador(personagem: Personagem): void{
        const lutadorExistente= this.lutadores.find(lutador => lutador.nome === personagem.nome);
        if (lutadorExistente) {
            throw new Error(`O lutador com nome ${personagem.nome} já está na arena.`);
        }
        this.lutadores.push(personagem);
        console.log(`Lutador ${personagem.nome} adicionado à arena.`);
    }

    public listarLutadores(): void{
        console.log("Lutadores na Arena:");

        if (this.lutadores.length === 0) {
            console.log("Nenhum lutador na arena.");
            return;
        }

        this.lutadores.forEach((lutador, index) => {
            console.log(`${index + 1}. Nome: ${lutador.nome}, Classe: ${lutador.classe}, Vida: ${lutador.vida}/${lutador.vidamaxima}`);
        });    
        
    }

    public buscarLutador(nome:string):Personagem{
        const lutador= this.lutadores.find(lutador => lutador.nome === nome);
        if (!lutador){
            throw new Error(`Lutador com nome ${nome} não encontrado na arena.`);
        }
        return lutador;
    }

    public batalhar(nome1:string, nome2:string): void{
        console.log('Início da Batalha!');

        try{
            const lutador1= this.buscarLutador(nome1);
            const lutador2= this.buscarLutador(nome2);

            //verifica se sao lutadores diferetnes

            if (lutador1.nome === lutador2.nome) {
                throw new Error('Um lutador não pode batalhar contra si mesmo.');
            }

            //verifica se ambos estão vivos
            if (!lutador1.estarVivo()) {
                throw new PersonagemMortoError(`${lutador1.nome} está morto e não pode batalhar.`);
            }
            if (!lutador2.estarVivo()) {
                throw new PersonagemMortoError(`${lutador2.nome} está morto e não pode batalhar.`);
            }


            console.log(`Batalha entre ${lutador1.nome} e ${lutador2.nome} começou!`);
            console.log(`Status Inicial: ${lutador1.nome} (Vida: ${lutador1.vida}/${lutador1.vidamaxima}) vs ${lutador2.nome} (Vida: ${lutador2.vida}/${lutador2.vidamaxima})`);


            let rodada=1;
            let atacante= lutador1;
            let defensor= lutador2;

            while (lutador1.estarVivo() && lutador2.estarVivo()) {
                console.log(`\n-- Rodada ${rodada} --`);

                try{
                    //atacante ataca o defensor
                    atacante.atacar(defensor);

                    //verifica se o defensor morreu
                    if (!defensor.estarVivo()) {
                        console.log(`\n${defensor.nome} foi derrotado! ${atacante.nome} é o vencedor!`);
                        break;
                    }
                    // troca de papeis apos a rodada
                    [atacante, defensor] = [defensor, atacante];
                    rodada++;
                
                } catch (error) {
                    if (error instanceof PersonagemMortoError) {
                        console.log(error.message);
                        break;
                    }
                    throw error;
                }
            
                

        }
        //exibe status final
        const vencedor= lutador1.estarVivo() ? lutador1 : lutador2;
        console.log(`\nStatus Final: ${lutador1.nome} (Vida: ${lutador1.vida}/${lutador1.vidamaxima}) vs ${lutador2.nome} (Vida: ${lutador2.vida}/${lutador2.vidamaxima})`);
        console.log(`O vencedor é ${vencedor.nome}!`);
    } catch (error) {
        if (error instanceof Error) {
            console.log(`Erro na batalha: ${error.message}`);
        } else if (error instanceof PersonagemMortoError) {
            console.log(`Erro na batalha: ${error.message}`);
        } else {
            console.log('Erro desconhecido na batalha.');
        }
    }    

}

public get totalLutadores(): number{
    return this.lutadores.length;
}

}
