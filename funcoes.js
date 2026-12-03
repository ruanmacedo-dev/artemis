function calcularPorcentagem(nota, primeiraCor, ultimaCor) {
        return (nota - primeiraCor) / (ultimaCor - primeiraCor) * 100
}

function ehRecorde(nota, recorde) {
        return nota > recorde
}

function calcularMedia(porcentagens) {
        let total =  0
        for(const porcentagem of porcentagens) {
            total = total + porcentagem
        }
        return total / porcentagens.length
}

function separarNotasDeHoje(tentativas, hoje) {
        const notasDeHoje = []
        for (const tentativa of tentativas) {
            if (tentativa.dia === hoje) {
                notasDeHoje.push(tentativa)
            }
        }
        return notasDeHoje
}


function acharMaisPerto(cenarios) {
        let maisPerto = cenarios[0]
        for (const cenario of cenarios) {
            if (cenario.porcentagem > maisPerto.porcentagem) {
                maisPerto = cenario
            }
        }
        return maisPerto
}
