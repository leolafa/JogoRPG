//Mensagem de erro  para quando é realizada a tentativa de uma ação em um personagem morto
export class PersonagemMortoError extends Error {
    constructor(mensagem: string='o personagem está morto') {
        super(mensagem);
        this.name = 'PersonagemMortoError';
    }
}

//Mensagem de erro para quando é realizada a tentativa de uma ação que requer mais mana do que o personagem possui
export class ManaInsuficienteError extends Error {
    constructor(mensagem: string='mana insuficiente para realizar a ação') {
        super(mensagem);
        this.name = 'ManaInsuficienteError';
    }
}

//Mensagem de erro para quando é realizada a tentativa de adicionar um item em um inventário cheio
export class InventarioCheioError extends Error {
    constructor(mensagem: string='o inventário está cheio') {
        super(mensagem);
        this.name = 'InventarioCheioError';
    }
}



