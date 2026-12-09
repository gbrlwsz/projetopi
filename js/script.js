
// TEMA CLARO E ESCURO

const botaoTema = document.getElementById("tema");

if (localStorage.getItem("tema") === "true") {
    document.body.classList.add("tema-escuro");
}

if (botaoTema) {
    botaoTema.addEventListener("click", function() {

        document.body.classList.toggle("tema-escuro");

        const temaAtivo = document.body.classList.contains("tema-escuro");

        localStorage.setItem("tema", temaAtivo);
    });
}


// FILTRO DOS PRODUTOS

const filtroCategoria = document.getElementById("categoria");
const produtos = document.querySelectorAll(".produto");

if (filtroCategoria) {

    filtroCategoria.addEventListener("change", function() {

        produtos.forEach(function(produto) {

            if (filtroCategoria.value === "todos" ||
                produto.dataset.categoria === filtroCategoria.value) {

                produto.style.display = "block";

            } else {
                produto.style.display = "none";
            }

        });

    });

    const parametros = new URLSearchParams(window.location.search);
    const categoria = parametros.get("categoria");

    if (categoria) {
        filtroCategoria.value = categoria;
        filtroCategoria.dispatchEvent(new Event("change"));
    }
}


// CARRINHO

let produtoSelecionado = null;
let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];


// ORGANIZAR PRODUTOS REPETIDOS

let carrinhoOrganizado = [];

carrinho.forEach(function(produto) {

    let existente = carrinhoOrganizado.find(function(item) {
        return item.nome === produto.nome;
    });

    if (existente) {
        existente.quantidade += produto.quantidade || 1;
    } else {
        produto.quantidade = produto.quantidade || 1;
        carrinhoOrganizado.push(produto);
    }

});

carrinho = carrinhoOrganizado;
localStorage.setItem("carrinho", JSON.stringify(carrinho));


// SALVAR CARRINHO

function salvarCarrinho() {
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
    atualizarContador();
}


// CONTADOR DO CARRINHO

const quantidadeCarrinho = document.getElementById("quantidadeCarrinho");

function atualizarContador() {

    let quantidade = 0;

    carrinho.forEach(function(produto) {
        quantidade += produto.quantidade;
    });

    if (quantidadeCarrinho) {
        quantidadeCarrinho.textContent = quantidade;
    }
}

atualizarContador();


// DETALHES DO PRODUTO

const janelaDetalhes = document.getElementById("detalhesProduto");
const botaoFechar = document.getElementById("fecharDetalhes");
const botaoAdicionar = document.getElementById("adicionarCarrinho");

if (janelaDetalhes && botaoFechar) {

    document.querySelectorAll(".produto button").forEach(function(botao) {

        botao.addEventListener("click", function() {

            produtoSelecionado = botao.closest(".produto");

            document.getElementById("nomeDetalhes").textContent =
                produtoSelecionado.querySelector("h3").textContent;

            document.getElementById("precoDetalhes").textContent =
                produtoSelecionado.querySelector(".produto-info p").textContent;

            document.getElementById("imagemDetalhes").src =
                produtoSelecionado.querySelector("img").src;

            document.getElementById("descricaoDetalhes").textContent =
                produtoSelecionado.dataset.descricao;

            janelaDetalhes.showModal();

        });

    });

    botaoFechar.addEventListener("click", function() {
        janelaDetalhes.close();
    });
}


// ADICIONAR AO CARRINHO

if (botaoAdicionar) {

    botaoAdicionar.addEventListener("click", function() {

        if (produtoSelecionado) {

            let nome = produtoSelecionado.querySelector("h3").textContent;
            let preco = produtoSelecionado.querySelector(".produto-info p").textContent;
            let imagem = produtoSelecionado.querySelector("img").src;

            let existente = carrinho.find(function(item) {
                return item.nome === nome;
            });

            if (existente) {
                existente.quantidade++;
            } else {
                carrinho.push({
                    nome: nome,
                    preco: preco,
                    imagem: imagem,
                    quantidade: 1
                });
            }

            salvarCarrinho();
            console.log("Carrinho atualizado:", carrinho);
        }

    });
}


