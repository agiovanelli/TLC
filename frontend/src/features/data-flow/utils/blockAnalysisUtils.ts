// Rappresenta le informazioni restituite dal compilatore senza dedurre fatti mancanti.
import type { BlockAnalysisKind, DataFlowBlock } from "@/types/dataFlow"
import type { DataFlowModel } from "./dataFlowUtils"

export const BLOCK_ANALYSIS_OPTIONS: readonly {
    id: BlockAnalysisKind
    label: string
    description: string
}[] = [
    {
        id: "reaching-definitions",
        label: "Reaching Definitions",
        description: "Definitions that may reach each program point.",
    },
    {
        id: "definite-assignment",
        label: "Definite Assignment",
        description: "Variables definitely assigned on all reachable paths.",
    },
    {
        id: "live-variables",
        label: "Live Variables",
        description: "Variables whose current values may be needed later.",
    },
    {
        id: "constants",
        label: "Constant Propagation",
        description: "Values proven constant at block boundaries.",
    },
    {
        id: "domains",
        label: "Domain Analysis",
        description: "Conservative numeric bounds. Unknown bounds are not assumed finite.",
    },
    {
        id: "nullability",
        label: "Nullability",
        description: "Nullability facts at block boundaries, not global symbol properties.",
    },
    {
        id: "call-dependencies",
        label: "CALL → Assertions",
        description:
            "Potential dependencies reported by the compiler; not proof of effective verification.",
    },
]

export interface BlockAnalysisCell {
    label: string
    detail?: string
}

export interface BlockAnalysisRow {
    block: DataFlowBlock
    cells: (BlockAnalysisCell[] | undefined)[]
}

export function getBlockAnalysisHeaders(kind: BlockAnalysisKind): string[] {
    if (kind === "reaching-definitions") return ["GEN", "KILL", "IN", "OUT"]
    if (kind === "call-dependencies") return ["CALL results", "Dependent assertions"]
    return ["IN", "OUT"]
}

export function createBlockAnalysisRows(
    blocks: readonly DataFlowBlock[],
    model: DataFlowModel,
    kind: BlockAnalysisKind,
): BlockAnalysisRow[] {
    const variable = (id: string) => {
        const symbol = model.variablesById.get(id)
        return symbol ? `${symbol.name} (${symbol.scopeName})` : id
    }
    const definition = (id: string): BlockAnalysisCell => {
        const occurrence = model.occurrencesById.get(id)
        return {
            label: occurrence ? `${variable(occurrence.symbolId)}: ${id}` : id,
            detail: occurrence?.text,
        }
    }
    return blocks.map((block) => {
        const a = block.analyses
        let cells: BlockAnalysisRow["cells"]
        switch (kind) {
            case "reaching-definitions":
                cells = [block.gen, block.kill, block.in, block.out].map((set) =>
                    set.map(definition),
                )
                break
            case "definite-assignment":
            case "live-variables": {
                const facts =
                    kind === "definite-assignment" ? a?.definiteAssignment : a?.liveVariables
                cells = [facts?.in, facts?.out].map((set) =>
                    set?.map((id) => ({ label: variable(id), detail: id })),
                )
                break
            }
            case "constants":
                cells = [a?.constants?.in, a?.constants?.out].map((set) =>
                    set?.map((fact) => ({
                        label: `${variable(fact.symbolId)} = ${JSON.stringify(fact.value)}`,
                        detail: fact.symbolId,
                    })),
                )
                break
            case "domains":
                cells = [a?.domains?.in, a?.domains?.out].map((set) =>
                    set?.map((fact) => ({
                        label: `${variable(fact.symbolId)}: [${fact.minimum ?? "?"}, ${fact.maximum ?? "?"}]`,
                        detail: fact.symbolId,
                    })),
                )
                break
            case "nullability":
                cells = [a?.nullability?.in, a?.nullability?.out].map((set) =>
                    set?.map((fact) => ({
                        label: `${variable(fact.symbolId)}: ${fact.state}`,
                        detail: fact.symbolId,
                    })),
                )
                break
            case "call-dependencies":
                cells = [
                    a?.callDependencies?.map((fact) => ({
                        label: `${fact.callId}: ${fact.callText}`,
                    })),
                    a?.callDependencies?.map((fact) => ({
                        label: `${fact.callId} → ${fact.assertionIds.length ? fact.assertionIds.join(", ") : "No detected dependency"}`,
                        detail: fact.assertionTexts.join("; "),
                    })),
                ]
                break
        }
        return { block, cells }
    })
}

export function filterBlockAnalysisRows(
    rows: BlockAnalysisRow[],
    query: string,
): BlockAnalysisRow[] {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return rows
    return rows.filter(({ block, cells }) =>
        [
            block.blockId,
            block.label,
            ...cells.flatMap(
                (cell) =>
                    cell?.flatMap((item) => [item.label, item.detail ?? ""]) ?? ["Not available"],
            ),
        ].some((value) => value.toLowerCase().includes(normalized)),
    )
}
