import { useMemo } from "react"

import { AnalysisTable, type AnalysisColumn } from "@/components/analysis/AnalysisTable"

import { SourceLocationButton } from "@/components/analysis/SourceLocationButton"

import type { DataFlowBlock } from "@/types/dataFlow"

import type { DataFlowModel } from "../utils/dataFlowUtils"

interface DataFlowBlocksTableProps {
    blocks: DataFlowBlock[]

    model: DataFlowModel
}

function formatDefinition(model: DataFlowModel, definitionId: string): string {
    const definition = model.occurrencesById.get(definitionId)

    if (!definition) {
        return definitionId
    }

    const variable = model.variablesById.get(definition.symbolId)

    return `${variable?.name ?? definition.symbolId}:${definitionId}`
}

function DefinitionSet({
    definitions,
    model,
}: {
    definitions: readonly string[]
    model: DataFlowModel
}) {
    if (definitions.length === 0) {
        return <span className="text-muted-foreground">∅</span>
    }

    return (
        <div className="flex flex-wrap gap-1">
            {definitions.map((definitionId) => (
                <span
                    key={definitionId}
                    title={model.occurrencesById.get(definitionId)?.text ?? definitionId}
                    className="max-w-full break-all rounded border bg-muted/50 px-1.5 py-0.5 font-mono text-[10px]"
                >
                    {formatDefinition(model, definitionId)}
                </span>
            ))}
        </div>
    )
}

export function DataFlowBlocksTable({ blocks, model }: DataFlowBlocksTableProps) {
    const columns = useMemo<AnalysisColumn<DataFlowBlock>[]>(
        () => [
            {
                id: "block",

                header: "Block",

                headerClassName: "w-24",

                render: (block) => (
                    <span title={block.blockId} className="font-mono font-medium text-primary">
                        {block.label}
                    </span>
                ),
            },
            {
                id: "gen",

                header: "GEN",

                cellClassName: "align-top text-success",

                render: (block) => <DefinitionSet definitions={block.gen} model={model} />,
            },
            {
                id: "kill",

                header: "KILL",

                cellClassName: "align-top text-error",

                render: (block) => <DefinitionSet definitions={block.kill} model={model} />,
            },
            {
                id: "in",

                header: "IN",

                cellClassName: "align-top text-info",

                render: (block) => <DefinitionSet definitions={block.in} model={model} />,
            },
            {
                id: "out",

                header: "OUT",

                cellClassName: "align-top text-primary",

                render: (block) => <DefinitionSet definitions={block.out} model={model} />,
            },
            {
                id: "position",

                header: "Position",

                headerClassName: "w-24",

                render: (block) => <SourceLocationButton range={block.range} />,
            },
        ],
        [model],
    )

    return (
        <AnalysisTable<DataFlowBlock>
            items={blocks}
            columns={columns}
            getRowKey={(block) => block.blockId}
            getSourceRange={(block) => block.range}
            className="min-w-180 table-fixed"
        />
    )
}
