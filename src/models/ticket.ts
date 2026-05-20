// Interface que define a estrutura de um Ticket de suporte.
// Representa um pedido de ajuda enviado por um utilizador.
export interface Ticket {
  _id?: string;          // ID único gerado pelo MongoDB (opcional antes de guardar)
  nome: string;          // Nome do utilizador que abriu o ticket
  mensagem: string;      // Conteúdo da mensagem / descrição do problema
  dataCriacao?: Date;    // Data de criação do ticket (atribuída pelo servidor)
  status: string;        // Estado atual: "pendente", "resolvido", etc.
  resposta?: {           // Resposta do administrador (opcional, só existe se respondido)
    texto: string;           // Texto da resposta
    respondidoPor: string;   // Nome/ID do admin que respondeu
    dataResposta?: Date;     // Data em que a resposta foi dada
  };
}