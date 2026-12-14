import { X, Box, ChevronRight } from "lucide-react"

import { IconButton } from "@/components/common/IconButton"

import { SourceLocationButton } from "@/components/analysis/SourceLocationButton"

import { cn } from "@/lib/utils"

import type { GraphNodeDetailsDescriptor, GraphPropertyValue } from "@/types/graphDetails"

interface GraphNodeDetailsProps {
    details: GraphNodeDetailsDescriptor

    onClose: () => void

    onNodeSelect: (nodeId: string) => void

    className?: string
}

function formatPropertyValue(value: GraphPropertyValue): string {
    if (value === null) {
        return "NULL"
    }

    if (typeof value === "boolean") {
        return value ? "TRUE" : "FALSE"
    }

    if (typeof value === "string" && value === "") {
        return '""'
    }

    return String(value)
}

function getPropertyValueClassName(value: GraphPropertyValue): string {
    if (value === null) {
        return "text-muted-foreground"
    }

    switch (typeof value) {
        case "number":
            return "text-warning"

        case "boolean":
            return "text-info"

        default:
            return "text-foreground"
    }
}

export function GraphNodeDetails({
    details,
    onClose,
    onNodeSelect,
    className,
}: GraphNodeDetailsProps) {
    const { node, propertySections, relationSections = [] } = details

    return (
        <aside
            aria-label="Graph node details"
            className={cn(
                "flex h-full min-h-0 w-64 shrink-0 flex-col",
                "overflow-hidden border-l bg-panel",
                className,
            )}
        >
            <header className="flex h-9 shrink-0 items-center justify-between border-b px-3">
                <span className="text-xs font-medium">Node details</span>

                <IconButton icon={X} label="Close node details" onClick={onClose} />
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="space-y-1 border-b p-3">
                    <p
                        title={node.label}
                        className="break-all font-mono text-sm font-semibold text-primary"
                    >
                        {node.label}
                    </p>

                    {node.description && (
                        <p className="break-words text-xs text-muted-foreground">
                            {node.description}
                        </p>
                    )}
                </div>

                <section className="border-b p-3">
                    <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                        Source location
                    </h3>

                    <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-muted-foreground">Position</span>

                        <SourceLocationButton range={node.range} />
                    </div>
                </section>

                {propertySections.map((section) => (
                    <section key={section.id} className="border-b p-3">
                        <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                            {section.title}
                        </h3>

                        {section.properties.length === 0 ? (
                            <p className="text-xs text-muted-foreground">No properties</p>
                        ) : (
                            <dl className="space-y-2">
                                {section.properties.map((property) => (
                                    <div
                                        key={property.label}
                                        className="flex items-start justify-between gap-3 text-xs"
                                    >
                                        <dt className="min-w-0 break-words text-muted-foreground">
                                            {property.label}
                                        </dt>

                                        <dd
                                            title={formatPropertyValue(property.value)}
                                            className={cn(
                                                "min-w-0 max-w-[65%] break-all text-right font-mono",
                                                getPropertyValueClassName(property.value),
                                            )}
                                        >
                                            {formatPropertyValue(property.value)}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        )}
                    </section>
                ))}

                {relationSections.map((section) => (
                    <section key={section.id} className="border-b p-3">
                        <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                            {section.title} ({section.nodes.length})
                        </h3>

                        {section.nodes.length === 0 ? (
                            <p className="text-xs text-muted-foreground">No related nodes</p>
                        ) : (
                            <div className="space-y-1">
                                {section.nodes.map((relatedNode) => (
                                    <button
                                        key={relatedNode.id}
                                        type="button"
                                        onClick={() => onNodeSelect(relatedNode.id)}
                                        className="flex w-full min-w-0 items-center gap-2 rounded-md p-1.5 text-left hover:bg-muted"
                                    >
                                        <Box className="size-3.5 shrink-0 text-primary" />

                                        <div className="min-w-0 flex-1">
                                            <p
                                                title={relatedNode.label}
                                                className="truncate font-mono text-xs"
                                            >
                                                {relatedNode.label}
                                            </p>

                                            {relatedNode.description && (
                                                <p
                                                    title={relatedNode.description}
                                                    className="truncate text-[10px] text-muted-foreground"
                                                >
                                                    {relatedNode.description}
                                                </p>
                                            )}
                                        </div>

                                        <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </section>
                ))}
            </div>
        </aside>
    )
}
