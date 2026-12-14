import { AnalysisTable, type AnalysisColumn } from "@/components/analysis/AnalysisTable"

import { SourceLocationButton } from "@/components/analysis/SourceLocationButton"

import type { DataFlowChainRow } from "../utils/dataFlowUtils"

const columns: AnalysisColumn<DataFlowChainRow>[] = [
    {
        id: "variable",

        header: "Variable",

        headerClassName: "w-28",

        render: (row) => (
            <div className="min-w-0">
                <p className="truncate font-mono font-medium text-primary">{row.variable.name}</p>

                <p
                    title={row.variable.scopeName}
                    className="truncate text-[10px] text-muted-foreground"
                >
                    {row.variable.scopeName}
                </p>
            </div>
        ),
    },
    {
        id: "definition",

        header: "Definition",

        render: (row) => (
            <div className="min-w-0 space-y-1">
                <p title={row.definition.text} className="truncate font-mono text-success">
                    {row.definition.text}
                </p>

                <p className="text-[10px] text-muted-foreground">{row.definition.id}</p>
            </div>
        ),
    },
    {
        id: "definition-block",

        header: "Def block",

        headerClassName: "w-20",

        cellClassName: "font-mono text-muted-foreground",

        render: (row) => row.definition.blockId,
    },
    {
        id: "definition-location",

        header: "Def position",

        headerClassName: "w-24",

        render: (row) => <SourceLocationButton range={row.definition.range} />,
    },
    {
        id: "use",

        header: "Use",

        render: (row) => (
            <div className="min-w-0 space-y-1">
                <p title={row.use.text} className="truncate font-mono text-info">
                    {row.use.text}
                </p>

                <p className="text-[10px] text-muted-foreground">{row.use.id}</p>
            </div>
        ),
    },
    {
        id: "use-block",

        header: "Use block",

        headerClassName: "w-20",

        cellClassName: "font-mono text-muted-foreground",

        render: (row) => row.use.blockId,
    },
    {
        id: "use-location",

        header: "Use position",

        headerClassName: "w-24",

        render: (row) => <SourceLocationButton range={row.use.range} />,
    },
]

interface DataFlowChainsTableProps {
    chains: DataFlowChainRow[]
}

export function DataFlowChainsTable({ chains }: DataFlowChainsTableProps) {
    return (
        <AnalysisTable<DataFlowChainRow>
            items={chains}
            columns={columns}
            getRowKey={(chain) => chain.id}
            className="min-w-220 table-fixed"
        />
    )
}
