
const SUPABASE_URL = "COLOQUE_SUA_URL";
const SUPABASE_KEY = "COLOQUE_SUA_CHAVE_PUBLICA";

const supabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// Normalizar texto para facilitar o reconhecimento
function normalizar(texto) {
    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

// Mostrar mensagens no chat
function mostrarMensagem(texto, tipo) {
    const chat = document.getElementById("chat");

    const mensagem = document.createElement("div");
    mensagem.className = "mensagem " + tipo;
    mensagem.textContent = texto;

    chat.appendChild(mensagem);
    chat.scrollTop = chat.scrollHeight;
}

// Consultar produtos no Supabase
async function consultarProdutos() {
    const { data, error } = await supabase
        .from("produtos")
        .select("*");

    if (error) {
        console.error(error);
        return [];
    }

    return data;
}

// Identificar produto mencionado
function encontrarProduto(texto, produtos) {
    return produtos.find(produto =>
        texto.includes(normalizar(produto.nome))
    );
}

// Respostas do agente
async function responder(pergunta) {
    const texto = normalizar(pergunta);

    if (
        texto.includes("oi") ||
        texto.includes("ola") ||
        texto.includes("bom dia")
    ) {
        return "Olá! Seja bem-vindo à Constrular. Como posso ajudar?";
    }

    if (texto.includes("produto") || texto.includes("catalogo")) {
        const produtos = await consultarProdutos();

        if (!produtos.length) {
            return "Não temos produtos cadastrados no momento.";
        }

        return "Confira nossos produtos:\n" +
            produtos.map(p =>
                `${p.nome} - R$ ${Number(p.preco).toFixed(2)}`
            ).join("\n");
    }

    const produtos = await consultarProdutos();
    const produto = encontrarProduto(texto, produtos);

    if (produto) {
        if (texto.includes("estoque") || texto.includes("disponivel")) {
            return `Temos ${produto.estoque} unidades de ${produto.nome} em estoque.`;
        }

        return `${produto.nome} custa R$ ${Number(produto.preco).toFixed(2)}. Temos ${produto.estoque} unidades disponíveis.`;
    }

    if (texto.includes("entrega")) {
        return "Para informações sobre entrega e frete, consulte nossa equipe.";
    }

    if (texto.includes("pagamento")) {
        return "Consulte nossa equipe para conhecer as formas de pagamento.";
    }

    if (texto.includes("parede")) {
        return "Para construir uma parede, geralmente são necessários tijolos, cimento e areia. As quantidades dependem das dimensões da obra.";
    }

    if (texto.includes("pintar")) {
        return "Para pintura, recomendamos tinta, rolo, pincel e materiais de preparação da superfície.";
    }

    if (texto.includes("obrigado")) {
        return "Por nada! A Constrular agradece sua preferência!";
    }

    return "Desculpe, não entendi. Você pode perguntar sobre produtos, preços, estoque ou materiais para sua obra.";
}

// Enviar mensagem
async function enviarMensagem() {
    const campo = document.getElementById("mensagem");
    const pergunta = campo.value.trim();

    if (!pergunta) return;

    mostrarMensagem(pergunta, "usuario");
    campo.value = "";

    const resposta = await responder(pergunta);

    mostrarMensagem(resposta, "bot");
}

// Permitir enviar pelo Enter
document.getElementById("mensagem").addEventListener(
    "keydown",
    function(event) {
        if (event.key === "Enter") {
            enviarMensagem();
        }
    }
);
