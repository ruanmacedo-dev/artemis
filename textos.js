const TEXTOS = {
    pt: {
        regiao: "pt-BR",
        formatoDoDia: { day: "2-digit", month: "2-digit" },
        formatoDaHora: { hour: "2-digit", minute: "2-digit" },

        dificuldade: "Dificuldade",
        buscarAgora: "Buscar notas agora",
        trocarJogador: "Trocar jogador",
        fechar: "Fechar",

        titulo: "Só jogue. As notas vêm sozinhas.",
        seuUsuario: "Seu usuário do KovaaK's",
        entrar: "Entrar",
        semConta: "Não tem? Crie em",
        semContaFim: "com a sua conta Steam.",
        usuarioNaoExiste: "Não achei esse usuário. Confira o nome no seu perfil em kovaaks.com.",
        kovaaksForaNaEntrada: "O KovaaK's não respondeu. Tente de novo daqui a pouco.",

        buscando: "Buscando",
        progresso: (feitos, total) => `${feitos} de ${total}`,
        kovaaksFora: "O KovaaK's não respondeu. Confira sua internet e clique em buscar de novo, ali em cima.",
        falhas: (n) => `${n} ${n === 1 ? "cenário não respondeu" : "cenários não responderam"}. Clique em buscar de novo daqui a pouco.`,

        rankPorSubcategoria: "Seu rank por subcategoria",
        alvo: (rank) => `Alvo: rank geral ${rank}`,
        semRank: "Sem rank",
        maisFraco: "mais fraco",
        seuMaisFraco: "Seu ponto mais fraco",
        completo: "completo",
        noRank: (n, total, rank) => `${n} dos ${total} cenários em ${rank} ou acima`,

        hoje: "Hoje",
        semTreino: "Nada jogado hoje ainda. Jogue e volte aqui.",
        mediaDoTreino: "Média do treino\n0% é a primeira cor, 100% é a última",
        cenarios: (n) => (n === 1 ? "cenário" : "cenários"),
        tentativas: (n) => (n === 1 ? "tentativa" : "tentativas"),
        recordes: (n) => (n === 1 ? "recorde" : "recordes"),
        pontos: (n) => (n === 1 ? "ponto" : "pontos"),
        seuNormal: "seu normal",
        contraONormal: "Hoje contra o seu normal\nMesmos cenários, comparando com suas tentativas de outros dias",
        faltaFuncao: "Falta a função separarNotasDeHoje no funcoes.js.",
        funcaoMisturando: "A função separarNotasDeHoje está deixando passar notas de outros dias.",

        ultimosDias: "Últimos 14 dias",
        diaSemTreino: "Sem treino",
        diaComTreino: (media, n) => `Média ${media} em ${n} ${n === 1 ? "cenário" : "cenários"}`,

        naoJogado: "Não jogado",
        rankERecorde: (rank, recorde) => `${rank}, recorde ${recorde}`,
        faltam: (quanto, rank) => `Faltam *${quanto}* para *${rank}*`,
        primeiraMeta: (quanto, rank) => `Primeira meta: *${quanto}* para *${rank}*`,
        rankMaximo: (rank) => `*${rank}*, o rank máximo`,
        recordeNovoHoje: "Recorde novo hoje",
        jogadoHoje: "Jogado hoje",
        aPartirDe: (nota) => `A partir de ${nota}`,
        ultimasTentativas: (n) => `Últimas ${n} tentativas`,
        noDiaDeHoje: "hoje",
        outrosDias: "outros dias",

        partesDoSite: "Partes do site",
        categorias: "Categorias",
        abaCenarios: "Cenários",
        abaPlaylists: "Playlists",
        diasDaSemana: ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"],
        copiar: "Copiar",
        copiado: "Copiado",
        copiarPlaylist: (dia) => `Copiar o código de ${dia}`,
        nomeNoJogo: (nome) => `No KovaaK's ela se chama\n${nome}`,
        ondeMelhorar: "Onde melhorar",
        separam: (n, rank) => `${n} ${n === 1 ? "subcategoria separa" : "subcategorias separam"} você de ${rank}`,
        eMais: (n) => `e mais ${n}`,
        separamDoCompleto: (n, rank) => `${n} ${n === 1 ? "cenário separa" : "cenários separam"} você do ${rank} completo`,
        quaseLa: "Quase lá",
        funcaoSemCenario: "A função acharMaisPerto não devolveu um cenário da lista.",
        tudoNoMaximo: (rank) => `Tudo em ${rank}. Continue neste nível para refinar a técnica.`,

        seuTreino: (nivel) => `Seu treino na ${nivel}`,
        vendoNivel: "Vendo o seu nível.",
        semNivel: "Não consegui ver o seu nível. Clique em buscar de novo, ali em cima.",
        folga: "folga",
        descanse: (area) => `Descanse. Amanhã é ${area}.`,
        pontoFraco: "ponto fraco",
        joguePontoFraco: "Jogue os cenários que mais seguram o seu rank.",
        verOndeMelhorar: "Ver onde melhorar",
        soEste: "Só este nível por enquanto",
        refinar: "Para refinar a técnica",
        testar: "Para testar a técnica",
        rodadas: (n) => `${n} ${n === 1 ? "rodada" : "rodadas"} de cada cenário`,
        copiarNivel: (nivel) => `Copiar o código da ${nivel}`,
        avisoFingertip: "Fingertip: no máximo 50 cm por volta, senão a nota não vale.",

        comoJogarBotao: "Como jogar",
        comoJogarArea: (area) => `Como jogar ${area}`,
        comoJogarDia: (dia, area) => `${dia}: como jogar ${area}`,
        comoJogarFraquezas: "Como jogar os seus pontos fracos",
        videoDasDicas: "Dicas da Viscose: veja o vídeo",
        comoJogar: {
            "Control Tracking": {
                geral: "O alvo vira aos poucos, então corrija devagar também. Só acelere quando acertar sempre. O músculo menor começa o movimento e o maior continua.",
                sensibilidade: "Sensibilidade: de 30 a 50 cm por volta.",
                grupos: {
                    Arm: "O braço guia, mas não trabalha sozinho. Se for difícil usar o braço, uma sensibilidade mais lenta que 50 cm ensina.",
                    Wrist: "Corrija com o pulso ou os dedos e vá passando o movimento para o braço, aos poucos.",
                    Fingertip: "São os dedos que movem o pulso, mesmo parecendo parados. Se for difícil, use uma sensibilidade mais rápida.",
                    Blending: "Braço, pulso e dedos no mesmo movimento, sem pausa na troca de um para o outro."
                }
            },
            "Reactive Tracking": {
                geral: "Errou a maioria das correções? Vá mais devagar até acertar sempre. A consistência vale mais que a velocidade.",
                sensibilidade: "Sensibilidade: a Viscose costuma usar de 28 a 35 cm por volta aqui.",
                grupos: {
                    Control: "Corrija rápido e freie logo, para voltar a seguir o alvo com calma. Cuide da tensão, senão o pulso trava.",
                    Speed: "O ajuste é mais rápido, mas continua sob controle. Se errar muito, desacelere.",
                    Reading: "Perceba a aceleração do alvo. Ele vira mais vezes e pede ajustes mais secos."
                }
            },
            "Flick Tech": {
                geral: "Flick controlado, não só rápido. A velocidade sobe aos poucos, junto com o controle.",
                grupos: {
                    Speed: "Não vá na força bruta. Pouse firme no alvo e solte a tensão cedo, ainda no meio do flick.",
                    Stability: "Nunca erre a primeira puxada, mesmo que custe um pouco de velocidade.",
                    Micro: "Igual ao Speed, em movimentos menores. Puxada seca e limpa, com os músculos menores.",
                    Evasive: "O que conta é depois do flick: chegou no alvo, siga ele com estabilidade."
                }
            },
            "Click Timing": {
                grupos: {
                    Reading: "Parte é acertar, parte é entender o que o alvo vai fazer. Com muitos alvos, acompanhe todos com a visão periférica.",
                    Precision: "Mova o mouse só o necessário. Quanto mais perto do centro do alvo, maior a chance de acertar.",
                    Linear: "Mire onde o alvo vai estar, não onde ele está. Conforme melhorar, diminua essa distância."
                }
            }
        },

        guiaTitulo: "Como treinar, segundo a Viscose",
        etapas: [
            "Comece aqui. Foi feita para quem nunca treinou conseguir um rank em poucas tentativas.",
            "Quando fizer *Mammoth* com folga na Easier, junte a Medium. A Easier continua.",
            "Por volta de *Lavender* na Medium, junte a Hard. A Medium continua."
        ],
        voceEstaAqui: "Você está aqui",
        subcategoriasEm: (n, total, rank) => `${n} de ${total} subcategorias em ${rank}`,
        motivos: [
            ["Por que continuar no mais fácil?", "O cenário fácil refina a sua técnica. O difícil põe essa técnica à prova. Você precisa dos dois. Viscose, perto do topo da Hard, ainda joga a Medium."],
            ["Uma meta por cenário", "Não rode a lista no automático. Olhe a sua nota, escolha uma meta e descubra o que na sua técnica impede você de chegar nela."],
            ["Easier não é só para iniciante", "O nome fala do cenário, não de quem joga. Tem jogador avançado que não chega no último rank da Medium."]
        ],
        regrasDaNota: "Para a nota valer: FOV horizontal de 103 ou mais e, no Fingertip, no máximo 50 cm por volta.",
        creditos: "A ordem, os dias e as rodadas são sugestão deste site, não da Viscose.",
        vejaOriginal: "Veja o original:",
        video: "vídeo",
        artigo: "texto"
    },

    en: {
        regiao: "en-US",
        formatoDoDia: { month: "short", day: "numeric" },
        formatoDaHora: { hour: "numeric", minute: "2-digit" },

        dificuldade: "Difficulty",
        buscarAgora: "Refresh scores",
        trocarJogador: "Switch player",
        fechar: "Close",

        titulo: "Just play. Your scores come to you.",
        seuUsuario: "Your KovaaK's username",
        entrar: "Continue",
        semConta: "Don't have one? Create it at",
        semContaFim: "with your Steam account.",
        usuarioNaoExiste: "Couldn't find that username. Check the name on your kovaaks.com profile.",
        kovaaksForaNaEntrada: "KovaaK's didn't respond. Try again in a moment.",

        buscando: "Loading",
        progresso: (feitos, total) => `${feitos} of ${total}`,
        kovaaksFora: "KovaaK's didn't respond. Check your connection and hit refresh at the top.",
        falhas: (n) => `${n} ${n === 1 ? "scenario" : "scenarios"} didn't load. Hit refresh in a moment.`,

        rankPorSubcategoria: "Your rank by subcategory",
        alvo: (rank) => `Target: overall rank ${rank}`,
        semRank: "Unranked",
        maisFraco: "weakest",
        seuMaisFraco: "Your weakest spot",
        completo: "complete",
        noRank: (n, total, rank) => `${n} of ${total} scenarios at ${rank} or higher`,

        hoje: "Today",
        semTreino: "Nothing played yet today. Play, then come back.",
        mediaDoTreino: "Session average\n0% is the first color, 100% is the last",
        cenarios: (n) => (n === 1 ? "scenario" : "scenarios"),
        tentativas: (n) => (n === 1 ? "run" : "runs"),
        recordes: (n) => (n === 1 ? "record" : "records"),
        pontos: (n) => (n === 1 ? "point" : "points"),
        seuNormal: "your usual",
        contraONormal: "Today vs. your usual\nSame scenarios, compared with your runs from other days",
        faltaFuncao: "The separarNotasDeHoje function is missing from funcoes.js.",
        funcaoMisturando: "The separarNotasDeHoje function is letting in scores from other days.",

        ultimosDias: "Last 14 days",
        diaSemTreino: "No training",
        diaComTreino: (media, n) => `${media} average over ${n} ${n === 1 ? "scenario" : "scenarios"}`,

        naoJogado: "Not played",
        rankERecorde: (rank, recorde) => `${rank}, record ${recorde}`,
        faltam: (quanto, rank) => `*${quanto}* more for *${rank}*`,
        primeiraMeta: (quanto, rank) => `First goal: *${quanto}* for *${rank}*`,
        rankMaximo: (rank) => `*${rank}*, the top rank`,
        recordeNovoHoje: "New record today",
        jogadoHoje: "Played today",
        aPartirDe: (nota) => `From ${nota}`,
        ultimasTentativas: (n) => `Last ${n} runs`,
        noDiaDeHoje: "today",
        outrosDias: "other days",

        partesDoSite: "Site sections",
        categorias: "Categories",
        abaCenarios: "Scenarios",
        abaPlaylists: "Playlists",
        diasDaSemana: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        copiar: "Copy",
        copiado: "Copied",
        copiarPlaylist: (dia) => `Copy the ${dia} code`,
        nomeNoJogo: (nome) => `In KovaaK's it's called\n${nome}`,
        ondeMelhorar: "To improve",
        separam: (n, rank) => `${n} ${n === 1 ? "subcategory stands" : "subcategories stand"} between you and ${rank}`,
        eMais: (n) => `and ${n} more`,
        separamDoCompleto: (n, rank) => `${n} ${n === 1 ? "scenario stands" : "scenarios stand"} between you and ${rank} complete`,
        quaseLa: "Almost there",
        funcaoSemCenario: "The acharMaisPerto function didn't return a scenario from the list.",
        tudoNoMaximo: (rank) => `Everything is at ${rank}. Keep playing this level to refine your technique.`,

        seuTreino: (nivel) => `Your ${nivel} training`,
        vendoNivel: "Checking your level.",
        semNivel: "Couldn't check your level. Hit refresh at the top.",
        folga: "rest day",
        descanse: (area) => `Take a break. Tomorrow is ${area}.`,
        pontoFraco: "weak spots",
        joguePontoFraco: "Play the scenarios that hold your rank back the most.",
        verOndeMelhorar: "See what to improve",
        soEste: "Only this level for now",
        refinar: "To refine your technique",
        testar: "To stress test your technique",
        rodadas: (n) => `${n} ${n === 1 ? "run" : "runs"} of each scenario`,
        copiarNivel: (nivel) => `Copy the ${nivel} code`,
        avisoFingertip: "Fingertip: 50 cm/360 at most, or the score doesn't count.",

        comoJogarBotao: "How to play",
        comoJogarArea: (area) => `How to play ${area}`,
        comoJogarDia: (dia, area) => `${dia}: how to play ${area}`,
        comoJogarFraquezas: "How to play your weak spots",
        videoDasDicas: "Tips from Viscose: watch the video",
        comoJogar: {
            "Control Tracking": {
                geral: "The target changes direction gradually, so take your time correcting too. Only speed up once you're consistent. The smaller muscle group starts the movement and the larger one follows through.",
                sensibilidade: "Sensitivity: 30 to 50 cm/360.",
                grupos: {
                    Arm: "Your arm leads, but it doesn't work alone. If you struggle to use it, going slower than 50 cm/360 helps you learn.",
                    Wrist: "Correct with your wrist or fingertips, then gradually hand the movement over to your arm.",
                    Fingertip: "Your fingertips move your wrist, even when they look still. If you struggle, play on a faster sensitivity.",
                    Blending: "Arm, wrist and fingertips in the same movement, with no delay when switching between them."
                }
            },
            "Reactive Tracking": {
                geral: "Missing most of your corrections? Slow down until you land them consistently. Consistency matters more than speed.",
                sensibilidade: "Sensitivity: Viscose usually plays these at 28 to 35 cm/360.",
                grupos: {
                    Control: "Correct fast, then slow right down into controlled tracking. Watch your tension, or your wrist locks up.",
                    Speed: "Your adjustments are faster, but still under control. If you miss a lot, slow down.",
                    Reading: "Pick up on the target's acceleration. It strafes more often and needs snappier adjustments."
                }
            },
            "Flick Tech": {
                geral: "Controlled flicks, not just fast ones. Speed goes up gradually, along with your control.",
                grupos: {
                    Speed: "Don't rely on brute force. Land steady on the target and release tension early in the flick.",
                    Stability: "Never miss your initial flick, even if it costs some speed.",
                    Micro: "Same as Speed, with smaller movements. Snappy, clean flicks using smaller muscle groups.",
                    Evasive: "What counts is what happens after the flick: once you land, keep tracking with stability."
                }
            },
            "Click Timing": {
                grupos: {
                    Reading: "Part of it is hitting the target, part is telling what it's going to do. With many targets, follow them all in your peripheral vision.",
                    Precision: "Move your mouse only as much as you have to. The closer to center mass, the better your odds.",
                    Linear: "Aim where the target will be, not where it is. As you improve, reduce how far ahead you aim."
                }
            }
        },

        guiaTitulo: "How to train, according to Viscose",
        etapas: [
            "Start here. It's made so brand new players can get a rank in a couple of tries.",
            "Once you comfortably get *Mammoth* on Easier, add Medium. Easier stays.",
            "Around *Lavender* on Medium, add Hard. Medium stays."
        ],
        voceEstaAqui: "You are here",
        subcategoriasEm: (n, total, rank) => `${n} of ${total} subcategories at ${rank}`,
        motivos: [
            ["Why keep playing the easier one?", "Easier scenarios refine your technique. Harder ones stress test it. You need both. Viscose, close to the top of Hard, still plays Medium."],
            ["One goal per scenario", "Don't run the list on autopilot. Look at your score, set a goal and figure out what in your technique is keeping you from it."],
            ["Easier isn't just for beginners", "The name describes the scenarios, not the player. Some advanced players can't reach the top rank on Medium."]
        ],
        regrasDaNota: "For a score to count: horizontal FOV of 103 or more and, on Fingertip, 50 cm/360 at most.",
        creditos: "The order, the days and the number of runs are this site's suggestion, not Viscose's.",
        vejaOriginal: "See the original:",
        video: "video",
        artigo: "article"
    }
};
