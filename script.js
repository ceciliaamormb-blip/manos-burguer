// ======================
// LOCAL STORAGE
// ======================

let produtos =
JSON.parse(localStorage.getItem("produtos")) || [];

let vendas =
JSON.parse(localStorage.getItem("vendas")) || [];

let pedido = [];

// ======================
// MENU
// ======================

function mostrarTela(id){

    document
    .querySelectorAll(".tela")
    .forEach(tela=>{
        tela.classList.add("escondido");
    });

    document
    .getElementById(id)
    .classList.remove("escondido");

    if(id === "vendas"){
        carregarCatalogo();
    }

    if(id === "dashboard"){
        atualizarDashboard();
    }

    if(id === "relatorios"){
        atualizarRelatorios();
    }

}

// ======================
// PRODUTOS
// ======================

function salvarProduto(){

    const id =
    document.getElementById("produtoId").value;

    const nome =
    document.getElementById("nomeProduto").value;

    const preco =
    parseFloat(
        document.getElementById("precoProduto").value
    );

    const categoria =
    document.getElementById("categoriaProduto").value;

    if(!nome || !preco){
        alert("Preencha todos os campos.");
        return;
    }

    if(id){

        const index =
        produtos.findIndex(
            p => p.id == id
        );

        produtos[index] = {
            id:Number(id),
            nome,
            preco,
            categoria
        };

    }else{

        produtos.push({
            id:Date.now(),
            nome,
            preco,
            categoria
        });

    }

    localStorage.setItem(
        "produtos",
        JSON.stringify(produtos)
    );

    limparFormulario();

    carregarProdutos();

}

function carregarProdutos(){

    const lista =
    document.getElementById(
        "listaProdutos"
    );

    lista.innerHTML = "";

    produtos.forEach(produto=>{

        lista.innerHTML += `
        <tr>

            <td>${produto.nome}</td>

            <td>${produto.categoria}</td>

            <td>
                R$ ${produto.preco.toFixed(2)}
            </td>

            <td class="acoes">

                <button
                class="btn-editar"
                onclick="editarProduto(${produto.id})">

                Editar

                </button>

                <button
                class="btn-excluir"
                onclick="excluirProduto(${produto.id})">

                Excluir

                </button>

            </td>

        </tr>
        `;

    });

}

function editarProduto(id){

    const produto =
    produtos.find(
        p => p.id === id
    );

    document.getElementById("produtoId").value =
    produto.id;

    document.getElementById("nomeProduto").value =
    produto.nome;

    document.getElementById("precoProduto").value =
    produto.preco;

    document.getElementById("categoriaProduto").value =
    produto.categoria;

}

function excluirProduto(id){

    if(!confirm("Excluir produto?"))
    return;

    produtos =
    produtos.filter(
        p => p.id !== id
    );

    localStorage.setItem(
        "produtos",
        JSON.stringify(produtos)
    );

    carregarProdutos();

}

function limparFormulario(){

    document.getElementById("produtoId").value = "";
    document.getElementById("nomeProduto").value = "";
    document.getElementById("precoProduto").value = "";

}

// ======================
// CATÁLOGO DE VENDAS
// ======================

function carregarCatalogo(){

    const catalogo =
    document.getElementById("catalogo");

    catalogo.innerHTML = "";

    produtos.forEach(produto=>{

        catalogo.innerHTML += `

        <div
        class="produto-card"
        onclick="adicionarPedido(${produto.id})">

            <h4>${produto.nome}</h4>

            <p>
            R$ ${produto.preco.toFixed(2)}
            </p>

        </div>

        `;

    });

}

function adicionarPedido(id){

    const produto =
    produtos.find(
        p => p.id === id
    );

    const existente =
    pedido.find(
        p => p.id === id
    );

    if(existente){

        existente.quantidade++;

    }else{

        pedido.push({
            ...produto,
            quantidade:1
        });

    }

    atualizarPedido();

}

function atualizarPedido(){

    const tabela =
    document.getElementById(
        "pedidoTabela"
    );

    tabela.innerHTML = "";

    let total = 0;

    pedido.forEach(item=>{

        const subtotal =
        item.quantidade * item.preco;

        total += subtotal;

        tabela.innerHTML += `
        <tr>

            <td>${item.nome}</td>

            <td>

                <button
                onclick="alterarQtd(${item.id},-1)">
                -
                </button>

                ${item.quantidade}

                <button
                onclick="alterarQtd(${item.id},1)">
                +
                </button>

            </td>

            <td>
                R$ ${subtotal.toFixed(2)}
            </td>

        </tr>
        `;

    });

    document.getElementById(
        "valorTotal"
    ).innerText =
    `R$ ${total.toFixed(2)}`;

}

