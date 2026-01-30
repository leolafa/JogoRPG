import { Mago } from "./Mago.js";
import { Arqueiro } from "./Arqueiro.js";
import { Raridade } from "./Enum.js";
export class Itens {
    constructor(raridade = Raridade.Comum) {
        this.nome = "";
        this.descricao = "";
        this.quantidadeCura = 0;
        this.raridade = raridade;
        switch (raridade) {
            case Raridade.Comum:
                this.nome = "Poção de Cura Comum";
                this.quantidadeCura = 20;
                break;
            case Raridade.Raro:
                this.nome = "Poção de Cura Rara";
                this.quantidadeCura = 50;
                break;
            case Raridade.Epico:
                this.nome = "Poção de Cura Épica";
                this.quantidadeCura = 75;
                break;
            case Raridade.Lendario:
                this.nome = "Poção de Cura Lendária";
                this.quantidadeCura = 100;
                break;
        }
        this.descricao = `Restaura ${this.quantidadeCura} pontos de vida.`;
    }
    usar(personagem) {
        personagem.curar(this.quantidadeCura);
    }
}
export class PocaoMana {
    constructor(raridade = Raridade.Comum) {
        this.nome = "";
        this.descricao = "";
        this._quantidadeMana = 0;
        this.raridade = raridade;
        switch (raridade) {
            case Raridade.Comum:
                this.nome = "Poção de Mana Comum";
                this._quantidadeMana = 20;
                break;
            case Raridade.Raro:
                this.nome = "Poção de Mana Rara";
                this._quantidadeMana = 50;
                break;
            case Raridade.Epico:
                this.nome = "Poção de Mana Épica";
                this._quantidadeMana = 75;
                break;
            case Raridade.Lendario:
                this.nome = "Poção de Mana Lendária";
                this._quantidadeMana = 100;
                break;
        }
        this.descricao = `Restaura ${this._quantidadeMana} pontos de mana.`;
    }
    usar(personagem) {
        if (personagem instanceof Mago || personagem instanceof Arqueiro) {
            const manaAntes = personagem.mana;
            personagem.mana += this._quantidadeMana;
            const manaRestaurada = personagem.mana - manaAntes;
            console.log(`${personagem.nome} restaurou ${manaRestaurada} pontos de mana.`);
        }
        else {
            console.log(`${personagem.nome} não pode usar poções de mana.`);
        }
    }
}
