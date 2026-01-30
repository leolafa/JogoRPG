import { ClassePersonagem } from "./Enum.js";
import { Item } from "./Item.js";
import { Personagem } from "./Personagem.js";
import { Guerreiro } from "./Guerreiro.js";
import { Mago } from "./Mago.js";
import { Arqueiro } from "./Arqueiro.js";
import { Raridade } from "./Enum.js";


export class Itens {
    public nome:string = "";
    public raridade:Raridade;
    public descricao:string = "";
    public quantidadeCura:number = 0;

    constructor(raridade:Raridade= Raridade.Comum){
        this.raridade= raridade;
        switch (raridade){
            case Raridade.Comum:
                this.nome="Poção de Cura Comum";
                this.quantidadeCura=20;
                break;
            case Raridade.Raro:
                this.nome="Poção de Cura Rara";
                this.quantidadeCura=50;
                break;
            case Raridade.Epico:
                this.nome="Poção de Cura Épica";
                this.quantidadeCura=75;
                break;
            case Raridade.Lendario:
                this.nome="Poção de Cura Lendária";
                this.quantidadeCura=100;
                break;            

        }
        this.descricao= `Restaura ${this.quantidadeCura} pontos de vida.`;



    }

    public usar(personagem:Personagem): void{
        personagem.curar(this.quantidadeCura);
    }
}    

export class PocaoMana implements Item {
    public nome:string = "";
    public descricao: string = "";
    public raridade: Raridade;
    private _quantidadeMana:number = 0;

    constructor(raridade:Raridade= Raridade.Comum){
        this.raridade= raridade;
        switch (raridade){
            case Raridade.Comum:
                this.nome="Poção de Mana Comum";
                this._quantidadeMana=20;
                break;
            case Raridade.Raro:
                this.nome="Poção de Mana Rara";
                this._quantidadeMana=50;
                break;
            case Raridade.Epico:
                this.nome="Poção de Mana Épica";
                this._quantidadeMana=75;
                break;
            case Raridade.Lendario:
                this.nome="Poção de Mana Lendária";
                this._quantidadeMana=100;
                break;            
        }
        this.descricao= `Restaura ${this._quantidadeMana} pontos de mana.`;
    }
    public usar(personagem:Personagem): void{
        if (personagem instanceof Mago || personagem instanceof Arqueiro){
            const manaAntes= personagem.mana;
            personagem.mana+= this._quantidadeMana;
            const manaRestaurada= personagem.mana - manaAntes;
            console.log(`${personagem.nome} restaurou ${manaRestaurada} pontos de mana.`);
        } else {
            console.log(`${personagem.nome} não pode usar poções de mana.`);
        }

    }
}
