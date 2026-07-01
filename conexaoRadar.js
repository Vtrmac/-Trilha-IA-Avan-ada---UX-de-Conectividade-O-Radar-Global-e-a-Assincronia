/*
RELATÓRIO DE CONECTIVIDADE (Async/Await & UX)
Auditores: Vitor de Almeida marcelo

1. Por que é impossivel conectar um sistema na internet sem lidar com o "Assincronismo" (espera)? O que o "await" faz literalmente com a execução do codigo?
R: Pois a internet depende da distancia, cabos, satélites, oscilaçoes de sinal, tendo um tempo de resposta imprevisivel. Se fosse sincrono, o navegador travaria a tela do usuário até a resposta chegar. O "await" faz a execução da função específica pausando de forma inteligente, liberando a thread principal do JavaScript para continuar processando outras interações do usuário enquanto a resposta não chega.

2. O que acontece com a Experiencia do Usuário (UX) se não colocarmos uma mensagem de "Loading..." antes do fetch? 
R: O usuario sofre com a falta de feedback. poia o sistema parecera travado. Sem o "Loading...", o usuario tende a clicar repetidamente no mesmo botão duplicando o servidor, ou simplesmente abandona a aplicação por achar que ela não funciona.

3. Para que serve o bloco 'finally' em uma requisição de internet? Por que ele é o lugar perfeito para esconder a animaçao/texto de "Loading"?
R: O bloco 'finally' serve para executar um trecho de codigo obrigatoriamente, independentemente de a requisiçao ter dado try ou errado catch. Ele é o lugar perfeito para colcocar o "Loading" porque garante que a animação de espera suma, evitando que o usuário fique com uma tela de carregamento infinita caso a internet caia.
=========================================================
*/

// SISTEMA DE CONEXÃO COM RADAR - ESCRITO PELO DEV JÚNIOR
// Problemas: Não há tratamento de espera (Loading), nem tratamento de erro (Offline).

class Voo {
    constructor(codigo, destino) {
        this.codigo = codigo;
        this.destino = destino;
    }
}

class RadarService {
    // A função da classe apenas busca e processa os dados
    async buscarVoosGlobais() {
        console.log("Iniciando busca no satélite...");
        
        let resposta = await fetch("https://api.exemplo-aeroporto.com/voos-hoje");
        
        if (!resposta.ok) {
            throw new Error("Falha na comunicação com o servidor.");
        }
        
        let dadosJson = await resposta.json();
        return dadosJson.map(dado => new Voo(dado.id, dado.cidade));
    }
}

// === SIMULAÇÃO DA INTERFACE (DOM) ===
let painelDOM = document.getElementById("telaPainel");
let radar = new RadarService();

// Nova função assíncrona para controlar o fluxo da Interface (UX)
async function atualizarPainel() {
    try {
        // 1. ESTADO DE LOADING: Avisa o passageiro ANTES do fetch
        painelDOM.innerHTML = `<p class="loading"> Buscando dados no satélite... Por favor, aguarde.</p>`;
        
        // 2. ESPERA ATIVA: Agora o código principal ESPERA o retorno da classe
        let listaPronta = await radar.buscarVoosGlobais();
        
        // 3. ESTADO DE SUCESSO: Dados renderizados com sucesso
        painelDOM.innerHTML = `<h3> Sucesso! Temos ${listaPronta.length} voos no radar.</h3>`;
        
    } catch (erro) {
        // 4. ESTADO DE ERRO: Captura falhas de internet, URL errada ou servido fora do ar
        console.error("Erro capturado:", erro);
        painelDOM.innerHTML = `<p class="erro"> Sistema temporariamente offline. Verifique sua conexão.</p>`;
        
    } finally {
        // 5. LIMPEZA/FINALIZAÇÃO: Executa SEMPRE (no sucesso ou no erro)
        console.log("Tentativa de conexão finalizada.");
        // Se você quisesse sumir com um spinner/loading específico, faria aqui. 
        // Como o innerHTML foi sobrescrito no try ou no catch, o texto de loading já sumiu da tela!
    }
}

// Executa o fluxo correto do painel
atualizarPainel();