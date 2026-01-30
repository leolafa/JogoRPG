import { Personagem } from "./Personagem.js";
import { ClassePersonagem } from "./Enum.js";
import { PersonagemMortoError } from "./Error.js";
export class Arqueiro extends Personagem {
    constructor(nome) {
        super(nome, ClassePersonagem.Arqueiro, 15, // ataque base
        6, // defesa base
        100 // vida maxima
        );
        this._mana = 50;
        this._manaMaxima = 50;
    }
    get mana() {
        return this._mana;
    }
    set mana(valor) {
        if (valor < 0) {
            this._mana = 0;
        }
        else if (valor > this._manaMaxima) {
            this._mana = this._manaMaxima;
        }
        else {
            this._mana = valor;
        }
    }
    get manaMaxima() {
        return this._manaMaxima;
    }
    atacar(alvo) {
        if (!this.estarVivo()) {
            throw new PersonagemMortoError(`${this.nome} está morto e não pode atacar.`);
        }
        if (!alvo.estarVivo()) {
            throw new PersonagemMortoError(`${alvo.nome} já está morto.`);
        }
        const chanceCritico = Math.random();
        const danoCritico = chanceCritico < 0.3; //30% de chance de acerto critico
        let dano;
        if (danoCritico) {
            dano = Math.max(1, (this.ataque * 2) - alvo.defesa);
            console.log(`Ataque Crítico!`);
            console.log(`${this.nome} causou ${dano} de dano crítico em ${alvo.nome}.`);
            console.log(`Dano causado: ${dano}`);
        }
        else {
            dano = Math.max(1, this.ataque - alvo.defesa);
            console.log(`${this.nome} causou ${dano} de dano em ${alvo.nome}.`);
        }
        alvo.vida -= dano;
        return dano;
    }
    flechaPrecisa(alvo) {
        if (!this.estarVivo()) {
            throw new PersonagemMortoError(`${this.nome} está morto e não pode atacar.`);
        }
        if (!alvo.estarVivo()) {
            throw new PersonagemMortoError(`${alvo.nome} já está morto.`);
        }
        const custoMana = 15;
        if (this.mana < custoMana) {
            throw new Error(`${this.nome} não tem mana suficiente para usar Flecha Precisa.`);
        }
        this.mana -= custoMana;
        const dano = Math.max(1, (this.ataque * 2) - alvo.defesa);
        alvo.vida -= dano;
        console.log(`${this.nome} usou Flecha Precisa em ${alvo.nome}`);
        console.log(`Dano causado: ${dano}`);
        console.log(`Mana restante de ${this.nome}: ${this.mana}/${this.manaMaxima}`);
        return dano;
    }
    exibirStatus() {
        console.log(`--- Status de ${this.nome} ---`);
        console.log(`Classe: ${this.classe}`);
        console.log(`Vida: ${this.vida}/${this.vidamaxima}`);
        console.log(`Ataque: ${this.ataque}`);
        console.log(`Defesa: ${this.defesa}`);
        console.log(`Mana: ${this.mana}/${this.manaMaxima}`);
    }
}