function alterarQtd(id,valor){

    const item =
    pedido.find(
        p => p.id === id
    );

    item.quantidade += valor;

    if(item.quantidade <= 0){

        pedido =
        pedido.filter(
            p => p.id !== id
        );

    }

    atualizarPedido();

}

// ======================
// FINALIZAR VENDA
// ======================

function finalizarVenda(){

    if(pedido.length === 0){

        alert("Pedido vazio.");
        return;

    }

    const pagamento =
    document.getElementById(
        "formaPagamento"
    ).value;

    let total = 0;

    pedido.forEach(item=>{

        total +=
        item.preco *
        item.quantidade;

    });

    vendas.push({

        data:new Date()
        .toLocaleString(),

        pagamento,

        total,

        itens:pedido

    });

    localStorage.setItem(
        "vendas",
        JSON.stringify(vendas)
    );

    alert(
        "Venda registrada com sucesso!"
    );

    pedido = [];

    atualizarPedido();

    atualizarDashboard();

}

// ======================
// DASHBOARD
// ======================

function atualizarDashboard(){

    let faturamento = 0;

    let pagamentos = {};

    let produtosVendidos = {};

    vendas.forEach(venda=>{

        faturamento += venda.total;

        pagamentos[venda.pagamento] =
        (pagamentos[venda.pagamento] || 0)
        + 1;

        venda.itens.forEach(item=>{

            produtosVendidos[item.nome] =
            (produtosVendidos[item.nome] || 0)
            + item.quantidade;

        });

    });

    let pagamentoPopular = "-";

    let maiorPagamento = 0;

    for(let p in pagamentos){

        if(
            pagamentos[p] >
            maiorPagamento
        ){

            maiorPagamento =
            pagamentos[p];

            pagamentoPopular = p;

        }

    }

    let produtoPopular = "-";

    let maiorProduto = 0;

    for(let p in produtosVendidos){

        if(
            produtosVendidos[p] >
            maiorProduto
        ){

            maiorProduto =
            produtosVendidos[p];

            produtoPopular = p;

        }

    }

    document.getElementById("fatDia")
    .innerText =
    `R$ ${faturamento.toFixed(2)}`;

    document.getElementById("qtdVendas")
    .innerText =
    vendas.length;

    document.getElementById("pagamentoPopular")
    .innerText =
    pagamentoPopular;

    document.getElementById("produtoPopular")
    .innerText =
    produtoPopular;

}

// ======================
// RELATÓRIOS
// ======================

function atualizarRelatorios(){

    let total = 0;

    let pix = 0;
    let dinheiro = 0;
    let cartao = 0;

    vendas.forEach(venda=>{

        total += venda.total;

        if(venda.pagamento === "Pix"){
            pix += venda.total;
        }

        if(venda.pagamento === "Dinheiro"){
            dinheiro += venda.total;
        }

        if(venda.pagamento === "Cartão"){
            cartao += venda.total;
        }

    });

    document.getElementById("relTotal")
    .innerText =
    `R$ ${total.toFixed(2)}`;

    document.getElementById("relPedidos")
    .innerText =
    vendas.length;

    document.getElementById("relPix")
    .innerText =
    `R$ ${pix.toFixed(2)}`;

    document.getElementById("relDinheiro")
    .innerText =
    `R$ ${dinheiro.toFixed(2)}`;

    document.getElementById("relCartao")
    .innerText =
    `R$ ${cartao.toFixed(2)}`;

    const historico =
    document.getElementById(
        "historicoVendas"
    );

    historico.innerHTML = "";

    vendas.forEach(venda=>{

        historico.innerHTML += `
        <tr>

            <td>${venda.data}</td>

            <td>${venda.pagamento}</td>

            <td>
            R$ ${venda.total.toFixed(2)}
            </td>

        </tr>
        `;

    });

}

// ======================
// PRODUTOS INICIAIS
// ======================

if(produtos.length === 0){

    produtos = [

        {id:1,nome:"Mano's Classic",preco:13,categoria:"Hambúrguer"},
        {id:2,nome:"Mano's Egg",preco:15,categoria:"Hambúrguer"},
        {id:3,nome:"Mano's Bacon",preco:16,categoria:"Hambúrguer"},
        {id:4,nome:"Mano's Tudo",preco:19,categoria:"Hambúrguer"},
        {id:5,nome:"Refrigerante Lata",preco:6,categoria:"Bebida"},
        {id:6,nome:"Água",preco:3,categoria:"Bebida"}

    ];

    localStorage.setItem(
        "produtos",
        JSON.stringify(produtos)
    );

}

// ======================
// INICIAR
// ======================

carregarProdutos();
atualizarDashboard();
atualizarRelatorios();