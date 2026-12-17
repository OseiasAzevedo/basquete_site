document.addEventListener("DOMContentLoaded", () => {

    const inputNome = document.querySelector("#nome-jogador");
    const btnAdicionar = document.querySelector(".player-form .btn-primary");

    const listaPresentes = document.querySelector("#lista-presentes");
    const emptyState = document.querySelector(".empty-state");

    const contadorPresentes = document.querySelector(".counter strong");
    const btnLimpar = document.querySelector(".btn-danger-outline");

    const formatos = document.querySelectorAll(".format-card");
    const formatoInfo = document.querySelector(".format-info");

    const timeA = document.querySelector("#time-a");
    const timeB = document.querySelector("#time-b");
    const filaEspera = document.querySelector("#fila-espera");

    const timeACard = document.querySelector(".team-card.team-a");
    const timeBCard = document.querySelector(".team-card.team-b");

    const contadorTimeA = timeACard.querySelector(".team-count");
    const contadorTimeB = timeBCard.querySelector(".team-count");

    const contadorFila = document.querySelector(".waiting-count");

    const placeholderTimeA = timeACard.querySelector(".drop-placeholder");
    const placeholderTimeB = timeBCard.querySelector(".drop-placeholder");
    const placeholderFila = document.querySelector(".waiting-list-area .drop-placeholder");

    const btnSortear = document.querySelector(".game-actions .btn-primary");
    const btnRefazer = document.querySelector(".game-panel .btn-secondary");

    const btnVitoriaA = timeACard.querySelector(".team-win-btn");
    const btnVitoriaB = timeBCard.querySelector(".team-win-btn");

    const btnSelecionarJogador = document.querySelector(".manual-actions .btn:first-child");
    const btnSelecionarDestino = document.querySelector(".manual-actions .btn:last-child");

    const btnVerEstatisticas = document.querySelector(".statistics-panel .btn-secondary");

    const totalPartidas = document.querySelector(".stat-card:nth-child(1) strong");
    const totalJogadores = document.querySelector(".stat-card:nth-child(2) strong");
    const totalDuplas = document.querySelector(".stat-card:nth-child(3) strong");

    const rankingJogadores = document.querySelector(".ranking-card:nth-child(1) .ranking-list");
    const rankingDuplas = document.querySelector(".ranking-card:nth-child(2) .ranking-list");

    const rankingVazioJogadores =
        document.querySelector(".ranking-card:nth-child(1) .ranking-empty");

    const rankingVazioDuplas =
        document.querySelector(".ranking-card:nth-child(2) .ranking-empty");

    const btnCopiar = document.querySelector(".export-buttons .btn:nth-child(1)");
    const btnTXT = document.querySelector(".export-buttons .btn:nth-child(2)");
    const btnCSV = document.querySelector(".export-buttons .btn:nth-child(3)");

    const btnEncerrar = document.querySelector(".close-day-panel .btn");

    const messageArea = document.querySelector(".message-area");

    let jogadores = [];
    let formatoSelecionado = 3;

    let estatisticas = {
        partidas: 0,
        vitorias: {},
        duplas: {},
        pontuacao: {}
    };

    let jogadorSelecionado = null;
    let destinoSelecionado = null;


    function carregarDados() {

        const jogadoresSalvos = localStorage.getItem("basquete_jogadores");

        const formatoSalvo = localStorage.getItem("basquete_formato");

        const estatisticasSalvas = localStorage.getItem("basquete_estatisticas");

        if (jogadoresSalvos) {
            try {
                jogadores = JSON.parse(jogadoresSalvos);
            } catch {
                jogadores = [];
            }
        }

        if (formatoSalvo) {
            formatoSelecionado = Number(formatoSalvo) || 3;
        }

        if (estatisticasSalvas) {
            try {
                estatisticas = JSON.parse(estatisticasSalvas);
            } catch {
                estatisticas = {
                    partidas: 0,
                    vitorias: {},
                    duplas: {},
                    pontuacao: {}
                };
            }
        }

        if (!estatisticas || typeof estatisticas !== "object") {
            estatisticas = { partidas: 0, vitorias: {}, duplas: {}, pontuacao: {} };
        }
        if (!estatisticas.vitorias || typeof estatisticas.vitorias !== "object") estatisticas.vitorias = {};
        if (!estatisticas.duplas || typeof estatisticas.duplas !== "object") estatisticas.duplas = {};
        if (!estatisticas.pontuacao || typeof estatisticas.pontuacao !== "object") {
            estatisticas.pontuacao = {};
        }
    }

    function salvarDados() {

        localStorage.setItem(
            "basquete_jogadores",
            JSON.stringify(jogadores)
        );

        localStorage.setItem(
            "basquete_formato",
            formatoSelecionado
        );

        localStorage.setItem(
            "basquete_estatisticas",
            JSON.stringify(estatisticas)
        );
    }

   
/* ==========================================
   SISTEMA INTELIGENTE DE AVISOS
========================================== */

    function mostrarMensagem(titulo, texto, tipo = "info") {

        const classes = {
            success: "message-success",
            warning: "message-warning",
            danger: "message-danger",
            info: "message-info"
        };

        const icones = {
            success: "✓",
            warning: "⚠",
            danger: "✕",
            info: "ⓘ"
        };

        const classe = classes[tipo] || classes.info;
        const icone = icones[tipo] || icones.info;

        // Mensagens normais continuam no rodapé.
        if (tipo === "success" || tipo === "info") {

            messageArea.innerHTML = `
                <div class="message ${classe}">
                    <span>${icone}</span>

                    <div>
                        <strong>${escapeHTML(titulo)}</strong>
                        <p>${escapeHTML(texto)}</p>
                    </div>
                </div>
            `;

            return;
        }

        // Identificar onde o erro aconteceu.
        const tituloNormalizado = titulo.toLowerCase();

        let destino = "erro-sorteio";

        if (
            tituloNormalizado.includes("nome") ||
            tituloNormalizado.includes("cadastrad")
        ) {
            destino = "erro-cadastro";

        } else if (
            tituloNormalizado.includes("formato") ||
            tituloNormalizado.includes("insuficientes") ||
            tituloNormalizado.includes("poucos jogadores")
        ) {
            destino = "erro-formato";

        } else if (
            tituloNormalizado.includes("time") ||
            tituloNormalizado.includes("partida")
        ) {
            destino = "erro-times";

        } else if (
            tituloNormalizado.includes("jogador não encontrado") ||
            tituloNormalizado.includes("selecione") ||
            tituloNormalizado.includes("destino") ||
            tituloNormalizado.includes("selecion")
        ) {
            destino = "erro-substituicao";

        } else if (
            tituloNormalizado.includes("copi") ||
            tituloNormalizado.includes("arquivo")
        ) {
            destino = "erro-exportacao";

        } else if (
            tituloNormalizado.includes("dia")
        ) {
            destino = "erro-encerramento";
        }

        // Localizar o espaço reservado.
        const areaDestino = document.getElementById(destino);

        const conteudo = `
            <span class="message-icon" aria-hidden="true">
                ${icone}
            </span>

            <div>
                <strong>${escapeHTML(titulo)}</strong>
                <p>${escapeHTML(texto)}</p>
            </div>
        `;

        // Remover avisos anteriores.
        document.querySelectorAll(".context-message").forEach(aviso => {
            aviso.remove();
        });

        // Criar aviso na área correspondente.
        if (areaDestino) {

            const avisoLocal = document.createElement("div");

            avisoLocal.className =
                `message context-message ${classe}`;

            avisoLocal.setAttribute("role", "alert");

            avisoLocal.innerHTML = conteudo;

            areaDestino.appendChild(avisoLocal);

            // Destacar visualmente a área do erro.
            areaDestino.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }

        // Criar aviso flutuante.
        let avisoTopo = document.getElementById(
            "mensagem-flutuante"
        );

        if (!avisoTopo) {

            avisoTopo = document.createElement("div");

            avisoTopo.id = "mensagem-flutuante";

            document.body.appendChild(avisoTopo);
        }

        avisoTopo.className =
            `message floating-message ${classe}`;

        avisoTopo.setAttribute("role", "alert");

        avisoTopo.setAttribute("aria-live", "assertive");

        avisoTopo.innerHTML = `
            ${conteudo}

            <button
                type="button"
                class="message-close"
                aria-label="Fechar aviso"
            >
                ×
            </button>
        `;

        avisoTopo.classList.remove("is-visible");

        requestAnimationFrame(() => {
            avisoTopo.classList.add("is-visible");
        });

        // Botão para fechar.
        avisoTopo.querySelector(".message-close")
            .addEventListener("click", () => {

                avisoTopo.classList.remove("is-visible");
            });

        // Remover avisos anteriores após 3 segundos.
        clearTimeout(mostrarMensagem.timer);

        mostrarMensagem.timer = setTimeout(() => {

            avisoTopo.classList.remove("is-visible");

            document.querySelectorAll(".context-message")
                .forEach(aviso => aviso.remove());

        }, 3000);
    }


    function escapeHTML(texto) {

        const div = document.createElement("div");

        div.textContent = texto;

        return div.innerHTML;
    }

    function obterInicial(nome) {

        return nome
            .trim()
            .charAt(0)
            .toUpperCase();
    }

    function renderizarJogadores() {

        listaPresentes.innerHTML = "";

        if (jogadores.length === 0) {

            emptyState.style.display = "flex";

        } else {

            emptyState.style.display = "none";

            jogadores.forEach((jogador, index) => {

                const li = document.createElement("li");

                li.className = "player-item";

                li.innerHTML = `
                    <div class="player-name">
                        <span class="player-avatar">
                            ${escapeHTML(obterInicial(jogador))}
                        </span>

                        <span>
                            ${escapeHTML(jogador)}
                        </span>
                    </div>

                    <div class="player-actions">

                        <button
                            type="button"
                            class="player-action"
                            title="Remover jogador"
                            aria-label="Remover ${escapeHTML(jogador)}"
                            data-index="${index}"
                        >
                            ✕
                        </button>

                    </div>
                `;

                listaPresentes.appendChild(li);
            });
        }

        contadorPresentes.textContent = jogadores.length;

        totalJogadores.textContent = jogadores.length;

        atualizarEstadoInicial();

        renderizarPontuacao();
        salvarDados();
    }

    function adicionarJogador() {

        const nome = inputNome.value.trim();

        if (!nome) {

            mostrarMensagem(
                "Nome obrigatório",
                "Digite o nome do jogador antes de adicionar.",
                "warning"
            );

            inputNome.focus();

            return;
        }

        const nomeNormalizado = nome.toLowerCase();

        const jaExiste = jogadores.some(
            jogador => jogador.toLowerCase() === nomeNormalizado
        );

        if (jaExiste) {

            mostrarMensagem(
                "Jogador já cadastrado",
                "Não é possível cadastrar o mesmo nome duas vezes.",
                "warning"
            );

            inputNome.focus();

            return;
        }

        jogadores.push(nome);

        if (!(nome in estatisticas.vitorias)) {
            estatisticas.vitorias[nome] = 0;
        }

        inputNome.value = "";

        renderizarJogadores();

        inputNome.focus();

        mostrarMensagem(
            "Jogador adicionado",
            `${nome} foi adicionado à lista de presentes.`,
            "success"
        );
    }

    function removerJogador(index) {

        const jogador = jogadores[index];

        if (!jogador) {
            return;
        }

        const confirmar = confirm(
            `Tem certeza que deseja remover "${jogador}" da lista de presentes?`
        );

        if (!confirmar) {
            return;
        }

        jogadores.splice(index, 1);

        renderizarJogadores();

        mostrarMensagem(
            "Jogador removido",
            `${jogador} foi removido da lista.`,
            "info"
        );
    }

    function limparLista() {

        if (jogadores.length === 0) {

            mostrarMensagem(
                "Lista vazia",
                "Não há jogadores para remover.",
                "info"
            );

            return;
        }

        const confirmar = confirm(
            "Tem certeza que deseja limpar toda a lista de jogadores?"
        );

        if (!confirmar) {
            return;
        }

        jogadores = [];

        limparTimes();

        renderizarJogadores();

        mostrarMensagem(
            "Lista limpa",
            "Todos os jogadores foram removidos.",
            "success"
        );
    }

    function selecionarFormato(formato, elemento) {

        formatoSelecionado = formato;

        formatos.forEach(card => {
            card.classList.remove("selected");
        });

        elemento.classList.add("selected");

        const totalQuadra = formato * 2;

        formatoInfo.innerHTML = `
            <div class="info-icon" aria-hidden="true">🏀</div>

            <div>
                <strong>
                    Formato selecionado: ${formato} × ${formato}
                </strong>

                <p>
                    São necessários ${totalQuadra}
                    jogadores em quadra.
                    Os demais ficam na fila de espera.
                </p>
            </div>
        `;

        atualizarContadores();

        salvarDados();

        mostrarMensagem(
            "Formato alterado",
            `A partida foi configurada para ${formato} × ${formato}.`,
            "info"
        );
    }

    function limparTimes() {

        timeA.innerHTML = "";
        timeB.innerHTML = "";
        filaEspera.innerHTML = "";

        atualizarContadores();

        atualizarPlaceholders();
    }

    function sortearTimes() {

        const minimo = formatoSelecionado * 2;

        if (jogadores.length < 4) {

            mostrarMensagem(
                "Poucos jogadores",
                "Cadastre pelo menos 4 jogadores para iniciar um sorteio.",
                "warning"
            );

            return;
        }

        if (jogadores.length < minimo) {

            mostrarMensagem(
                "Jogadores insuficientes",
                `O formato ${formatoSelecionado} × ${formatoSelecionado} precisa de ${minimo} jogadores.`,
                "warning"
            );

            return;
        }

        limparTimes();

        const embaralhados = [...jogadores];

        embaralhar(embaralhados);

        const quantidadePorTime = formatoSelecionado;

        const jogadoresA =
            embaralhados.slice(0, quantidadePorTime);

        const jogadoresB =
            embaralhados.slice(
                quantidadePorTime,
                quantidadePorTime * 2
            );

        const espera =
            embaralhados.slice(quantidadePorTime * 2);

        jogadoresA.forEach(jogador => {
            adicionarJogadorAoTime(jogador, timeA, "A");
        });

        jogadoresB.forEach(jogador => {
            adicionarJogadorAoTime(jogador, timeB, "B");
        });

        espera.forEach(jogador => {
            adicionarJogadorNaFila(jogador);
        });

        atualizarContadores();

        mostrarMensagem(
            "Sorteio realizado",
            `Os jogadores foram distribuídos em dois times e na fila de espera.`,
            "success"
        );
    }

    function embaralhar(array) {

        for (let i = array.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            [array[i], array[j]] =
                [array[j], array[i]];
        }

        return array;
    }

    function adicionarJogadorAoTime(nome, lista, time) {

        const li = document.createElement("li");

        li.className = "team-player";

        li.draggable = true;

        li.dataset.nome = nome;
        li.dataset.origem = `time-${time}`;

        li.innerHTML = `
            <span class="team-player-number">
                ${lista.children.length + 1}
            </span>

            <span class="team-player-name">
                ${escapeHTML(nome)}
            </span>
        `;

        configurarDrag(li);

        lista.appendChild(li);
    }

    function adicionarJogadorNaFila(nome) {

        const li = document.createElement("li");

        li.className = "waiting-player";

        li.draggable = true;

        li.dataset.nome = nome;
        li.dataset.origem = "fila";

        li.innerHTML = `
            <span class="waiting-position">
                ${filaEspera.children.length + 1}
            </span>

            <span>
                ${escapeHTML(nome)}
            </span>
        `;

        configurarDrag(li);

        filaEspera.appendChild(li);
    }


    let jogadorArrastado = null;

    function configurarDrag(elemento) {

        elemento.addEventListener("dragstart", event => {

            jogadorArrastado = elemento;

            elemento.classList.add("is-dragging");

            event.dataTransfer.effectAllowed = "move";

            event.dataTransfer.setData(
                "text/plain",
                elemento.dataset.nome
            );
        });

        elemento.addEventListener("dragend", () => {

            elemento.classList.remove("is-dragging");

            jogadorArrastado = null;

            removerEstadoDrag();
        });
    }


    function configurarDropArea(area) {

        area.addEventListener("dragover", event => {

            event.preventDefault();

            area.classList.add("is-over");
        });

        area.addEventListener("dragleave", () => {

            area.classList.remove("is-over");
        });

        area.addEventListener("drop", event => {

            event.preventDefault();

            area.classList.remove("is-over");

            if (!jogadorArrastado) {
                return;
            }

            moverJogador(jogadorArrastado, area);
        });
    }


    function removerEstadoDrag() {

        document
            .querySelectorAll(".is-over")
            .forEach(elemento => {
                elemento.classList.remove("is-over");
            });
    }


    function moverJogador(elemento, destino) {

        const nome = elemento.dataset.nome;

        const limite = formatoSelecionado;

        let listaDestino = null;

        if (destino === timeA || destino.classList.contains("team-a")) {
            listaDestino = timeA;
        }

        if (destino === timeB || destino.classList.contains("team-b")) {
            listaDestino = timeB;
        }

        if (
            destino === document.querySelector(".waiting-list-area") ||
            destino === filaEspera
        ) {
            listaDestino = filaEspera;
        }

        if (!listaDestino) {
            return;
        }

        // Não permitir mais jogadores que o limite em um time.
        if (
            listaDestino !== filaEspera &&
            !listaDestino.contains(elemento) &&
            listaDestino.children.length >= limite
        ) {

            mostrarMensagem(
                "Time cheio",
                `Cada time pode ter no máximo ${limite} jogadores.`,
                "warning"
            );

            return;
        }

        if (listaDestino === filaEspera) {

            adicionarJogadorNaFila(nome);

        } else {

            const time =
                listaDestino === timeA ? "A" : "B";

            adicionarJogadorAoTime(
                nome,
                listaDestino,
                time
            );
        }

        elemento.remove();

        renumerarTimes();

        renumerarFila();

        atualizarContadores();

        atualizarPlaceholders();
    }

    function renumerarTimes() {

        [timeA, timeB].forEach(lista => {

            [...lista.children].forEach((item, index) => {

                const numero =
                    item.querySelector(".team-player-number");

                if (numero) {
                    numero.textContent = index + 1;
                }
            });
        });
    }

    function renumerarFila() {

        [...filaEspera.children].forEach((item, index) => {

            const posicao =
                item.querySelector(".waiting-position");

            if (posicao) {
                posicao.textContent = index + 1;
            }
        });
    }

    function atualizarContadores() {

        contadorTimeA.textContent =
            `${timeA.children.length}/${formatoSelecionado}`;

        contadorTimeB.textContent =
            `${timeB.children.length}/${formatoSelecionado}`;

        contadorFila.textContent =
            filaEspera.children.length;
    }


    /* =====================================================
       22. PLACEHOLDERS
    ===================================================== */

    function atualizarPlaceholders() {

        placeholderTimeA.style.display =
            timeA.children.length === 0
                ? "flex"
                : "none";

        placeholderTimeB.style.display =
            timeB.children.length === 0
                ? "flex"
                : "none";

        placeholderFila.style.display =
            filaEspera.children.length === 0
                ? "flex"
                : "none";
    }


    /* =====================================================
       23. ESTADO INICIAL
    ===================================================== */

    function atualizarEstadoInicial() {

        if (jogadores.length < 4) {

            mostrarMensagem(
                "Aguardando jogadores",
                "Cadastre pelo menos 4 jogadores para iniciar um sorteio.",
                "info"
            );

        } else if (jogadores.length < formatoSelecionado * 2) {

            mostrarMensagem(
                "Jogadores insuficientes",
                `O formato atual precisa de ${formatoSelecionado * 2} jogadores para começar.`,
                "warning"
            );
        }
    }


    /* =====================================================
       24. VITÓRIA DO TIME
    ===================================================== */

    function registrarVitoria(timeVencedor) {

        const listaVencedor =
            timeVencedor === "A" ? timeA : timeB;

        const listaPerdedor =
            timeVencedor === "A" ? timeB : timeA;

        const jogadoresVencedor =
            [...listaVencedor.children]
                .map(item => item.dataset.nome);

        const jogadoresPerdedor =
            [...listaPerdedor.children]
                .map(item => item.dataset.nome);

        if (jogadoresVencedor.length !== formatoSelecionado) {

            mostrarMensagem(
                "Partida incompleta",
                "Os dois times precisam estar completos antes de registrar a vitória.",
                "warning"
            );

            return;
        }

        /* ================================================
           REGISTRAR VITÓRIAS INDIVIDUAIS
        ================================================= */

        jogadoresVencedor.forEach(nome => {

            if (!(nome in estatisticas.vitorias)) {
                estatisticas.vitorias[nome] = 0;
            }

            estatisticas.vitorias[nome]++;
        });


        /* ================================================
           REGISTRAR DUPLAS
        ================================================= */

        registrarDuplas(jogadoresVencedor);


        /* ================================================
           TOTAL DE PARTIDAS
        ================================================= */

        estatisticas.partidas++;


        /* ================================================
           RODÍZIO
        ================================================= */

        if (filaEspera.children.length > 0) {

            const quantidadeSubstituicoes =
                Math.min(
                    jogadoresPerdedor.length,
                    filaEspera.children.length
                );

            for (
                let i = 0;
                i < quantidadeSubstituicoes;
                i++
            ) {

                const jogadorSai =
                    jogadoresPerdedor[i];

                const jogadorEntra =
                    filaEspera.children[0].dataset.nome;

                removerJogadorDaLista(
                    jogadorSai,
                    listaPerdedor
                );

                removerJogadorDaLista(
                    jogadorEntra,
                    filaEspera
                );

                adicionarJogadorNaFila(jogadorSai);

                adicionarJogadorAoTime(
                    jogadorEntra,
                    listaPerdedor,
                    timeVencedor === "A" ? "B" : "A"
                );
            }
        }

        renumerarTimes();
        renumerarFila();

        atualizarContadores();
        atualizarPlaceholders();

        atualizarEstatisticas();

        salvarDados();

        mostrarMensagem(
            "Vitória registrada",
            `Vitória do Time ${timeVencedor} registrada com sucesso.`,
            "success"
        );
    }


    /* =====================================================
       25. REMOVER JOGADOR DE UMA LISTA
    ===================================================== */

    function removerJogadorDaLista(nome, lista) {

        const item = [...lista.children]
            .find(elemento =>
                elemento.dataset.nome === nome
            );

        if (item) {
            item.remove();
        }
    }


    /* =====================================================
       26. REGISTRAR DUPLAS
    ===================================================== */

    function registrarDuplas(jogadoresTime) {

        for (let i = 0; i < jogadoresTime.length; i++) {

            for (let j = i + 1; j < jogadoresTime.length; j++) {

                const dupla = [
                    jogadoresTime[i],
                    jogadoresTime[j]
                ].sort();

                const chave = dupla.join(" + ");

                if (!(chave in estatisticas.duplas)) {
                    estatisticas.duplas[chave] = 0;
                }

                estatisticas.duplas[chave]++;
            }
        }
    }


    /* =====================================================
       27. ATUALIZAR ESTATÍSTICAS
    ===================================================== */

    function atualizarEstatisticas() {

        totalPartidas.textContent =
            estatisticas.partidas;

        totalJogadores.textContent =
            jogadores.length;

        totalDuplas.textContent =
            Object.keys(estatisticas.duplas).length;

        renderizarRankingJogadores();

        renderizarRankingDuplas();
    }


    /* =====================================================
       28. RANKING DE JOGADORES
    ===================================================== */

    function renderizarRankingJogadores() {

        rankingJogadores.innerHTML = "";

        const ranking =
            Object.entries(estatisticas.vitorias)
                .filter(([nome]) => jogadores.includes(nome))
                .sort((a, b) => b[1] - a[1]);

        if (ranking.length === 0) {

            rankingVazioJogadores.style.display = "flex";

            return;
        }

        rankingVazioJogadores.style.display = "none";

        ranking.forEach(([nome, vitorias], index) => {

            const li = document.createElement("li");

            li.className = "ranking-item";

            li.innerHTML = `
                <span class="ranking-position">
                    ${index + 1}º
                </span>

                <span class="ranking-name">
                    ${escapeHTML(nome)}
                </span>

                <span class="ranking-wins">
                    ${vitorias} vitória${vitorias !== 1 ? "s" : ""}
                </span>
            `;

            rankingJogadores.appendChild(li);
        });
    }


    /* =====================================================
       29. RANKING DE DUPLAS
    ===================================================== */

    function renderizarRankingDuplas() {

        rankingDuplas.innerHTML = "";

        const ranking =
            Object.entries(estatisticas.duplas)
                .sort((a, b) => b[1] - a[1]);

        if (ranking.length === 0) {

            rankingVazioDuplas.style.display = "flex";

            return;
        }

        rankingVazioDuplas.style.display = "none";

        ranking.forEach(([dupla, vitorias], index) => {

            const li = document.createElement("li");

            li.className = "ranking-item";

            li.innerHTML = `
                <span class="ranking-position">
                    ${index + 1}º
                </span>

                <span class="ranking-name">
                    ${escapeHTML(dupla)}
                </span>

                <span class="ranking-wins">
                    ${vitorias}
                </span>
            `;

            rankingDuplas.appendChild(li);
        });
    }


    /* =====================================================
       30. REFAZER SORTEIO
    ===================================================== */

    function refazerSorteio() {

        if (jogadores.length < formatoSelecionado * 2) {

            mostrarMensagem(
                "Não é possível sortear",
                `Cadastre pelo menos ${formatoSelecionado * 2} jogadores para este formato.`,
                "warning"
            );

            return;
        }

        const confirmar = confirm(
            "Tem certeza que deseja refazer o sorteio atual?"
        );

        if (!confirmar) {
            return;
        }

        sortearTimes();
    }


    /* =====================================================
       PONTUAÇÃO INDIVIDUAL
    ===================================================== */

    const tabelaPontuacao = document.querySelector("#tabela-pontuacao");
    const totalPontuacao = document.querySelector("#total-pontuacao");
    const scoreSheet = document.querySelector("#score-sheet");
    const scoreBackdrop = document.querySelector("#score-backdrop");
    let jogadorPontuacaoSelecionado = null;

    function obterPontuacao(nome) {
        if (!estatisticas.pontuacao[nome]) {
            estatisticas.pontuacao[nome] = {
                twoMade: 0,
                twoAttempted: 0,
                threeMade: 0,
                threeAttempted: 0,
                assists: 0
            };
        }
        return estatisticas.pontuacao[nome];
    }

    function calcularPontuacao(stats) {
        const convertidos = stats.twoMade + stats.threeMade;
        const tentados = stats.twoAttempted + stats.threeAttempted;
        return {
            convertidos,
            tentados,
            pontos: 2 * stats.twoMade + 3 * stats.threeMade,
            aproveitamento: tentados ? (100 * convertidos / tentados) : 0
        };
    }

    function renderizarPontuacao() {
        const totais = { twoMade: 0, twoAttempted: 0, threeMade: 0, threeAttempted: 0, assists: 0 };
        tabelaPontuacao.innerHTML = "";

        if (!jogadores.length) {
            tabelaPontuacao.innerHTML = '<tr><td colspan="6" class="scoring-empty">Cadastre jogadores para começar.</td></tr>';
        }

        jogadores.forEach(nome => {
            const stats = obterPontuacao(nome);
            const total = calcularPontuacao(stats);
            Object.keys(totais).forEach(chave => { totais[chave] += stats[chave]; });
            const linha = document.createElement("tr");
            linha.className = "scoring-player-row";
            linha.tabIndex = 0;
            linha.dataset.player = nome;
            linha.setAttribute("role", "button");
            linha.setAttribute("aria-label", `Registrar pontuação de ${nome}`);
            linha.innerHTML = `
                <td class="scoring-player-name">${escapeHTML(nome)}</td>
                <td>${stats.twoMade}/${stats.twoAttempted}</td>
                <td>${stats.threeMade}/${stats.threeAttempted}</td>
                <td>${total.aproveitamento.toFixed(1)}%</td>
                <td class="scoring-points">${total.pontos}</td>
                <td>${stats.assists}</td>
            `;
            tabelaPontuacao.appendChild(linha);
        });

        const totalGeral = calcularPontuacao({
            twoMade: totais.twoMade,
            twoAttempted: totais.twoAttempted,
            threeMade: totais.threeMade,
            threeAttempted: totais.threeAttempted
        });
        totalPontuacao.innerHTML = jogadores.length ? `
            <tr>
                <th>TOTAL</th>
                <th>${totais.twoMade}/${totais.twoAttempted}</th>
                <th>${totais.threeMade}/${totais.threeAttempted}</th>
                <th>${totalGeral.aproveitamento.toFixed(1)}%</th>
                <th>${totalGeral.pontos}</th>
                <th>${totais.assists}</th>
            </tr>
        ` : "";
    }

    function atualizarEditorPontuacao() {
        if (!jogadorPontuacaoSelecionado) return;
        const stats = obterPontuacao(jogadorPontuacaoSelecionado);
        const total = calcularPontuacao(stats);
        document.querySelector("#score-player-name").textContent = jogadorPontuacaoSelecionado;
        document.querySelector("#score-summary").textContent = `${total.pontos} PTS · ${total.convertidos}/${total.tentados} FG · ${stats.assists} AST`;
        document.querySelector("#two-made").textContent = stats.twoMade;
        document.querySelector("#two-attempted").textContent = stats.twoAttempted;
        document.querySelector("#three-made").textContent = stats.threeMade;
        document.querySelector("#three-attempted").textContent = stats.threeAttempted;
        document.querySelector("#score-assists").textContent = stats.assists;
    }

    function abrirEditorPontuacao(nome) {
        jogadorPontuacaoSelecionado = nome;
        atualizarEditorPontuacao();
        scoreSheet.classList.add("is-open");
        scoreBackdrop.classList.add("is-open");
        scoreSheet.setAttribute("aria-hidden", "false");
    }

    function fecharEditorPontuacao() {
        scoreSheet.classList.remove("is-open");
        scoreBackdrop.classList.remove("is-open");
        scoreSheet.setAttribute("aria-hidden", "true");
        jogadorPontuacaoSelecionado = null;
    }

    function alterarPontuacao(acao) {
        const stats = obterPontuacao(jogadorPontuacaoSelecionado);
        if (acao === "twoMade") { stats.twoMade++; stats.twoAttempted++; }
        else if (acao === "twoMiss") stats.twoAttempted++;
        else if (acao === "threeMade") { stats.threeMade++; stats.threeAttempted++; }
        else if (acao === "threeMiss") stats.threeAttempted++;
        else if (acao === "assist") stats.assists++;
        else if (acao === "undo-two") {
            if (stats.twoMade > 0) { stats.twoMade--; stats.twoAttempted--; }
            else if (stats.twoAttempted > 0) stats.twoAttempted--;
        } else if (acao === "undo-three") {
            if (stats.threeMade > 0) { stats.threeMade--; stats.threeAttempted--; }
            else if (stats.threeAttempted > 0) stats.threeAttempted--;
        } else if (acao === "undo-assist" && stats.assists > 0) stats.assists--;

        salvarDados();
        atualizarEditorPontuacao();
        renderizarPontuacao();
    }

    tabelaPontuacao.addEventListener("click", event => {
        const linha = event.target.closest(".scoring-player-row");
        if (linha) abrirEditorPontuacao(linha.dataset.player);
    });

    tabelaPontuacao.addEventListener("keydown", event => {
        if ((event.key === "Enter" || event.key === " ") && event.target.matches(".scoring-player-row")) {
            event.preventDefault();
            abrirEditorPontuacao(event.target.dataset.player);
        }
    });

    scoreSheet.addEventListener("click", event => {
        const botao = event.target.closest("button");
        if (!botao || !jogadorPontuacaoSelecionado) return;
        if (botao.dataset.scoreStat) alterarPontuacao(botao.dataset.scoreStat);
        else if (botao.dataset.scoreUndo) alterarPontuacao(`undo-${botao.dataset.scoreUndo}`);
    });

    document.querySelector("#score-close").addEventListener("click", fecharEditorPontuacao);
    scoreBackdrop.addEventListener("click", fecharEditorPontuacao);
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") fecharEditorPontuacao();
    });

    document.querySelector("#resetar-pontuacao").addEventListener("click", () => {
        const temDados = Object.values(estatisticas.pontuacao).some(stats =>
            stats.twoMade || stats.twoAttempted || stats.threeMade || stats.threeAttempted || stats.assists
        );
        if (!temDados) return;
        if (!confirm("Zerar todas as estatísticas de pontuação? Essa ação não pode ser desfeita.")) return;
        estatisticas.pontuacao = {};
        salvarDados();
        renderizarPontuacao();
        fecharEditorPontuacao();
    });

    /* =====================================================
       31. EXPORTAÇÃO
    ===================================================== */

    function gerarTextoEstatisticas() {

        let texto = "";

        texto += "BASQUETE ENTRE AMIGOS\n";
        texto += "======================\n\n";

        texto += `Total de partidas: ${estatisticas.partidas}\n`;
        texto += `Total de jogadores: ${jogadores.length}\n`;
        texto += `Formato atual: ${formatoSelecionado} x ${formatoSelecionado}\n\n`;

        texto += "VITÓRIAS POR JOGADOR\n";
        texto += "--------------------\n";

        const rankingJogador =
            Object.entries(estatisticas.vitorias)
                .sort((a, b) => b[1] - a[1]);

        rankingJogador.forEach(([nome, vitorias]) => {

            texto += `${nome}: ${vitorias} vitória(s)\n`;
        });

        texto += "\nPONTUAÇÃO INDIVIDUAL\n";
        texto += "---------------------\n";
        jogadores.forEach(nome => {
            const stats = obterPontuacao(nome);
            const total = calcularPontuacao(stats);
            texto += `${nome}: ${total.pontos} PTS | 2PT ${stats.twoMade}/${stats.twoAttempted} | 3PT ${stats.threeMade}/${stats.threeAttempted} | ${total.aproveitamento.toFixed(1)}% FG | ${stats.assists} AST\n`;
        });

        texto += "\nMELHORES DUPLAS\n";
        texto += "----------------\n";

        const rankingDupla =
            Object.entries(estatisticas.duplas)
                .sort((a, b) => b[1] - a[1]);

        rankingDupla.forEach(([dupla, vitorias]) => {

            texto += `${dupla}: ${vitorias} vitória(s)\n`;
        });

        return texto;
    }


    /* =====================================================
       32. COPIAR ESTATÍSTICAS
    ===================================================== */

    async function copiarEstatisticas() {

        const texto = gerarTextoEstatisticas();

        try {

            await navigator.clipboard.writeText(texto);

            mostrarMensagem(
                "Copiado",
                "As estatísticas foram copiadas para a área de transferência.",
                "success"
            );

        } catch {

            mostrarMensagem(
                "Não foi possível copiar",
                "O navegador bloqueou o acesso à área de transferência.",
                "danger"
            );
        }
    }


    /* =====================================================
       33. DOWNLOAD DE ARQUIVO
    ===================================================== */

    function baixarArquivo(nome, conteudo, tipo) {

        const blob =
            new Blob([conteudo], { type: tipo });

        const url =
            URL.createObjectURL(blob);

        const link =
            document.createElement("a");

        link.href = url;

        link.download = nome;

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(url);
    }


    /* =====================================================
       34. BAIXAR TXT
    ===================================================== */

    function baixarTXT() {

        const texto =
            gerarTextoEstatisticas();

        baixarArquivo(
            "basquete-estatisticas.txt",
            texto,
            "text/plain;charset=utf-8"
        );

        mostrarMensagem(
            "Arquivo gerado",
            "O arquivo TXT foi preparado para download.",
            "success"
        );
    }


    /* =====================================================
       35. BAIXAR CSV
    ===================================================== */

    function baixarCSV() {

        let csv =
            "Nome;Vitorias\n";

        Object.entries(estatisticas.vitorias)
            .sort((a, b) => b[1] - a[1])
            .forEach(([nome, vitorias]) => {

                csv += `"${nome.replaceAll('"', '""')}";${vitorias}\n`;
            });

        csv += "\nJogador;2PT convertidos;2PT tentados;3PT convertidos;3PT tentados;FG%;Pontos;Assistencias\n";
        jogadores.forEach(nome => {
            const stats = obterPontuacao(nome);
            const total = calcularPontuacao(stats);
            csv += `"${nome.replaceAll('"', '""')}";${stats.twoMade};${stats.twoAttempted};${stats.threeMade};${stats.threeAttempted};${total.aproveitamento.toFixed(1)};${total.pontos};${stats.assists}\n`;
        });

        csv += "\nDupla;Vitorias\n";

        Object.entries(estatisticas.duplas)
            .sort((a, b) => b[1] - a[1])
            .forEach(([dupla, vitorias]) => {

                csv += `"${dupla.replaceAll('"', '""')}";${vitorias}\n`;
            });

        baixarArquivo(
            "basquete-estatisticas.csv",
            "\uFEFF" + csv,
            "text/csv;charset=utf-8"
        );

        mostrarMensagem(
            "Arquivo gerado",
            "O arquivo CSV foi preparado para download.",
            "success"
        );
    }


    /* =====================================================
       36. ENCERRAR O DIA
    ===================================================== */

    function encerrarDia() {

        const confirmar = confirm(
            "Tem certeza que deseja encerrar o dia?\n\n" +
            "As estatísticas serão arquivadas e os dados atuais serão preparados para um novo dia."
        );

        if (!confirmar) {
            return;
        }

        const data =
            new Date().toLocaleDateString("pt-BR");

        const snapshot = {
            data: data,
            partidas: estatisticas.partidas,
            jogadores: [...jogadores],
            estatisticas: estatisticas
        };

        const historico =
            JSON.parse(
                localStorage.getItem("basquete_historico") || "[]"
            );

        historico.push(snapshot);

        localStorage.setItem(
            "basquete_historico",
            JSON.stringify(historico)
        );

        jogadores = [];

        estatisticas = {
            partidas: 0,
            vitorias: {},
            duplas: {},
            pontuacao: {}
        };

        formatoSelecionado = 3;

        limparTimes();

        formatos.forEach(card => {

            card.classList.remove("selected");

            if (card.querySelector("strong").textContent === "3 × 3") {
                card.classList.add("selected");
            }
        });

        formatoInfo.innerHTML = `
            <div class="info-icon" aria-hidden="true">🏀</div>

            <div>
                <strong>
                    Formato selecionado: 3 × 3
                </strong>

                <p>
                    São necessários 6 jogadores em quadra.
                    Os demais ficam na fila de espera.
                </p>
            </div>
        `;

        renderizarJogadores();

        atualizarEstatisticas();

        salvarDados();

        mostrarMensagem(
            "Dia encerrado",
            "As estatísticas foram arquivadas e a aplicação está pronta para um novo dia.",
            "success"
        );
    }

    function verEstatisticas() {

        atualizarEstatisticas();

        document
            .querySelector("#estatisticas")
            .scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
    }

    function selecionarJogadorManual() {

        const nome =
            prompt(
                "Digite o nome do jogador que deseja selecionar:"
            );

        if (!nome) {
            return;
        }

        const jogador = nome.trim();

        const encontrado =
            [...document.querySelectorAll(
                ".team-player, .waiting-player"
            )]
                .find(
                    item =>
                        item.dataset.nome.toLowerCase() ===
                        jogador.toLowerCase()
                );

        if (!encontrado) {

            mostrarMensagem(
                "Jogador não encontrado",
                "O jogador precisa estar em um dos times ou na fila de espera.",
                "warning"
            );

            return;
        }

        document
            .querySelectorAll(
                ".team-player, .waiting-player"
            )
            .forEach(item => {
                item.classList.remove("is-selected");
            });

        encontrado.classList.add("is-selected");

        jogadorSelecionado =
            encontrado.dataset.nome;

        mostrarMensagem(
            "Jogador selecionado",
            `${jogadorSelecionado} foi selecionado. Agora escolha o destino.`,
            "info"
        );
    }

    function selecionarDestinoManual() {

        if (!jogadorSelecionado) {

            mostrarMensagem(
                "Selecione um jogador",
                "Escolha primeiro o jogador que deseja movimentar.",
                "warning"
            );

            return;
        }

        const destino =
            prompt(
                "Digite o destino:\n\n" +
                "A = Time A\n" +
                "B = Time B\n" +
                "F = Fila de espera"
            );

        if (!destino) {
            return;
        }

        const escolha =
            destino.trim().toUpperCase();

        let listaDestino = null;

        if (escolha === "A") {
            listaDestino = timeA;
        }

        if (escolha === "B") {
            listaDestino = timeB;
        }

        if (escolha === "F") {
            listaDestino = filaEspera;
        }

        if (!listaDestino) {

            mostrarMensagem(
                "Destino inválido",
                "Escolha A, B ou F.",
                "warning"
            );

            return;
        }

        const elemento =
            [...document.querySelectorAll(
                ".team-player, .waiting-player"
            )]
                .find(item => item.dataset.nome === jogadorSelecionado);

        if (!elemento) {
            return;
        }

        moverJogador(elemento, listaDestino);

        jogadorSelecionado = null;
    }

    btnAdicionar.addEventListener("click",adicionarJogador);

    inputNome.addEventListener(
        "keydown", event => {

            if (event.key === "Enter") {

                event.preventDefault();

                adicionarJogador();
            }
        }
    );


    listaPresentes.addEventListener(
        "click", event => {

            const botao = event.target.closest(".player-action");

            if (!botao) {
                return;
            }

            const index = Number(botao.dataset.index);

            removerJogador(index);
        }
    );


    btnLimpar.addEventListener( "click",limparLista);


    formatos.forEach(card => {

        card.addEventListener(
            "click", () => {

                const texto = card.querySelector("strong").textContent.trim();

                const numero = Number(texto.split("×")[0].trim());

                selecionarFormato(numero,card);
            }
        );
    });


    btnSortear.addEventListener("click", sortearTimes);

    btnRefazer.addEventListener("click", refazerSorteio);

    btnVitoriaA.addEventListener("click", () => registrarVitoria("A"));

    btnVitoriaB.addEventListener("click", () => registrarVitoria("B"));

    btnSelecionarJogador.addEventListener("click", selecionarJogadorManual);

    btnSelecionarDestino.addEventListener("click", selecionarDestinoManual);

    btnVerEstatisticas.addEventListener("click", verEstatisticas);

    btnCopiar.addEventListener("click", copiarEstatisticas);

    btnTXT.addEventListener("click", baixarTXT);

    btnCSV.addEventListener("click", baixarCSV);

    btnEncerrar.addEventListener("click", encerrarDia);

    configurarDropArea(timeA);
    configurarDropArea(timeB);
    configurarDropArea(
        document.querySelector(".waiting-list-area")
    );

    carregarDados();

    formatos.forEach(card => {

        card.classList.remove("selected");

        const texto =
            card.querySelector("strong")
                .textContent
                .trim();

        const numero =
            Number(
                texto.split("×")[0].trim()
            );

        if (numero === formatoSelecionado) {
            card.classList.add("selected");
        }
    });

    formatoInfo.innerHTML = `
        <div class="info-icon" aria-hidden="true">🏀</div>

        <div>
            <strong>
                Formato selecionado:
                ${formatoSelecionado} × ${formatoSelecionado}
            </strong>

            <p>
                São necessários
                ${formatoSelecionado * 2}
                jogadores em quadra.
                Os demais ficam na fila de espera.
            </p>
        </div>
    `;

    renderizarJogadores();
    renderizarPontuacao();

    atualizarEstatisticas();

    atualizarContadores();

    atualizarPlaceholders();

});