// MOSTRAR PRODUTOS NO CARRINHO

const listaCarrinho = document.getElementById("listaCarrinho");

if (listaCarrinho) {

    let total = 0;

    carrinho.forEach(function(produto, indice) {

        let valor = Number(
            produto.preco
                .replace("R$", "")
                .replace(/\s/g, "")
                .replace(/\./g, "")
                .replace(",", ".")
        );

        total += valor * produto.quantidade;

        let card = document.createElement("article");
        card.classList.add("item-carrinho");

        card.innerHTML = `
            <img src="${produto.imagem}" alt="${produto.nome}">

            <div>
                <h3>${produto.nome}</h3>
                <p>${produto.preco}</p>

                <div class="controle-quantidade">
                    <button class="diminuir">−</button>
                    <span>${produto.quantidade}</span>
                    <button class="aumentar">+</button>
                </div>

                <button class="remover-produto">Remover</button>
            </div>
        `;

        listaCarrinho.appendChild(card);

        // AUMENTAR QUANTIDADE

        card.querySelector(".aumentar").addEventListener("click", function() {

            produto.quantidade++;
            salvarCarrinho();
            location.reload();

        });

        // DIMINUIR QUANTIDADE

        card.querySelector(".diminuir").addEventListener("click", function() {

            if (produto.quantidade > 1) {
                produto.quantidade--;
            }

            salvarCarrinho();
            location.reload();

        });

        // REMOVER PRODUTO

        card.querySelector(".remover-produto").addEventListener("click", function() {

            carrinho.splice(indice, 1);
            salvarCarrinho();
            location.reload();

        });

    });

    if (carrinho.length === 0) {
        listaCarrinho.innerHTML = "<p>Seu carrinho está vazio.</p>";
    }

    document.getElementById("totalCarrinho").textContent =
        total.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

}


// ABRIR CARRINHO

const botaoAbrirCarrinho = document.getElementById("abrirCarrinho");

if (botaoAbrirCarrinho) {

    botaoAbrirCarrinho.addEventListener("click", function() {
        window.location.href = "carrinho.html";
    });

}


// FINALIZAR COMPRA

const botaoFinalizar = document.getElementById("finalizarCompra");

const dialogEndereco = document.getElementById("dialogEndereco");
const formEndereco = document.getElementById("formEndereco");
const cancelarEndereco = document.getElementById("cancelarEndereco");

const dialogPagamento = document.getElementById("dialogPagamento");
const pagamentoSim = document.getElementById("pagamentoSim");
const pagamentoNao = document.getElementById("pagamentoNao");

if (botaoFinalizar && dialogEndereco && dialogPagamento) {

    botaoFinalizar.addEventListener("click", function() {

        if (carrinho.length === 0) {
            alert("Seu carrinho está vazio!");
        } else {
            dialogEndereco.showModal();
        }

    });

    // CANCELAR ENDEREÇO

    cancelarEndereco.addEventListener("click", function() {
        dialogEndereco.close();
    });

    // CONTINUAR PARA O PIX

    formEndereco.addEventListener("submit", function(evento) {

        evento.preventDefault();

        let total = document.getElementById("totalCarrinho").textContent;

        document.getElementById("totalPagamento").textContent = total;

        dialogEndereco.close();
        dialogPagamento.showModal();

    });

    // CONFIRMAR PAGAMENTO

    pagamentoSim.addEventListener("click", function() {

        alert("Pedido realizado com sucesso!");

        carrinho = [];
        salvarCarrinho();

        dialogPagamento.close();
        location.reload();

    });

    // CANCELAR PAGAMENTO

    pagamentoNao.addEventListener("click", function() {
        dialogPagamento.close();
    });

}