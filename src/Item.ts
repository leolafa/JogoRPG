import { Raridade } from "./Enum";
import {Personagem} from "./Personagem";

//Estrutura de um Item
export interface Item {
    nome: string;
    descricao: string;
    raridade: Raridade;
    
    //metodo para que o item cause efeito no personagem
    usar(personagem: Personagem): void;
}



