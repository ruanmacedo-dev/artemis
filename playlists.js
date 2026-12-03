const SEMANA = [
    { dia: 1, area: "Control Tracking", grupos: ["Fingertip", "Blending"] },
    { dia: 2, area: "Flick Tech", grupos: ["Speed", "Stability", "Micro", "Evasive"] },
    { dia: 3, area: "Control Tracking", grupos: ["Arm", "Wrist"] },
    { dia: 4, area: "Click Timing", grupos: ["Reading", "Precision", "Linear"] },
    { dia: 5, area: "Reactive Tracking", grupos: ["Control", "Speed", "Reading"] }
];

const ETAPAS = [
    {
        treino: [{ nivel: "easier", rodadas: 2, motivo: "soEste" }]
    },
    {
        entrada: { nivel: "easier", rank: "Mammoth" },
        treino: [
            { nivel: "easier", rodadas: 1, motivo: "refinar" },
            { nivel: "medium", rodadas: 2, motivo: "testar" }
        ]
    },
    {
        entrada: { nivel: "medium", rank: "Lavender" },
        treino: [
            { nivel: "medium", rodadas: 1, motivo: "refinar" },
            { nivel: "hard", rodadas: 2, motivo: "testar" }
        ]
    }
];

const PLAYLISTS = {
    easier: {
        1: { codigo: "KovaaKsBoomstickingKnockedTile", nome: "viscose control tracking 2 easy Wednesday" },
        2: { codigo: "KovaaKsExitfraggingSmoothSpeed", nome: "Viscose Benchmarks Novice - Flick Tech" },
        3: { codigo: "KovaaKsBobbingJunglegreenFamas", nome: "viscose control tracking 1 easy Monday" },
        4: { codigo: "KovaaKsFinishingSpringgreenDoor", nome: "Viscose Benchmarks Novice - Dynamic Clicking" },
        5: { codigo: "KovaaKsEntryfraggingSmoothBuff", nome: "Viscose Benchmarks Novice - Reactive Tracking" }
    },
    medium: {
        1: { codigo: "KovaaKsBottingLavenderMap", nome: "viscose control tracking 2 medium Wednesday" },
        2: { codigo: "KovaaKsDinkingSkyblueFaq", nome: "Viscose Benchmarks Medium - Flick Tech" },
        3: { codigo: "KovaaKsBombingKnockedCamper", nome: "viscose control tracking 1 medium Monday" },
        4: { codigo: "KovaaKsCrankingSepiaPopcorn", nome: "Viscose Benchmarks Medium - Click Timing" },
        5: { codigo: "KovaaKsDroppingSlipperyTimewarp", nome: "Viscose Benchmarks Medium - Reactive Tracking" }
    },
    hard: {
        1: { codigo: "KovaaKsStrafingVividtangerineFlash", nome: "Viscose Tracking Precise 2" },
        2: { codigo: "KovaaKsVibratingSepiaReflex", nome: "viscose flicking tech" },
        3: { codigo: "KovaaKsStartingViscousPharmercy", nome: "Viscose Tracking Precise 1" },
        4: { codigo: "KovaaKsImpactingTurquoisePatrol", nome: "Viscose Benchmarks Advanced - Dynamic Clicking" },
        5: { codigo: "KovaaKsHeadshottingThinCinematic", nome: "Viscose Benchmarks Advanced - Reactive Tracking" }
    }
};
