import { Personagem } from "./Personagem.js";  
import { PersonagemMortoError } from "./Error.js";
import { ClassePersonagem } from "./Enum.js";


export class Guerreiro extends Personagem {
    constructor(nome:string){
        super(
            nome,
            ClassePersonagem.Guerreiro,
            18, //ataque
            8, //defesa
            150 //vida maxima
        );

    }

    public golpeDevastador(alvo:Personagem): number{
        if (!this.estarVivo()) {
            throw new PersonagemMortoError(`${this.nome} está morto e não pode atacar.`);
        }
        if (!alvo.estarVivo()) {
            throw new PersonagemMortoError(`${alvo.nome} já está morto.`);
        }

        const danoBase= Math.max(1, (this.ataque * 2) - alvo.defesa);
        alvo.vida -= danoBase;

        console.log(`${this.nome} usou Golpe Devastador em ${alvo.nome}`);
        console.log(`Dano causado: ${danoBase}`);

        if (alvo.vida <= 0) {
            alvo.vida = 0;
            console.log(`${alvo.nome} foi derrotado!`);
        } else {
            console.log(`${alvo.nome} agora tem ${alvo.vida} de vida restante.`);
        }
        return danoBase;
    }
}