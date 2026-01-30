import { Personagem } from "./Personagem.js";
import { ClassePersonagem } from "./Enum.js";
import { PersonagemMortoError , ManaInsuficienteError} from "./Error.js";

export class Mago extends Personagem{
    private _mana:number;
    private _manamaxima:number;

    constructor(nome:string){
        super(
            nome,
            ClassePersonagem.Mago,
            12, // ataque base
            4, // defesa
            80 // vida maxima
        );

        this._manamaxima= 100;
        this._mana = 100;
    }

    get mana():number{
        return this._mana;
    }

    set mana(valor:number){
        if (valor <0){
            this._mana=0;
        }
        else if (valor > this._manamaxima){
            this._mana= this._manamaxima;
        }
        else {
            this._mana = valor;
        }
    }

    get manaMaxima():number{
        return this._manamaxima;
    }


    //Habilidade especial: Bola de Fogo--> causa o triple do ataque base, consome 30 de mana

    public bolaDeFogo(alvo:Personagem): number{
        if (!this.estarVivo()) {
            throw new PersonagemMortoError(`${this.nome} está morto e não pode atacar.`);
        }

        if (!alvo.estarVivo()) {
            throw new PersonagemMortoError(`${alvo.nome} já está morto.`);
        }
        const custoMana=30;
        if (this.mana < custoMana){
            throw new ManaInsuficienteError(`${this.nome} não tem mana suficiente para usar Bola de Fogo.`);
        }
        this.mana -= custoMana;

        const dano= Math.max(1, (this.ataque * 3) - alvo.defesa);
        alvo.vida -= dano;

        console.log(`${this.nome} usou Bola de Fogo em ${alvo.nome}`);
        console.log(`Dano causado: ${dano}`);
        console.log(`Mana restante de ${this.nome}: ${this.mana}/${this.manaMaxima}`);
        return dano;
    }

    public meditar():void{
        if (!this.estarVivo()) {
            throw new PersonagemMortoError(`${this.nome} está morto e não pode meditar.`);
        }
        const manaAntes= this.mana;
        this.mana+=25
        const manaRecuperada= this.mana - manaAntes;

        console.log(`${this.nome} meditou e recuperou ${manaRecuperada} de mana. Mana atual: ${this.mana}/${this.manaMaxima}`);

    }

    public exibirStatus():void{
        console.log(`--- Status de ${this.nome} ---`);
        console.log(`Classe: ${this.classe}`);
        console.log(`Vida: ${this.vida}/${this.vidamaxima}`);
        console.log(`Mana: ${this.mana}/${this.manaMaxima}`);
        console.log(`Ataque: ${this.ataque}`);
        console.log(`Defesa: ${this.defesa}`);
        console.log(`Inventario: ${this.inventario.length}/5`);
        this.inventario.forEach((item, index) => {
            console.log(`  ${index + 1}. ${item}`);
        });
    }
}