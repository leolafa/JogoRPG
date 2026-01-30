import { ClassePersonagem } from "./Enum.js";
import { Item } from "./Item.js";
import { PersonagemMortoError, InventarioCheioError } from "./Error.js";

export abstract class Personagem {
    public nome: string;
    public classe: ClassePersonagem;
    public ataque: number;
    public defesa: number;



    private _vida: number;
    private _vidaMaxima: number;
    private _inventario: Item[];
    private _capacidadeInventario: number=5;

    constructor(
        nome: string,
        classe: ClassePersonagem,
        ataque: number,
        defesa: number,
        vidaMaxima: number
    ) {
        this.nome = nome;
        this.classe = classe;
        this.ataque = ataque;
        this.defesa = defesa;
        // Vida total = defesa + vidaMaxima
        this._vidaMaxima = defesa + vidaMaxima;
        this._vida = this._vidaMaxima;
        this._inventario = [];
    }

    get vida(): number{
        return this._vida;
    }

    set vida(valor:number){
        if (valor < 0) {
            this._vida = 0;
        } else if (valor > this._vidaMaxima) {
            this._vida = this._vidaMaxima;
        } else{
            this._vida = valor;
        }
        
    }

    get vidamaxima(): number{
        return this._vidaMaxima;
    }

    get inventario(): Item[]{
        return [...this._inventario];
    }

    //verifica se o personagem está vivo
    public estarVivo(): boolean{
        return this._vida > 0;
    }

    // ataque outro personagem
    public atacar(alvo:Personagem):number{
        if (!this.estarVivo()) {
            throw new PersonagemMortoError(`${this.nome} está morto e não pode atacar.`);
        }
        if (!alvo.estarVivo()) {
            throw new PersonagemMortoError(`${alvo.nome} já está morto.`);
        }
        
        const danoCausado= Math.max(1, this.ataque - alvo.defesa);
        alvo.vida -= danoCausado;
        console.log(`${this.nome} atacou ${alvo.nome} causando ${danoCausado} de dano.`);
        return danoCausado;
    }

    public curar(quantidade:number):void{
        if (!this.estarVivo()) {
            throw new PersonagemMortoError(`${this.nome} está morto e não pode ser curado.`);
        }
        const vidaAntes= this.vida;
        this.vida += quantidade;
        const vidaCurada= this.vida - vidaAntes;
        console.log(`${this.nome} foi curado em ${vidaCurada} pontos de vida.`);
    }

    public adicionarItem(item:Item):void{
        if (this.inventario.length >= this._capacidadeInventario) {
            throw new InventarioCheioError(`${this.nome} não pode carregar mais itens.`);
        }
        this._inventario.push(item);
        console.log(`${item.nome} foi adicionado ao inventário de ${this.nome}.`);
    }

    public usarItem(indice:number):void{
        if(!this.estarVivo()){
            throw new PersonagemMortoError(`${this.nome} está morto e não pode usar itens.`);
        }
        if (indice < 0 || indice >= this._inventario.length) {
            console.log(`Índice inválido. ${this.nome} não possui um item nessa posição.`);
            return;
        }
        const item= this._inventario[indice];
        item.usar(this)
        //remocao do item usado
        this._inventario.splice(indice, 1);
        console.log(`${item.nome} foi usado por ${this.nome} e removido do inventário.`);
    }

    //exibicao no console

    public exibirStatus():void{
        const barra = "═".repeat(50);
        const statusVida = this.estarVivo() ? "\x1b[32m●\x1b[0m VIVO" : "\x1b[31m●\x1b[0m MORTO";
        const porcentagemVida = Math.round((this._vida / this._vidaMaxima) * 100);
        
        // Barra de vida visual
        const barraVidaTotal = 20;
        const barraVidaPreenchida = Math.round((this._vida / this._vidaMaxima) * barraVidaTotal);
        const corVida = porcentagemVida > 60 ? "\x1b[32m" : porcentagemVida > 30 ? "\x1b[33m" : "\x1b[31m";
        const barraVida = `${corVida}${"█".repeat(barraVidaPreenchida)}${"\x1b[90m"}${"░".repeat(barraVidaTotal - barraVidaPreenchida)}\x1b[0m`;

        console.log(`\n\x1b[36m╔${barra}╗\x1b[0m`);
        console.log(`\x1b[36m║\x1b[0m \x1b[1m${this.nome.toUpperCase()}\x1b[0m ${statusVida}`);
        console.log(`\x1b[36m║${barra}║\x1b[0m`);
        console.log(`\x1b[36m║\x1b[0m \x1b[33m⚔ Classe:\x1b[0m ${this.classe}`);
        console.log(`\x1b[36m║\x1b[0m \x1b[31m❤ Vida:\x1b[0m   ${barraVida} ${this._vida}/${this._vidaMaxima} (${porcentagemVida}%)`);
        console.log(`\x1b[36m║\x1b[0m \x1b[91m⚔ Ataque:\x1b[0m ${this.ataque}`);
        console.log(`\x1b[36m║\x1b[0m \x1b[34m🛡 Defesa:\x1b[0m ${this.defesa}`);
        console.log(`\x1b[36m║${barra}║\x1b[0m`);
        console.log(`\x1b[36m║\x1b[0m \x1b[35m🎒 Inventário (${this._inventario.length}/${this._capacidadeInventario}):\x1b[0m`);
        
        if (this._inventario.length === 0) {
            console.log(`\x1b[36m║\x1b[0m    \x1b[90m(vazio)\x1b[0m`);
        } else {
            this._inventario.forEach((item, index) => {
                console.log(`\x1b[36m║\x1b[0m    ${index + 1}. ${item.nome}`);
            });
        }
        
        console.log(`\x1b[36m╚${barra}╝\x1b[0m\n`);
    }



}

    

    


    
