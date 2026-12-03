const KOVAAKS = "https://kovaaks.com/webapp-backend";
const BENCHMARKS = { easier: 686, medium: 687, hard: 688 };
const NOMES_DOS_NIVEIS = { easier: "Easier", medium: "Medium", hard: "Hard" };
const AREAS = [
    { nome: "Control Tracking", icone: "control", grupos: ["Arm", "Wrist", "Fingertip", "Blending"] },
    { nome: "Reactive Tracking", icone: "reactive", grupos: ["Control", "Speed Track", "Reading Track"] },
    { nome: "Flick Tech", icone: "flick", grupos: ["Speed", "Stability", "Micro", "Evasive"] },
    { nome: "Click Timing", icone: "click", grupos: ["Reading", "Precision", "Linear"] }
];
const NOMES_DOS_GRUPOS = { "Speed Track": "Speed", "Reading Track": "Reading" };
const SEM_RANK = { get name() { return frase("semRank"); }, color: "#4b5262" };
const MAXIMO_DE_TENTATIVAS = 10;
const BUSCAS_AO_MESMO_TEMPO = 3;
const ESPERAS_PARA_TENTAR_DE_NOVO = [3000, 10000];
const UM_MINUTO = 60 * 1000;
const DIAS_NO_GRAFICO = 14;
const FRAQUEZAS_NA_TELA = 4;
const QUASE_LA_NA_TELA = 4;

const tela = {};
for (const elemento of document.querySelectorAll("[id]")) {
    tela[elemento.id] = elemento;
}

let jogador = ler("jogador", null);
let dificuldade = ler("dificuldade", "easier");
let idioma = ler("idioma", navigator.language.startsWith("pt") ? "pt" : "en");
let quadro = null;
let ultimaExibicao = null;
let avisos = {};
let resumosDeHoje = new Map();
let rodada = 0;
let aba = "hoje";
let areaAberta = AREAS[0];
let diaEscolhido = null;
let buscando = false;
let ultimaBusca = 0;
let esperaDaTroca = 0;
const buscasRecentes = new Map();
let niveis = {};
let procurouNiveis = false;

function ler(chave, padrao) {
    try {
        return JSON.parse(localStorage.getItem("artemis-" + chave)) ?? padrao;
    } catch {
        return padrao;
    }
}

function guardar(chave, valor) {
    localStorage.setItem("artemis-" + chave, JSON.stringify(valor));
}

const errosMostrados = new Set();

function chamar(nome, ...valores) {
    const funcao = window[nome];
    if (typeof funcao !== "function") return undefined;
    try {
        return funcao(...valores);
    } catch (erro) {
        if (!errosMostrados.has(nome)) {
            errosMostrados.add(nome);
            console.error("Erro dentro de " + nome + ":", erro);
        }
        return undefined;
    }
}

function numeroDe(nome, ...valores) {
    const resposta = chamar(nome, ...valores);
    return Number.isFinite(resposta) ? resposta : null;
}

function porcentagemDe(nota, cenario) {
    return numeroDe("calcularPorcentagem", nota, cenario.metas[0], cenario.metas.at(-1));
}

function frase(chave, ...valores) {
    const texto = TEXTOS[idioma][chave];
    return typeof texto === "function" ? texto(...valores) : texto;
}

function semNegrito(texto) {
    return texto.replaceAll("*", "");
}

function comNegrito(texto) {
    return texto.split("*").map((parte, posicao) => (posicao % 2 ? criar("strong", "", parte) : parte));
}

function avisar(lugar, chave, ...valores) {
    avisos[lugar] = { chave, valores };
    tela[lugar].textContent = chave ? frase(chave, ...valores) : "";
}

function diaDe(data) {
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");
    return data.getFullYear() + "-" + mes + "-" + dia;
}

function escreverDia(dia) {
    const [ano, mes, numero] = dia.split("-").map(Number);
    return new Date(ano, mes - 1, numero).toLocaleDateString(frase("regiao"), frase("formatoDoDia"));
}

function escreverNota(nota) {
    const casas = nota < 1000 ? 10 : 1;
    return (Math.floor(nota * casas + 0.001) / casas).toLocaleString(frase("regiao"));
}

function escreverFalta(quanto) {
    const casas = quanto < 100 ? 10 : 1;
    return (Math.ceil(quanto * casas - 0.001) / casas).toLocaleString(frase("regiao"));
}

function arredondar(porcentagem) {
    return Math.max(0, Math.floor(porcentagem + 0.0001));
}

function escreverPorcentagem(valor) {
    return valor === null ? "—" : arredondar(valor) + "%";
}

function contar(quantidade, chave) {
    return quantidade + " " + frase(chave, quantidade);
}

function escreverQuando(tentativa) {
    return tentativa.dia === diaDe(new Date()) ? frase("noDiaDeHoje") : escreverDia(tentativa.dia);
}

