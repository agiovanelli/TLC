import { AnalysisTable, type AnalysisColumn } from "@/components/analysis/AnalysisTable"
import { SourceLocationButton } from "@/components/analysis/SourceLocationButton"
import type { BlockAnalysisKind } from "@/types/dataFlow"
import {
    getBlockAnalysisHeaders,
    type BlockAnalysisCell,
    type BlockAnalysisRow,
} from "../utils/blockAnalysisUtils"

function FactSet({ facts }: { facts: BlockAnalysisCell[] | undefined }) {
    if (facts === undefined) return <span className="text-muted-foreground">Not available</span>
    if (facts.length === 0) return <span className="text-muted-foreground">∅</span>
    return (
        <div className="flex flex-wrap gap-1">
            {facts.map((fact, index) => (
                <span
                    key={index}
                    title={fact.detail ?? fact.label}
                    className="max-w-full break-all rounded border bg-muted/50 px-1.5 py-0.5 font-mono text-[10px]"
                >
                    {fact.label}
                    {fact.detail && (
                        <span className="block text-muted-foreground">{fact.detail}</span>
                    )}
                </span>
            ))}
        </div>
    )
}

export function DataFlowBlocksTable({
    rows,
    kind,
}: {
    rows: BlockAnalysisRow[]
    kind: BlockAnalysisKind
}) {
    const columns: AnalysisColumn<BlockAnalysisRow>[] = [
        {
            id: "block",
            header: "Block",
            headerClassName: "w-24",
            render: ({ block }) => (
                <span title={block.blockId} className="font-mono font-medium text-primary">
                    {block.label}
                </span>
            ),
        },
        ...getBlockAnalysisHeaders(kind).map((header, index): AnalysisColumn<BlockAnalysisRow> => ({
            id: `fact-${index}`,
            header,
            cellClassName: "align-top",
            render: (row) => <FactSet facts={row.cells[index]} />,
        })),
        {
            id: "position",
            header: "Position",
            headerClassName: "w-24",
            render: ({ block }) => <SourceLocationButton range={block.range} />,
        },
    ]
    return (
        <AnalysisTable
            items={rows}
            columns={columns}
            getRowKey={({ block }) => block.blockId}
            getSourceRange={({ block }) => block.range}
            className="min-w-180 table-fixed"
        />
    )
}
