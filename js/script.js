// TEMA CLARO E ESCURO

const botaoTema = document.getElementById("tema");

if (localStorage.getItem("tema") === "true") {
    document.body.classList.add("tema-escuro");
}

if (botaoTema) {
    botaoTema.addEventListener("click", function() {
        document.body.classList.toggle("tema-escuro");
        localStorage.setItem("tema", document.body.classList.contains("tema-escuro"));
    });
}


// FILTRO DE PRODUTOS

const filtro = document.getElementById("categoria");

if (filtro) {
    filtro.addEventListener("change", function() {
        document.querySelectorAll(".produto").forEach(function(produto) {
            produto.style.display = filtro.value === "todos" ||
                produto.dataset.categoria === filtro.value ? "block" : "none";
        });
    });

    const categoria = new URLSearchParams(location.search).get("categoria");

    if (categoria) {
        filtro.value = categoria;
        filtro.dispatchEvent(new Event("change"));
    }
}


// CARRINHO

let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
let selecionado = null;
let organizado = [];

carrinho.forEach(function(produto) {
    let repetido = organizado.find(function(item) {
        return item.nome === produto.nome;
    });

    if (repetido) {
        repetido.quantidade += produto.quantidade || 1;
    } else {
        produto.quantidade = produto.quantidade || 1;
        organizado.push(produto);
    }
});

carrinho = organizado;

function salvarCarrinho() {
    localStorage.setItem("carrinho", JSON.stringify(carrinho));

    let quantidade = 0;
    carrinho.forEach(function(produto) {
        quantidade += produto.quantidade;
    });

    const contador = document.getElementById("quantidadeCarrinho");
    if (contador) contador.textContent = quantidade;
}

salvarCarrinho();


// DETALHES E ADIÇÃO DE PRODUTOS

const detalhes = document.getElementById("detalhesProduto");

if (detalhes) {
    document.querySelectorAll(".produto button").forEach(function(botao) {
        botao.addEventListener("click", function() {
            selecionado = botao.closest(".produto");

            document.getElementById("nomeDetalhes").textContent =
                selecionado.querySelector("h3").textContent;

            document.getElementById("precoDetalhes").textContent =
                selecionado.querySelector(".produto-info p").textContent;

            document.getElementById("imagemDetalhes").src =
                selecionado.querySelector("img").src;

            document.getElementById("descricaoDetalhes").textContent =
                selecionado.dataset.descricao;

            detalhes.showModal();
        });
    });

    document.getElementById("fecharDetalhes").addEventListener("click", function() {
        detalhes.close();
    });

    document.getElementById("adicionarCarrinho").addEventListener("click", function() {
        if (!selecionado) return;

        const nome = selecionado.querySelector("h3").textContent;
        let repetido = carrinho.find(function(item) {
            return item.nome === nome;
        });

        if (repetido) {
            repetido.quantidade++;
        } else {
            carrinho.push({
                nome: nome,
                preco: selecionado.querySelector(".produto-info p").textContent,
                imagem: selecionado.querySelector("img").src,
                quantidade: 1
            });
        }

        salvarCarrinho();
    });
}


// MOSTRAR CARRINHO

const lista = document.getElementById("listaCarrinho");

if (lista) {
    let total = 0;

    carrinho.forEach(function(produto, indice) {
        let preco = Number(produto.preco.replace("R$", "")
            .replace(/\s/g, "").replace(/\./g, "").replace(",", "."));

        total += preco * produto.quantidade;

        let card = document.createElement("article");
        card.className = "item-carrinho";

        card.innerHTML = `
            <img src="${produto.imagem}" alt="${produto.nome}">
            <div>
                <h3>${produto.nome}</h3>
                <p>${produto.preco}</p>
                <div class="controle-quantidade">
                    <button class="diminuir">-</button>
                    <span>${produto.quantidade}</span>
                    <button class="aumentar">+</button>
                </div>
                <button class="remover-produto">Remover</button>
            </div>
        `;

        lista.appendChild(card);

        card.querySelector(".aumentar").addEventListener("click", function() {
            produto.quantidade++;
            salvarCarrinho();
            location.reload();
        });

        card.querySelector(".diminuir").addEventListener("click", function() {
            if (produto.quantidade > 1) produto.quantidade--;
            salvarCarrinho();
            location.reload();
        });

        card.querySelector(".remover-produto").addEventListener("click", function() {
            carrinho.splice(indice, 1);
            salvarCarrinho();
            location.reload();
        });
    });

    if (carrinho.length === 0) {
        lista.innerHTML = "<p>Seu carrinho está vazio.</p>";
    }

    document.getElementById("totalCarrinho").textContent =
        total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}


// ABRIR CARRINHO

const abrirCarrinho = document.getElementById("abrirCarrinho");

if (abrirCarrinho) {
    abrirCarrinho.addEventListener("click", function() {
        location.href = "carrinho.html";
    });
}


// ENDEREÇO E PIX

const finalizar = document.getElementById("finalizarCompra");
const endereco = document.getElementById("dialogEndereco");
const pagamento = document.getElementById("dialogPagamento");

if (finalizar && endereco && pagamento) {
    finalizar.addEventListener("click", function() {
        if (carrinho.length === 0) {
            alert("Seu carrinho está vazio!");
        } else {
            endereco.showModal();
        }
    });

    document.getElementById("cancelarEndereco").addEventListener("click", function() {
        endereco.close();
    });

    document.getElementById("formEndereco").addEventListener("submit", function(evento) {
        evento.preventDefault();
        document.getElementById("totalPagamento").textContent =
            document.getElementById("totalCarrinho").textContent;

        endereco.close();
        pagamento.showModal();
    });

    document.getElementById("pagamentoSim").addEventListener("click", function() {
        alert("Pedido realizado com sucesso!");
        carrinho = [];
        salvarCarrinho();
        pagamento.close();
        location.reload();
    });

    document.getElementById("pagamentoNao").addEventListener("click", function() {
        pagamento.close();
    });
}