function criar(etiqueta, classe, texto) {
    const elemento = document.createElement(etiqueta);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

function criarSvg(etiqueta, atributos = {}, texto) {
    const elemento = document.createElementNS("http://www.w3.org/2000/svg", etiqueta);
    for (const [nome, valor] of Object.entries(atributos)) elemento.setAttribute(nome, valor);
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

function criarIcone(nome) {
    const icone = criarSvg("svg", { "aria-hidden": "true" });
    icone.append(criarSvg("use", { href: "#icone-" + nome }));
    return icone;
}

async function pedir(caminho, parametros) {
    const endereco = KOVAAKS + "/" + caminho + "?" + new URLSearchParams(parametros);
    const resposta = await fetch(endereco, { signal: AbortSignal.timeout(20000) });
    const dados = await resposta.json();
    if (dados.error) {
        const erro = new Error(dados.error);
        erro.naoExiste = /does not exist/i.test(dados.error);
        throw erro;
    }
    if (!resposta.ok) throw new Error("Resposta " + resposta.status);
    return dados;
}

async function buscarQuadro(nivelPedido) {
    const dados = await pedir("benchmarks/player-progress-rank-benchmark", {
        benchmarkId: BENCHMARKS[nivelPedido],
        steamId: jogador.steamId,
        page: 0,
        max: 100
    });
    const ranks = dados.ranks.slice(1);
    const grupos = AREAS.flatMap((area) => area.grupos.map((chave) => {
        const nome = NOMES_DOS_GRUPOS[chave] ?? chave;
        const cenarios = Object.entries(dados.categories[chave].scenarios).map(([nomeDoCenario, cenario]) => ({
            nome: nomeDoCenario,
            grupo: area.nome + " · " + nome,
            metas: cenario.rank_maxes,
            ranks,
            recorde: cenario.score / 100,
            tentativas: []
        }));
        const nivel = Math.max(...cenarios.map(nivelDo));
        return {
            nome,
            area,
            id: "grupo-" + chave.toLowerCase().replace(" ", "-"),
            nivel,
            rank: ranks[Math.floor(nivel) - 1] ?? SEM_RANK,
            cenarios
        };
    }));
    const cenarios = grupos.flatMap((grupo) => grupo.cenarios);
    const rankGeral = Math.floor(Math.min(...grupos.map((grupo) => grupo.nivel)));
    return {
        dificuldade: nivelPedido,
        quando: Date.now(),
        ranks,
        grupos,
        cenarios,
        rank: ranks[rankGeral - 1] ?? SEM_RANK,
        proximoRank: ranks[rankGeral],
        fraquezas: grupos
            .filter((grupo) => Math.floor(grupo.nivel) === rankGeral && rankGeral < ranks.length)
            .sort((a, b) => a.nivel - b.nivel),
        noRank: cenarios.filter((cenario) => nivelDo(cenario) >= rankGeral).length
    };
}

function nivelDo(cenario) {
    const alcancadas = cenario.metas.filter((meta) => cenario.recorde >= meta).length;
    if (alcancadas === cenario.metas.length) return alcancadas;
    const anterior = alcancadas === 0 ? 0 : cenario.metas[alcancadas - 1];
    const andado = numeroDe("calcularPorcentagem", cenario.recorde, anterior, cenario.metas[alcancadas]) ?? 0;
    return alcancadas + Math.min(0.999, Math.max(0, andado / 100));
}

async function pedirComPaciencia(caminho, parametros, aindaVale) {
    for (const espera of ESPERAS_PARA_TENTAR_DE_NOVO) {
        try {
            return await pedir(caminho, parametros);
        } catch (erro) {
            if (erro.naoExiste || !aindaVale()) throw erro;
            await new Promise((continuar) => setTimeout(continuar, espera));
        }
    }
    return pedir(caminho, parametros);
}

async function buscarTentativas(cenario, aindaVale) {
    const dados = await pedirComPaciencia("user/scenario/last-scores/by-name", {
        username: jogador.usuario,
        scenarioName: cenario.nome
    }, aindaVale);
    return dados
        .map((item) => ({ nota: item.score, quando: Number(item.attributes.epoch) }))
        .sort((a, b) => a.quando - b.quando)
        .map((item) => ({ nota: item.nota, dia: diaDe(new Date(item.quando)) }));
}

async function carregar() {
    if (!jogador) return;
    const minhaRodada = ++rodada;
    const aindaVale = () => minhaRodada === rodada;
    buscando = true;
    ultimaBusca = Date.now();
    tela.atualizar.disabled = true;
    avisar("situacao", "buscando");

    try {
        const novo = await buscarQuadro(dificuldade);
        if (!aindaVale()) return;
        const primeiraVez = !quadro || quadro.dificuldade !== dificuldade;
        if (primeiraVez) mostrarQuadro(novo);
        await buscarNiveis(novo, aindaVale);
        if (!aindaVale()) return;

        const jogados = novo.cenarios.filter((cenario) => cenario.recorde > 0);
        const fila = [...jogados];
        let falhas = 0;
        const trabalhar = async () => {
            while (fila.length && aindaVale()) {
                const cenario = fila.shift();
                try {
                    cenario.tentativas = await buscarTentativas(cenario, aindaVale);
                } catch (erro) {
                    falhas++;
                    console.warn("Sem resposta para " + cenario.nome, erro);
                }
                if (aindaVale()) {
                    avisar("situacao", "progresso", jogados.length - fila.length, jogados.length);
                }
            }
        };
        await Promise.all(Array.from({ length: BUSCAS_AO_MESMO_TEMPO }, trabalhar));
        if (!aindaVale()) return;

        if (!falhas) buscasRecentes.set(dificuldade, { quadro: novo, quando: Date.now() });
        mostrarTreino(novo, falhas, new Date());
    } catch (erro) {
        if (!aindaVale()) return;
        console.error(erro);
        avisar("situacao", null);
        avisar("aviso", "kovaaksFora");
    } finally {
        if (aindaVale()) {
            buscando = false;
            tela.atualizar.disabled = false;
        }
    }
}

async function buscarNiveis(novo, aindaVale) {
    niveis[novo.dificuldade] = novo;
    for (const nivel of Object.keys(BENCHMARKS)) {
        if (niveis[nivel] && Date.now() - niveis[nivel].quando < UM_MINUTO) continue;
        try {
            const outro = await buscarQuadro(nivel);
            if (!aindaVale()) return;
            niveis[nivel] = outro;
        } catch (erro) {
            if (!aindaVale()) return;
            console.warn("Sem resposta para o nível " + nivel, erro);
        }
    }
    procurouNiveis = true;
    desenharPlano();
}

function quantasChegaram({ nivel, rank }) {
    const degrau = niveis[nivel].ranks.findIndex((item) => item.name === rank) + 1;
    return niveis[nivel].grupos.filter((grupo) => Math.floor(grupo.nivel) >= degrau).length;
}

function acharEtapa() {
    if (!niveis.easier || !niveis.medium || !niveis.hard) return null;
    for (let posicao = ETAPAS.length - 1; posicao > 0; posicao--) {
        const { entrada, treino } = ETAPAS[posicao];
        const jaTemRank = niveis[treino.at(-1).nivel].rank !== SEM_RANK;
        if (jaTemRank || quantasChegaram(entrada) === niveis[entrada.nivel].grupos.length) return posicao;
    }
    return 0;
}

function mostrarQuadro(novo) {
    const trocou = !quadro || quadro.dificuldade !== novo.dificuldade;
    quadro = novo;
    ultimaExibicao = null;
    resumosDeHoje = new Map();
    tela.painel.hidden = false;
    if (trocou) {
        desenharAlvo();
        tela.hoje.replaceChildren();
        tela.dias.replaceChildren();
    }
    desenharPlano();
    desenharAreas();
    desenharMelhorar();
    destacarNoAlvo();
}

function mostrarTreino(novo, falhas, quando) {
    const trocou = quadro !== novo;
    quadro = novo;
    if (trocou) desenharAlvo();
    tela.painel.hidden = false;
    ultimaExibicao = { falhas, quando };
    avisar("aviso", falhas ? "falhas" : null, falhas);
    desenharPlano();
    desenharHoje(falhas === 0);
    desenharPlaylists();
    desenharDias();
    desenharAreas();
    desenharMelhorar();
    destacarNoAlvo();
    avisos.situacao = null;
    tela.situacao.textContent = quando.toLocaleTimeString(frase("regiao"), frase("formatoDaHora"));
}

function trocarDificuldade(nova) {
    dificuldade = nova;
    guardar("dificuldade", dificuldade);
    desenharPlaylists();
    if (!jogador) return;
    rodada++;
    buscando = false;
    tela.atualizar.disabled = false;
    avisar("aviso", null);
    clearTimeout(esperaDaTroca);

    const recente = buscasRecentes.get(dificuldade);
    if (recente && Date.now() - recente.quando < UM_MINUTO) {
        mostrarTreino(recente.quadro, 0, new Date(recente.quando));
        return;
    }
    avisar("situacao", "buscando");
    esperaDaTroca = setTimeout(carregar, 300);
}

function recordeAntesDeHoje(cenario, notasDeHoje, outrasNotas, salvo, hoje) {
    const melhorDeHoje = Math.max(0, ...notasDeHoje);
    if (cenario.recorde > melhorDeHoje + 0.02) return cenario.recorde;
    const guardado = salvo ? (salvo.dia === hoje ? salvo.antes : salvo.nota) : 0;
    const recordeAtrasado = cenario.recorde < melhorDeHoje - 0.02 && !notasDeHoje.includes(cenario.recorde);
    return Math.max(guardado, recordeAtrasado ? cenario.recorde : 0, ...outrasNotas);
}

function resumirCenario(cenario, salvos, hoje) {
    const deHoje = chamar("separarNotasDeHoje", cenario.tentativas, hoje);
    if (!Array.isArray(deHoje) || !deHoje.every((item) => cenario.tentativas.includes(item))) return null;

    const outras = cenario.tentativas.filter((tentativa) => !deHoje.includes(tentativa));
    const notas = deHoje.map((tentativa) => tentativa.nota);
    const antes = recordeAntesDeHoje(cenario, notas, outras.map((tentativa) => tentativa.nota), salvos[cenario.nome], hoje);
    let recorde = antes;
    let bateu = false;
    for (const nota of notas) {
        if (chamar("ehRecorde", nota, recorde) === true) {
            recorde = nota;
            bateu = true;
        }
    }

    return {
        cenario,
        notas,
        antes,
        bateu,
        misturou: deHoje.some((tentativa) => tentativa.dia !== hoje),
        melhor: Math.max(0, ...notas),
        media: mediaEmPorcentagem(deHoje, cenario),
        mediaDeAntes: mediaEmPorcentagem(outras, cenario)
    };
}

function mediaEmPorcentagem(tentativas, cenario) {
    if (!tentativas.length) return null;
    const porcentagens = tentativas.map((tentativa) => porcentagemDe(tentativa.nota, cenario));
    return porcentagens.includes(null) ? null : numeroDe("calcularMedia", porcentagens);
}

function compararComONormal(resumos) {
    const comparaveis = resumos.filter((resumo) => resumo.media !== null && resumo.mediaDeAntes !== null);
    if (!comparaveis.length) return null;
    const hoje = numeroDe("calcularMedia", comparaveis.map((resumo) => resumo.media));
    const antes = numeroDe("calcularMedia", comparaveis.map((resumo) => resumo.mediaDeAntes));
    return hoje === null || antes === null ? null : Math.round(hoje - antes);
}

function desenharHoje(buscaCompleta) {
    const hoje = diaDe(new Date());
    const chaveRecordes = "recordes-" + jogador.steamId;
    const salvos = ler(chaveRecordes, {});
    const resumos = quadro.cenarios.map((cenario) => resumirCenario(cenario, salvos, hoje));
    resumosDeHoje = new Map();

    if (resumos.includes(null)) {
        tela.hoje.replaceChildren(criar("p", "apoio", frase("faltaFuncao")));
        return;
    }
    if (resumos.some((resumo) => resumo.misturou)) {
        tela.hoje.replaceChildren(criar("p", "apoio", frase("funcaoMisturando")));
        return;
    }

    if (buscaCompleta) guardarRecordes(chaveRecordes, salvos, resumos, hoje);
    const tituloDoTreino = criar("h2", "", frase("seuTreino", NOMES_DOS_NIVEIS[quadro.dificuldade]));
    const jogados = resumos.filter((resumo) => resumo.notas.length);
    for (const resumo of jogados) resumosDeHoje.set(resumo.cenario.nome, resumo);
    if (!jogados.length) {
        tela.hoje.replaceChildren(tituloDoTreino, criar("p", "apoio", frase("semTreino")));
        return;
    }

    const medias = jogados.map((resumo) => resumo.media);
    const media = medias.includes(null) ? null : numeroDe("calcularMedia", medias);
    const sabeRecorde = typeof chamar("ehRecorde", 2, 1) === "boolean";
    const recordes = jogados.filter((resumo) => resumo.bateu);
    const tentativas = jogados.reduce((soma, resumo) => soma + resumo.notas.length, 0);
    const passouDoLimite = jogados.some((resumo) => resumo.notas.length >= MAXIMO_DE_TENTATIVAS);

    const placar = criar("div", "placar");
    const numero = criar("div", "placar-numero", media === null ? "—" : arredondar(media));
    numero.dataset.dica = frase("mediaDoTreino");
    if (media !== null) numero.append(criar("small", "", "%"));
    const contas = criar("div", "contas");
    contas.append(
        desenharConta(jogados.length, frase("cenarios", jogados.length)),
        desenharConta(tentativas + (passouDoLimite ? "+" : ""), frase("tentativas", tentativas)),
        desenharConta(sabeRecorde ? recordes.length : "—", frase("recordes", recordes.length), recordes.length > 0)
    );
    placar.append(numero, contas);

    const partes = [tituloDoTreino, placar];
    const diferenca = compararComONormal(jogados);
    if (diferenca !== null) partes.push(desenharBalanca(diferenca));
    if (recordes.length) {
        const lista = criar("div", "recordes");
        lista.append(...recordes.map(desenharRecorde));
        partes.push(lista);
    }
    tela.hoje.replaceChildren(...partes);

    if (buscaCompleta && media !== null && sabeRecorde) {
        const chaveDias = "dias-" + jogador.steamId + "-" + dificuldade;
        const dias = ler(chaveDias, {});
        dias[hoje] = { media, cenarios: jogados.length, recordes: recordes.length };
        guardar(chaveDias, dias);
    }
}

function desenharConta(valor, nome, estrela) {
    const conta = criar("div");
    const numero = criar("b", "", valor);
    if (estrela) numero.prepend(criarIcone("estrela"));
    conta.append(numero, criar("span", "", nome));
    return conta;
}

function desenharBalanca(diferenca) {
    const balanca = criar("div", "balanca");
    const trilho = criar("div", "balanca-trilho");
    if (diferenca !== 0) {
        const barra = criar("b", diferenca > 0 ? "direita" : "esquerda");
        barra.style.width = Math.min(50, Math.abs(diferenca) * 2.5) + "%";
        barra.style.setProperty("--cor", diferenca > 0 ? "var(--subiu)" : "var(--caiu)");
        trilho.append(barra);
    }
    const legenda = criar("div", "balanca-legenda");
    const pontos = contar(Math.abs(diferenca), "pontos");
    legenda.append(
        criar(diferenca < 0 ? "strong" : "span", "", diferenca < 0 ? "▼ " + pontos : ""),
        criar("span", "", frase("seuNormal")),
        criar(diferenca > 0 ? "strong" : "span", "", diferenca > 0 ? "▲ " + pontos : "")
    );
    balanca.dataset.dica = frase("contraONormal");
    balanca.append(trilho, legenda);
    return balanca;
}

function desenharRecorde(resumo) {
    const recorde = criar("button", "recorde");
    recorde.type = "button";
    recorde.append(criarIcone("estrela"), criar("span", "", resumo.cenario.nome));
    if (resumo.antes) recorde.append(criar("b", "", "+" + escreverFalta(resumo.melhor - resumo.antes)));
    recorde.addEventListener("click", () => abrirDetalhe(resumo.cenario));
    return recorde;
}

function guardarRecordes(chave, salvos, resumos, hoje) {
    for (const { cenario, notas, antes, melhor } of resumos) {
        const salvo = salvos[cenario.nome];
        const recorde = Math.max(cenario.recorde, melhor);
        if (recorde <= (salvo?.nota ?? 0)) continue;
        const feitoHoje = notas.length > 0 && melhor > antes;
        salvos[cenario.nome] = { nota: recorde, antes, dia: feitoHoje ? hoje : null };
    }
    guardar(chave, salvos);
}

function reconstruirDia(dia) {
    const medias = [];
    for (const cenario of quadro.cenarios) {
        const doDia = chamar("separarNotasDeHoje", cenario.tentativas, dia);
        if (!Array.isArray(doDia) || !doDia.length) continue;
        const media = mediaEmPorcentagem(doDia, cenario);
        if (media !== null) medias.push(media);
    }
    const media = medias.length ? numeroDe("calcularMedia", medias) : null;
    return media === null ? null : { media, cenarios: medias.length };
}

function desenharDias() {
    const guardados = ler("dias-" + jogador.steamId + "-" + dificuldade, {});
    const dias = Array.from({ length: DIAS_NO_GRAFICO }, (_, posicao) => {
        const data = new Date();
        data.setHours(12, 0, 0, 0);
        data.setDate(data.getDate() - (DIAS_NO_GRAFICO - 1 - posicao));
        const dia = diaDe(data);
        return { data, dia, treino: guardados[dia] ?? reconstruirDia(dia) };
    });
    const maior = Math.max(100, ...dias.map(({ treino }) => treino?.media ?? 0));

    const colunas = criar("div", "colunas");
    for (const { data, dia, treino } of dias) {
        const coluna = criar("div", dia === diaDe(new Date()) ? "dia hoje" : "dia");
        const trilho = criar("div", treino ? "dia-trilho" : "dia-trilho vazio");
        const barra = criar("b");
        trilho.append(barra);
        let dica = escreverDia(dia) + "\n" + frase("diaSemTreino");
        if (treino) {
            const altura = Math.max(4, (treino.media / maior) * 82);
            barra.style.height = altura + "%";
            dica = escreverDia(dia) + "\n" + frase("diaComTreino", escreverPorcentagem(treino.media), treino.cenarios);
            if (treino.recordes) {
                const estrela = criarIcone("estrela");
                estrela.style.bottom = "calc(" + altura + "% + 3px)";
                trilho.append(estrela);
                dica += "\n" + contar(treino.recordes, "recordes");
            }
        }
        coluna.dataset.dica = dica;
        coluna.tabIndex = 0;
        coluna.setAttribute("role", "img");
        coluna.setAttribute("aria-label", dica.replaceAll("\n", ". "));
        coluna.append(trilho, criar("span", "", data.toLocaleDateString(frase("regiao"), { weekday: "narrow" })));
        colunas.append(coluna);
    }
    tela.dias.replaceChildren(colunas);
}

const CENTRO = { x: 260, y: 250 };
const RAIO_DO_MIOLO = 52;
const RAIO_DO_ALVO = 178;
const VAO_ENTRE_AREAS = 7;

function ponto(raio, angulo) {
    const radianos = ((angulo - 90) * Math.PI) / 180;
    return (CENTRO.x + raio * Math.cos(radianos)).toFixed(2) + " " + (CENTRO.y + raio * Math.sin(radianos)).toFixed(2);
}

function desenharCasa(dentro, fora, inicio, fim, vao) {
    const folga = (raio) => (Math.asin(vao / raio) * 180) / Math.PI;
    const a = inicio + folga(fora);
    const b = fim - folga(fora);
    const c = fim - folga(dentro);
    const d = inicio + folga(dentro);
    return "M" + ponto(fora, a) + "A" + fora + " " + fora + " 0 0 1 " + ponto(fora, b) +
        "L" + ponto(dentro, c) + "A" + dentro + " " + dentro + " 0 0 0 " + ponto(dentro, d) + "Z";
}

function letraSobre(cor) {
    const [r, g, b] = [1, 3, 5].map((posicao) => parseInt(cor.slice(posicao, posicao + 2), 16));
    return 0.299 * r + 0.587 * g + 0.114 * b > 130 ? "#0c0e13" : "#ffffff";
}

function desenharAlvo() {
    const { ranks, grupos, rank, noRank, cenarios } = quadro;
    const alvo = criarSvg("svg", { viewBox: "0 0 520 500", class: "alvo", role: "group", "aria-label": frase("alvo", rank.name) });
    const larguraDaFatia = (360 - VAO_ENTRE_AREAS * AREAS.length) / grupos.length;
    const altura = (RAIO_DO_ALVO - RAIO_DO_MIOLO) / ranks.length;
    const menor = Math.min(...grupos.map((grupo) => grupo.nivel));
    const temUmMaisFraco = menor > 0 && menor < ranks.length && grupos.filter((grupo) => grupo.nivel === menor).length === 1;
    let angulo = VAO_ENTRE_AREAS / 2;

    grupos.forEach((grupo, ordem) => {
        if (ordem > 0 && grupos[ordem - 1].area !== grupo.area) angulo += VAO_ENTRE_AREAS;
        const fim = angulo + larguraDaFatia;
        const maisFraca = temUmMaisFraco && grupo.nivel === menor;
        const fatia = criarSvg("a", {
            href: "#" + grupo.id,
            class: maisFraca ? "fatia foco" : "fatia",
            style: "--ordem:" + ordem,
            "aria-label": grupo.area.nome + ", " + grupo.nome + ": " + grupo.rank.name + (maisFraca ? ". " + frase("seuMaisFraco") : "")
        });
        fatia.dataset.dica = grupo.area.nome + " · " + grupo.nome + "\n" + grupo.rank.name + (maisFraca ? "\n" + frase("seuMaisFraco") : "");

        fatia.dataset.grupo = grupo.id;
        const casas = criarSvg("g", { class: "casas" });
        ranks.forEach((rankDaCasa, posicao) => {
            const dentro = RAIO_DO_MIOLO + 4 + posicao * altura;
            const fora = dentro + altura - 2;
            const cheio = Math.min(1, Math.max(0, grupo.nivel - posicao));
            if (cheio < 1) casas.append(criarSvg("path", { d: desenharCasa(dentro, fora, angulo, fim, 1.5), class: "casa-vazia" }));
            if (cheio > 0.04) {
                casas.append(criarSvg("path", {
                    d: desenharCasa(dentro, dentro + (fora - dentro) * cheio, angulo, fim, 1.5),
                    fill: rankDaCasa.color,
                    opacity: cheio < 1 ? 0.5 : 1
                }));
            }
        });

        const meio = (angulo + fim) / 2;
        const [x, y] = ponto(RAIO_DO_ALVO + 18, meio).split(" ").map(Number);
        const lado = Math.sin((meio * Math.PI) / 180);
        const ancora = lado > 0.25 ? "start" : lado < -0.25 ? "end" : "middle";
        const nome = criarSvg("text", { x, y: y + 5, "text-anchor": ancora }, grupo.nome);

        fatia.append(casas, criarSvg("path", { d: desenharCasa(RAIO_DO_MIOLO, RAIO_DO_ALVO + 6, angulo, fim, 0.5), class: "area-do-clique" }), nome);
        if (maisFraca) {
            const alturaDoTexto = y < CENTRO.y ? y - 12 : y + 21;
            fatia.append(criarSvg("text", { x, y: alturaDoTexto, "text-anchor": ancora, class: "mais-fraco" }, frase("maisFraco")));
        }
        fatia.addEventListener("click", (evento) => {
            evento.preventDefault();
            irParaGrupo(grupo.id);
        });
        alvo.append(fatia);
        angulo = fim;
    });

    const cantos = [[516, 20, "end"], [516, 492, "end"], [4, 492, "start"], [4, 20, "start"]];
    AREAS.forEach((area, posicao) => {
        const [x, y, lado] = cantos[posicao];
        alvo.append(criarSvg("text", { x, y, "text-anchor": lado, class: "canto", "aria-hidden": "true" }, area.nome));
    });

    const temRank = rank !== SEM_RANK;
    const completo = noRank === cenarios.length;
    const linhasDaConta = completo ? [frase("completo")] : [frase("progresso", noRank, cenarios.length), frase("cenarios", cenarios.length)];
    const alturaDoNome = temRank ? (completo ? 4 : -3) : 9;
    alvo.append(
        criarSvg("circle", { cx: CENTRO.x, cy: CENTRO.y, r: RAIO_DO_MIOLO - 2, fill: temRank ? rank.color : "#20242d" }),
        criarSvg("text", { x: CENTRO.x, y: CENTRO.y + alturaDoNome, class: "miolo-nome", fill: temRank ? letraSobre(rank.color) : "#a3a9b6" }, rank.name)
    );
    if (temRank) {
        const conta = linhasDaConta.map((linha, posicao) => criarSvg("text", {
            x: CENTRO.x,
            y: CENTRO.y + alturaDoNome + 18 + posicao * 14,
            class: "miolo-conta",
            fill: letraSobre(rank.color)
        }, linha));
        const miolo = criarSvg("circle", { cx: CENTRO.x, cy: CENTRO.y, r: RAIO_DO_MIOLO - 2, fill: "transparent" });
        miolo.dataset.dica = rank.name + (completo ? " " + frase("completo") : "") + "\n" + frase("noRank", noRank, cenarios.length, rank.name);
        alvo.append(...conta, miolo);
    }
    tela.alvo.replaceChildren(alvo);

    tela.escala.replaceChildren(...ranks.map((item) => {
        const degrau = criar("li", item === rank ? "atual" : "", item.name);
        degrau.style.setProperty("--cor", item.color);
        return degrau;
    }));
}

function desenharAlvoVazio() {
    const alvo = criarSvg("svg", { viewBox: "60 50 400 400", class: "alvo" });
    const fatia = 360 / 14;
    for (let ordem = 0; ordem < 14; ordem++) {
        for (let anel = 0; anel < 8; anel++) {
            const dentro = RAIO_DO_MIOLO + 4 + anel * 15.75;
            alvo.append(criarSvg("path", {
                d: desenharCasa(dentro, dentro + 13.75, ordem * fatia, (ordem + 1) * fatia, 1.5),
                class: "casa-vazia"
            }));
        }
    }
    alvo.append(criarSvg("circle", { cx: CENTRO.x, cy: CENTRO.y, r: RAIO_DO_MIOLO - 2, fill: "#ffcf5c" }));
    tela.alvoVazio.replaceChildren(alvo);
}

function irParaGrupo(id) {
    areaAberta = quadro.grupos.find((grupo) => grupo.id === id).area;
    desenharAreas();
    abrirAba("cenarios");
    const grupo = document.getElementById(id);
    const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
    grupo.scrollIntoView({ behavior: semMovimento ? "auto" : "smooth", block: "nearest" });
    grupo.classList.add("destacado");
    setTimeout(() => grupo.classList.remove("destacado"), 1800);
}

function abrirAba(nova) {
    aba = nova;
    for (const botao of document.querySelectorAll("[data-aba]")) {
        const aberta = botao.dataset.aba === aba;
        botao.setAttribute("aria-selected", aberta);
        botao.tabIndex = aberta ? 0 : -1;
        tela["parte-" + botao.dataset.aba].hidden = !aberta;
    }
    escolherDia(null);
}

function diaEmFoco() {
    return (aba === "playlists" ? diaEscolhido : null) ?? new Date().getDay();
}

function escolherDia(dia) {
    diaEscolhido = dia;
    marcarDiaEscolhido();
    destacarNoAlvo();
}

function marcarDiaEscolhido() {
    for (const linha of tela["parte-playlists"].children) {
        const escolhido = Number(linha.dataset.dia) === diaEmFoco();
        linha.classList.toggle("escolhido", escolhido);
        linha.querySelector(".ver-dicas").setAttribute("aria-pressed", escolhido);
    }
}

function irParaComoJogar() {
    const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const telaEstreita = matchMedia("(max-width: 960px)").matches;
    tela.comoJogar.scrollIntoView({ behavior: semMovimento ? "auto" : "smooth", block: telaEstreita ? "start" : "nearest" });
    tela.comoJogar.classList.add("destacado");
    setTimeout(() => tela.comoJogar.classList.remove("destacado"), 1200);
}

function focoNasFraquezas() {
    return aba === "melhorar" || (aba === "hoje" && new Date().getDay() === 6);
}

function gruposEmFoco() {
    if (aba === "cenarios") return quadro.grupos.filter((grupo) => grupo.area === areaAberta);
    if (focoNasFraquezas()) return quadro.fraquezas;
    const treino = SEMANA.find((item) => item.dia === diaEmFoco());
    if (!treino) return [];
    return quadro.grupos.filter((grupo) => grupo.area.nome === treino.area && treino.grupos.includes(grupo.nome));
}

function destacarNoAlvo() {
    if (!quadro) return;
    const emFoco = gruposEmFoco();
    const acesos = aba === "hoje" || !emFoco.length ? quadro.grupos : emFoco;
    const ids = acesos.map((grupo) => grupo.id);
    for (const fatia of tela.alvo.querySelectorAll(".fatia")) {
        fatia.classList.toggle("apagada", !ids.includes(fatia.dataset.grupo));
    }
    desenharComoJogar(emFoco.slice(0, FRAQUEZAS_NA_TELA));
}

function desenharComoJogar(grupos) {
    tela.comoJogar.hidden = !grupos.length;
    if (!grupos.length) return;
    const dicas = frase("comoJogar");
    const area = grupos[0].area;
    const mesmaArea = grupos.every((grupo) => grupo.area === area);
    if (focoNasFraquezas()) tela.tituloJogar.textContent = frase("comoJogarFraquezas");
    else if (aba === "playlists") tela.tituloJogar.textContent = frase("comoJogarDia", frase("diasDaSemana")[diaEmFoco()], area.nome);
    else tela.tituloJogar.textContent = frase("comoJogarArea", area.nome);
    tela.jogarGeral.textContent = (mesmaArea && dicas[area.nome].geral) || "";
    tela.jogarSensibilidade.textContent = (mesmaArea && dicas[area.nome].sensibilidade) || "";
    tela.jogarGrupos.replaceChildren(...grupos.map((grupo) => {
        const cartao = criar("div", "jogar-grupo");
        const nome = criar("h3", "", grupo.nome);
        nome.prepend(criarIcone(grupo.area.icone));
        if (!mesmaArea) nome.append(criar("small", "", grupo.area.nome));
        cartao.append(nome, criar("p", "", dicas[grupo.area.nome].grupos[grupo.nome]));
        return cartao;
    }));
}

function situacaoDo(cenario) {
    const alcancadas = cenario.metas.filter((meta) => cenario.recorde >= meta).length;
    return {
        alcancadas,
        rank: cenario.ranks[alcancadas - 1] ?? SEM_RANK,
        proximo: cenario.ranks[alcancadas],
        falta: cenario.metas[alcancadas] - cenario.recorde,
        jogou: cenario.recorde > 0
    };
}

function desenharAreas() {
    tela.escolhaArea.replaceChildren(...AREAS.map((area) => {
        const botao = criar("button");
        botao.type = "button";
        botao.setAttribute("aria-pressed", area === areaAberta);
        botao.append(criarIcone(area.icone), criar("span", "", area.nome));
        botao.addEventListener("click", () => {
            areaAberta = area;
            desenharAreas();
            destacarNoAlvo();
            tela.escolhaArea.children[AREAS.indexOf(area)].focus({ preventScroll: true });
        });
        return botao;
    }));
    tela.areas.replaceChildren(...quadro.grupos.filter((grupo) => grupo.area === areaAberta).map((grupo) => {
        const linha = criar("div", "grupo");
        linha.id = grupo.id;
        linha.style.setProperty("--cor", grupo.rank.color);
        linha.append(criar("h3", "", grupo.nome), ...grupo.cenarios.map(desenharCenario));
        return linha;
    }));
}

function desenharPlaylists() {
    tela["parte-playlists"].replaceChildren(...SEMANA.map((treino) => {
        const playlist = PLAYLISTS[dificuldade][treino.dia];
        const nomeDoDia = frase("diasDaSemana")[treino.dia];
        const ehHoje = treino.dia === new Date().getDay();
        const linha = criar("section", "playlist");
        linha.dataset.dia = treino.dia;
        linha.addEventListener("click", (evento) => {
            if (!evento.target.closest("button, code")) escolherDia(treino.dia);
        });

        const dia = criar("h2", "", nomeDoDia);
        if (ehHoje) dia.append(criar("small", "", frase("noDiaDeHoje")));

        const treinoDoDia = criar("div", "playlist-treino");
        const area = criar("b");
        area.append(criarIcone(iconeDaArea(treino.area)), treino.area);
        const codigo = criarCodigo(playlist);
        treinoDoDia.append(area, criar("span", "", treino.grupos.join(", ")), codigo);

        const verDicas = criar("button", "ver-dicas", frase("comoJogarBotao"));
        verDicas.type = "button";
        verDicas.setAttribute("aria-label", frase("comoJogarDia", nomeDoDia, treino.area));
        verDicas.addEventListener("click", () => {
            escolherDia(treino.dia);
            irParaComoJogar();
        });

        const botoes = criar("div", "playlist-botoes");
        botoes.append(criarBotaoDeCopiar(codigo, frase("copiarPlaylist", nomeDoDia)), verDicas);
        linha.append(dia, treinoDoDia, botoes);
        return linha;
    }));
    marcarDiaEscolhido();
}

function iconeDaArea(nome) {
    return AREAS.find((area) => area.nome === nome).icone;
}

function criarCodigo(playlist) {
    const codigo = criar("code", "", playlist.codigo);
    codigo.dataset.dica = frase("nomeNoJogo", playlist.nome);
    return codigo;
}

function criarBotaoDeCopiar(codigo, rotulo) {
    const botao = criar("button", "copiar");
    botao.type = "button";
    botao.setAttribute("aria-label", rotulo);
    botao.append(criarIcone("copiar"), criar("span", "", frase("copiar")));
    botao.addEventListener("click", () => copiarCodigo(botao, codigo));
    return botao;
}

function desenharPlano() {
    const chave = "etapa-" + jogador.steamId;
    const achada = acharEtapa();
    if (achada !== null) guardar(chave, achada);
    const etapa = achada ?? ler(chave, null);
    const diaDaSemana = new Date().getDay();
    const treino = SEMANA.find((item) => item.dia === diaDaSemana);

    const titulo = criar("h2", "plano-titulo", frase("diasDaSemana")[diaDaSemana] + ": ");
    const partes = [titulo];
    if (treino) {
        titulo.append(treino.area);
        titulo.prepend(criarIcone(iconeDaArea(treino.area)));
        partes.push(criar("p", "apoio", treino.grupos.join(", ")));
        if (etapa === null) partes.push(criar("p", "apoio", frase(procurouNiveis ? "semNivel" : "vendoNivel")));
        else partes.push(desenharPassos(ETAPAS[etapa].treino, diaDaSemana));
        if (treino.grupos.includes("Fingertip")) partes.push(criar("p", "apoio", frase("avisoFingertip")));
    } else if (diaDaSemana === 6) {
        titulo.append(frase("pontoFraco"));
        const botao = criar("button", "copiar ver-fraquezas", frase("verOndeMelhorar"));
        botao.type = "button";
        botao.addEventListener("click", () => {
            abrirAba("melhorar");
            tela["aba-melhorar"].focus();
        });
        partes.push(criar("p", "apoio", frase("joguePontoFraco")), botao);
    } else {
        titulo.append(frase("folga"));
        partes.push(criar("p", "apoio", frase("descanse", SEMANA[0].area)));
    }
    tela.plano.replaceChildren(...partes);
    desenharGuia(etapa);
}

function desenharPassos(treino, diaDaSemana) {
    const passos = criar("ol", treino.length > 1 ? "passos numerados" : "passos");
    passos.append(...treino.map(({ nivel, rodadas, motivo }) => {
        const passo = criar("li", "passo " + nivel);
        const texto = criar("div", "playlist-treino");
        const codigo = criarCodigo(PLAYLISTS[nivel][diaDaSemana]);
        texto.append(
            criar("h3", "", NOMES_DOS_NIVEIS[nivel]),
            criar("strong", "", frase("rodadas", rodadas)),
            criar("span", "", frase(motivo)),
            codigo
        );
        passo.append(texto, criarBotaoDeCopiar(codigo, frase("copiarNivel", NOMES_DOS_NIVEIS[nivel])));
        return passo;
    }));
    return passos;
}

function desenharGuia(etapaAtual) {
    tela.etapas.replaceChildren(...ETAPAS.map(({ entrada, treino }, posicao) => {
        const etapa = criar("li", posicao === etapaAtual ? "etapa atual" : "etapa");
        const nomes = criar("div", "etapa-niveis");
        for (const { nivel } of treino) nomes.append(criar("b", "nivel " + nivel, NOMES_DOS_NIVEIS[nivel]));
        const texto = criar("p");
        texto.append(...comNegrito(frase("etapas")[posicao]));
        etapa.append(nomes, texto);

        if (posicao === etapaAtual) {
            etapa.setAttribute("aria-current", "step");
            etapa.append(criar("strong", "etapa-aqui", frase("voceEstaAqui")));
        } else if (posicao === etapaAtual + 1 && etapaAtual !== null && niveis[entrada.nivel]) {
            etapa.append(desenharProgressoDaEtapa(entrada));
        }
        return etapa;
    }));

    tela.motivos.replaceChildren(...frase("motivos").map(([titulo, texto]) => {
        const motivo = criar("div");
        motivo.append(criar("h3", "", titulo), criar("p", "apoio", texto));
        return motivo;
    }));
}

function desenharProgressoDaEtapa(entrada) {
    const { grupos, ranks } = niveis[entrada.nivel];
    const chegaram = quantasChegaram(entrada);
    const progresso = criar("div", "etapa-progresso");
    const riscos = criar("div", "etapa-riscos");
    riscos.style.setProperty("--cor", ranks.find((rank) => rank.name === entrada.rank).color);
    riscos.append(...grupos.map((_, posicao) => criar("i", posicao < chegaram ? "cheio" : "")));
    progresso.append(riscos, criar("span", "", frase("subcategoriasEm", chegaram, grupos.length, entrada.rank)));
    return progresso;
}

async function copiarCodigo(botao, codigo) {
    try {
        await navigator.clipboard.writeText(codigo.textContent);
    } catch {
        getSelection().selectAllChildren(codigo);
        return;
    }
    botao.classList.add("copiado");
    botao.replaceChildren(criarIcone("feito"), criar("span", "", frase("copiado")));
    clearTimeout(botao.espera);
    botao.espera = setTimeout(() => {
        botao.classList.remove("copiado");
        botao.replaceChildren(criarIcone("copiar"), criar("span", "", frase("copiar")));
    }, 1800);
}

function desenharMelhorar() {
    const { fraquezas, proximoRank, cenarios, ranks, noRank } = quadro;
    const partes = [];

    if (fraquezas.length) {
        const bloco = criar("section", "bloco");
        bloco.append(criar("h2", "", frase("separam", fraquezas.length, proximoRank.name)));
        bloco.append(...fraquezas.slice(0, FRAQUEZAS_NA_TELA).map(desenharFraqueza));
        const sobra = fraquezas.length - FRAQUEZAS_NA_TELA;
        if (sobra > 0) bloco.append(criar("p", "apoio", frase("eMais", sobra)));
        partes.push(bloco);
    }

    const perto = escolherQuaseLa(cenarios);
    if (!perto) {
        partes.push(criar("p", "apoio", frase("funcaoSemCenario")));
    } else if (perto.length) {
        const bloco = criar("section", "bloco");
        const lista = criar("div", "quase-la");
        lista.append(...perto.map(desenharQuaseLa));
        bloco.append(criar("h2", "", proximoRank ? frase("quaseLa") : frase("separamDoCompleto", cenarios.length - noRank, ranks.at(-1).name)), lista);
        partes.push(bloco);
    }

    if (!partes.length) partes.push(criar("p", "apoio", frase("tudoNoMaximo", ranks.at(-1).name)));
    tela["parte-melhorar"].replaceChildren(...partes);
}

function escolherQuaseLa(cenarios) {
    let candidatos = cenarios
        .filter((cenario) => cenario.recorde > 0 && situacaoDo(cenario).proximo)
        .map((cenario) => ({ nome: cenario.nome, porcentagem: (nivelDo(cenario) % 1) * 100 }))
        .filter((candidato) => candidato.porcentagem > 0);
    const escolhidos = [];
    while (candidatos.length && escolhidos.length < QUASE_LA_NA_TELA) {
        const escolhido = typeof window.acharMaisPerto === "function"
            ? chamar("acharMaisPerto", [...candidatos])
            : [...candidatos].sort((a, b) => b.porcentagem - a.porcentagem)[0];
        if (!candidatos.includes(escolhido)) return null;
        escolhidos.push(cenarios.find((cenario) => cenario.nome === escolhido.nome));
        candidatos = candidatos.filter((candidato) => candidato !== escolhido);
    }
    return escolhidos;
}

function desenharFraqueza(grupo) {
    const cenario = grupo.cenarios.reduce((melhor, atual) => (nivelDo(atual) > nivelDo(melhor) ? atual : melhor));
    const situacao = situacaoDo(cenario);
    const botao = criar("button", "fraqueza");
    botao.type = "button";

    const nome = criar("span", "fraqueza-nome");
    nome.append(criar("b", "", grupo.nome), criar("small", "", grupo.area.nome));

    const degraus = criar("span", "fraqueza-degraus");
    cenario.ranks.forEach((rank, posicao) => {
        const degrau = criar("i", posicao === situacao.alcancadas ? "andando" : "");
        degrau.style.setProperty("--cor", rank.color);
        degrau.style.setProperty("--cheio", Math.min(1, Math.max(0, grupo.nivel - posicao)) * 100 + "%");
        degraus.append(degrau);
    });

    const falta = criar("span", "fraqueza-falta");
    falta.append(criar("span", "", cenario.nome), criar("span", "", ""));
    falta.lastChild.append(...comNegrito(frase("faltam", escreverFalta(situacao.falta), situacao.proximo.name)));

    botao.append(criarIcone(grupo.area.icone), nome, degraus, falta);
    botao.addEventListener("click", () => irParaGrupo(grupo.id));
    return botao;
}

function desenharQuaseLa(cenario) {
    const situacao = situacaoDo(cenario);
    const botao = criar("button", "cenario");
    botao.type = "button";
    botao.style.setProperty("--cor", situacao.proximo.color);
    const falta = criar("span", "quase-la-falta");
    falta.append(...comNegrito(frase("faltam", escreverFalta(situacao.falta), situacao.proximo.name)));
    botao.append(criarAnel((nivelDo(cenario) % 1) * 100), falta, criar("span", "cenario-nome", cenario.nome));
    botao.addEventListener("click", () => abrirDetalhe(cenario));
    return botao;
}

function criarAnel(porcentagem, riscos = []) {
    const raio = 35;
    const volta = 2 * Math.PI * raio;
    const anel = criarSvg("svg", { viewBox: "0 0 78 78", class: "anel", "aria-hidden": "true" });
    anel.append(criarSvg("circle", { cx: 39, cy: 39, r: raio, class: "anel-fundo" }));
    if (porcentagem !== null) {
        const cheio = Math.min(100, Math.max(0, porcentagem)) / 100;
        if (cheio === 1) anel.append(criarSvg("circle", { cx: 39, cy: 39, r: raio - 4, class: "anel-brilho" }));
        anel.append(criarSvg("circle", {
            cx: 39,
            cy: 39,
            r: raio,
            class: "anel-cheio",
            "stroke-dasharray": cheio * volta + " " + volta,
            transform: "rotate(-90 39 39)"
        }));
    }
    for (const risco of riscos) {
        if (risco === null) break;
        anel.append(criarSvg("line", { x1: 39, x2: 39, y1: -0.5, y2: 8.5, class: "anel-risco", transform: "rotate(" + risco * 3.6 + " 39 39)" }));
    }
    anel.append(criarSvg("text", { x: 39, y: 47, class: porcentagem === null ? "sem-nota" : "" }, escreverPorcentagem(porcentagem)));
    return anel;
}

function desenharAnel(cenario, situacao) {
    const porcentagem = situacao.jogou ? porcentagemDe(cenario.recorde, cenario) : null;
    return criarAnel(porcentagem, cenario.metas.slice(0, -1).map((meta) => porcentagemDe(meta, cenario)));
}

function desenharCenario(cenario) {
    const situacao = situacaoDo(cenario);
    const resumo = resumosDeHoje.get(cenario.nome);
    const botao = criar("button", "cenario");
    botao.type = "button";
    botao.style.setProperty("--cor", situacao.rank.color);
    botao.append(desenharAnel(cenario, situacao), criar("span", "cenario-nome", cenario.nome));
    if (resumo) {
        const selo = criar("span", resumo.bateu ? "selo novo" : "selo so-hoje");
        if (resumo.bateu) selo.append(criarIcone("estrela"));
        botao.append(selo);
    }

    const linhas = [cenario.nome, situacao.jogou ? frase("rankERecorde", situacao.rank.name, escreverNota(cenario.recorde)) : frase("naoJogado")];
    if (situacao.jogou && situacao.proximo) linhas.push(semNegrito(frase("faltam", escreverFalta(situacao.falta), situacao.proximo.name)));
    if (resumo) linhas.push(frase(resumo.bateu ? "recordeNovoHoje" : "jogadoHoje"));
    botao.dataset.dica = linhas.join("\n");
    botao.setAttribute("aria-label", linhas.join(". "));
    botao.addEventListener("click", () => abrirDetalhe(cenario));
    return botao;
}

function abrirDetalhe(cenario) {
    const situacao = situacaoDo(cenario);
    tela.detalheGrupo.textContent = cenario.grupo;
    tela.detalheNome.textContent = cenario.nome;

    const placar = criar("div", "detalhe-placar");
    placar.append(criar("b", "", situacao.jogou ? escreverNota(cenario.recorde) : "—"));
    const texto = criar("span");
    if (situacao.proximo) {
        texto.append(...comNegrito(situacao.jogou
            ? frase("faltam", escreverFalta(situacao.falta), situacao.proximo.name)
            : frase("primeiraMeta", escreverNota(cenario.metas[0]), situacao.proximo.name)));
    } else {
        texto.append(...comNegrito(frase("rankMaximo", situacao.rank.name)));
    }
    placar.append(texto);

    const degraus = criar("ol", "degraus");
    cenario.ranks.forEach((rank, posicao) => {
        const degrau = criar("li", posicao === situacao.alcancadas ? "andando" : "");
        const anterior = posicao === 0 ? 0 : cenario.metas[posicao - 1];
        const andado = numeroDe("calcularPorcentagem", cenario.recorde, anterior, cenario.metas[posicao]) ?? 0;
        degrau.style.setProperty("--cor", rank.color);
        degrau.style.setProperty("--cheio", posicao < situacao.alcancadas ? "100%" : posicao === situacao.alcancadas ? Math.max(0, andado) + "%" : "0%");
        degrau.dataset.dica = rank.name + "\n" + frase("aPartirDe", escreverNota(cenario.metas[posicao]));
        degrau.append(criar("i"), escreverNota(cenario.metas[posicao]));
        degraus.append(degrau);
    });

    const partes = [placar, degraus];
    if (cenario.tentativas.length > 1) {
        partes.push(desenharGrafico(cenario));
        if (cenario.tentativas.some((tentativa) => tentativa.dia === diaDe(new Date()))) partes.push(desenharLegendaDosPontos());
    }
    tela.detalheCorpo.replaceChildren(...partes);
    esconderDica();
    tela.detalhe.showModal();
}

function desenharLegendaDosPontos() {
    const legenda = criar("div", "legenda-pontos");
    legenda.append(criar("span", "de-hoje", frase("noDiaDeHoje")), criar("span", "", frase("outrosDias")));
    return legenda;
}

function desenharGrafico(cenario) {
    const largura = 510;
    const altura = 190;
    const margem = { cima: 26, baixo: 12, esquerda: 14, direita: 78 };
    const notas = cenario.tentativas.map((tentativa) => tentativa.nota);
    const maior = Math.max(...notas);
    const menor = Math.min(...notas);
    const folga = (maior - menor || maior * 0.02 || 1) * 0.25;
    const topo = maior + folga;
    const fundo = menor - folga;
    const x = (posicao) => margem.esquerda + (posicao * (largura - margem.esquerda - margem.direita)) / (notas.length - 1);
    const y = (nota) => margem.cima + ((topo - nota) / (topo - fundo)) * (altura - margem.cima - margem.baixo);

    const grafico = criarSvg("svg", {
        viewBox: "0 0 " + largura + " " + altura,
        class: "grafico",
        role: "group",
        "aria-label": frase("ultimasTentativas", notas.length)
    });
    let ultimaAltura = Infinity;
    cenario.metas.forEach((meta, posicao) => {
        if (meta < fundo || meta > topo) return;
        const rank = cenario.ranks[posicao];
        grafico.append(criarSvg("line", {
            x1: margem.esquerda,
            x2: largura - margem.direita + 12,
            y1: y(meta),
            y2: y(meta),
            class: "grafico-meta",
            style: "--cor:" + rank.color
        }));
        if (ultimaAltura - y(meta) < 14) return;
        ultimaAltura = y(meta);
        grafico.append(criarSvg("text", { x: largura - margem.direita + 18, y: y(meta) + 4 }, rank.name));
    });

    grafico.append(criarSvg("polyline", { points: notas.map((nota, posicao) => x(posicao) + "," + y(nota)).join(" "), class: "grafico-linha" }));
    const hoje = diaDe(new Date());
    cenario.tentativas.forEach((tentativa, posicao) => {
        const bolinha = criarSvg("circle", {
            cx: x(posicao),
            cy: y(tentativa.nota),
            r: 6,
            class: tentativa.dia === hoje ? "grafico-ponto de-hoje" : "grafico-ponto"
        });
        const alvoDoMouse = criarSvg("circle", {
            cx: x(posicao),
            cy: y(tentativa.nota),
            r: 18,
            fill: "transparent",
            tabindex: 0,
            role: "img",
            "aria-label": escreverNota(tentativa.nota) + ", " + escreverQuando(tentativa)
        });
        alvoDoMouse.dataset.dica = escreverNota(tentativa.nota) + "\n" + escreverQuando(tentativa);
        grafico.append(bolinha, alvoDoMouse);
    });
    const melhor = notas.lastIndexOf(maior);
    grafico.append(criarSvg("text", { x: Math.max(x(melhor), 28), y: y(maior) - 13, class: "destaque" }, escreverNota(maior)));
    return grafico;
}

function mostrarDica(dono) {
    (tela.detalhe.open ? tela.detalhe : document.body).append(tela.dica);
    tela.dica.textContent = dono.dataset.dica;
    tela.dica.hidden = false;
    const alvo = dono.getBoundingClientRect();
    const dica = tela.dica.getBoundingClientRect();
    const esquerda = alvo.left + alvo.width / 2 - dica.width / 2;
    const emCima = alvo.top - dica.height - 8;
    tela.dica.style.left = Math.min(innerWidth - dica.width - 8, Math.max(8, esquerda)) + "px";
    tela.dica.style.top = (emCima < 8 ? Math.min(innerHeight - dica.height - 8, alvo.bottom + 8) : emCima) + "px";
}

function esconderDica() {
    tela.dica.hidden = true;
}

document.addEventListener("pointerover", (evento) => {
    if (evento.pointerType === "touch") return;
    const dono = evento.target.closest?.("[data-dica]");
    if (dono) mostrarDica(dono);
    else esconderDica();
});
document.addEventListener("focusin", (evento) => {
    const dono = evento.target.closest?.("[data-dica]");
    if (dono && dono.matches(":focus-visible")) mostrarDica(dono);
});
document.addEventListener("focusout", esconderDica);
document.addEventListener("scroll", esconderDica, { passive: true });

function escreverTextosFixos() {
    document.documentElement.lang = frase("regiao");
    for (const elemento of document.querySelectorAll("[data-texto]")) {
        elemento.textContent = frase(elemento.dataset.texto);
    }
    for (const elemento of document.querySelectorAll("[data-rotulo]")) {
        elemento.setAttribute("aria-label", frase(elemento.dataset.rotulo));
        if ("dica" in elemento.dataset) elemento.dataset.dica = frase(elemento.dataset.rotulo);
    }
    for (const botao of document.querySelectorAll("[data-idioma]")) {
        botao.setAttribute("aria-pressed", botao.dataset.idioma === idioma);
    }
}

function trocarIdioma(novo) {
    if (novo === idioma) return;
    idioma = novo;
    guardar("idioma", idioma);
    escreverTextosFixos();
    desenharPlaylists();

    const naTela = { ...avisos };
    if (quadro && ultimaExibicao) {
        desenharAlvo();
        mostrarTreino(quadro, ultimaExibicao.falhas, ultimaExibicao.quando);
    } else if (quadro) {
        desenharAlvo();
        desenharPlano();
        desenharAreas();
        desenharMelhorar();
        destacarNoAlvo();
    }
    for (const [lugar, aviso] of Object.entries(naTela)) {
        if (aviso) avisar(lugar, aviso.chave, ...aviso.valores);
    }
}

function mostrarJogador() {
    tela.entrada.hidden = Boolean(jogador);
    tela.jogador.hidden = !jogador;
    tela.painel.hidden = true;
    avisar("aviso", null);
    tela.nomeJogador.textContent = jogador ? jogador.usuario : "";
    if (!jogador) desenharAlvoVazio();
}

tela.formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const usuario = tela.usuario.value.trim();
    if (!usuario) return;
    tela.entrar.disabled = true;
    avisar("erroEntrada", null);
    try {
        const perfil = await pedir("user/profile/by-username", { username: usuario });
        jogador = { usuario: perfil.webapp?.username ?? usuario, steamId: perfil.steamId };
        guardar("jogador", jogador);
        mostrarJogador();
        carregar();
    } catch (erro) {
        avisar("erroEntrada", erro.naoExiste ? "usuarioNaoExiste" : "kovaaksForaNaEntrada");
    } finally {
        tela.entrar.disabled = false;
    }
});

tela.trocar.addEventListener("click", () => {
    jogador = null;
    buscasRecentes.clear();
    niveis = {};
    procurouNiveis = false;
    quadro = null;
    rodada++;
    buscando = false;
    tela.atualizar.disabled = false;
    guardar("jogador", null);
    tela.usuario.value = "";
    mostrarJogador();
    tela.usuario.focus();
});

tela.atualizar.addEventListener("click", carregar);
tela.fechar.addEventListener("click", () => tela.detalhe.close());
tela.detalhe.addEventListener("click", (evento) => {
    const caixa = tela.detalhe.getBoundingClientRect();
    const dentro = evento.clientX >= caixa.left && evento.clientX <= caixa.right && evento.clientY >= caixa.top && evento.clientY <= caixa.bottom;
    if (evento.target === tela.detalhe && !dentro) tela.detalhe.close();
});
tela.detalhe.addEventListener("close", esconderDica);

for (const opcao of document.querySelectorAll('input[name="dificuldade"]')) {
    opcao.checked = opcao.value === dificuldade;
    opcao.addEventListener("change", () => trocarDificuldade(opcao.value));
}

for (const botao of document.querySelectorAll("[data-idioma]")) {
    botao.addEventListener("click", () => trocarIdioma(botao.dataset.idioma));
}

const botoesDasAbas = [...document.querySelectorAll("[data-aba]")];
for (const botao of botoesDasAbas) {
    botao.addEventListener("click", () => abrirAba(botao.dataset.aba));
    botao.addEventListener("keydown", (evento) => {
        const passo = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
        if (!passo) return;
        const vizinho = botoesDasAbas.at((botoesDasAbas.indexOf(botao) + passo) % botoesDasAbas.length);
        abrirAba(vizinho.dataset.aba);
        vizinho.focus();
    });
}

function buscarSeFazTempo(espera) {
    const naTela = document.visibilityState === "visible";
    if (jogador && naTela && !buscando && Date.now() - ultimaBusca > espera) carregar();
}

document.addEventListener("visibilitychange", () => buscarSeFazTempo(UM_MINUTO));
setInterval(() => buscarSeFazTempo(5 * UM_MINUTO), UM_MINUTO);

escreverTextosFixos();
desenharPlaylists();
abrirAba("hoje");
mostrarJogador();
carregar();
