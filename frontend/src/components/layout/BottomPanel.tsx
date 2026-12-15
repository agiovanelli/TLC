import {
    CircleAlert,
    List,
    GitFork,
    Table2,
    GitBranch,
    Workflow,
    FlaskConical,
    X,
    LoaderCircle,
} from "lucide-react"

import type { LucideIcon } from "lucide-react"
import { lazy, Suspense } from "react"
import type { ComponentType } from "react"

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"

import { IconButton } from "@/components/common/IconButton"
import { EmptyState } from "@/components/common/EmptyState"

import { DiagnosticsViewer } from "@/features/diagnostics/components/DiagnosticsViewer"

import { useWorkspaceStore } from "@/stores/workspaceStore"

import type { AnalysisTab } from "@/types/workspace"

const TokensViewer = lazy(() =>
    import("@/features/tokens/components/TokensViewer").then((module) => ({
        default: module.TokensViewer,
    })),
)

const SymbolTableViewer = lazy(() =>
    import("@/features/symbols/components/SymbolTableViewer").then((module) => ({
        default: module.SymbolTableViewer,
    })),
)

const ASTViewer = lazy(() =>
    import("@/features/ast/components/ASTViewer").then((module) => ({
        default: module.ASTViewer,
    })),
)

const CFGViewer = lazy(() =>
    import("@/features/cfg/components/CFGViewer").then((module) => ({
        default: module.CFGViewer,
    })),
)

const DataFlowViewer = lazy(() =>
    import("@/features/data-flow/components/DataFlowViewer").then((module) => ({
        default: module.DataFlowViewer,
    })),
)

const ResultsPanel = lazy(() =>
    import("@/features/results/components/ResultsPanel").then((module) => ({
        default: module.ResultsPanel,
    })),
)

interface AnalysisItem {
    id: AnalysisTab
    label: string
    icon: LucideIcon
    message: string
    viewer?: ComponentType
}

const analysisTabs: AnalysisItem[] = [
    {
        id: "diagnostics",
        label: "Diagnostics",
        icon: CircleAlert,
        message: "No diagnostics available",
        viewer: DiagnosticsViewer,
    },
    {
        id: "tokens",
        label: "Tokens",
        icon: List,
        message: "No lexical analysis available",
        viewer: TokensViewer,
    },
    {
        id: "ast",
        label: "AST",
        icon: GitFork,
        message: "No abstract syntax tree available",
        viewer: ASTViewer,
    },
    {
        id: "symbols",
        label: "Symbols",
        icon: Table2,
        message: "No symbol table available",
        viewer: SymbolTableViewer,
    },
    {
        id: "cfg",
        label: "CFG",
        icon: GitBranch,
        message: "No control-flow graph available",
        viewer: CFGViewer,
    },
    {
        id: "data-flow",
        label: "Data Flow",
        icon: Workflow,
        message: "No data flow analysis available",
        viewer: DataFlowViewer,
    },
    {
        id: "results",
        label: "Results",
        icon: FlaskConical,
        message: "No test results available",
        viewer: ResultsPanel,
    },
]

export function BottomPanel() {
    const activeTab = useWorkspaceStore((state) => state.activeAnalysisTab)

    const setActiveTab = useWorkspaceStore((state) => state.setActiveAnalysisTab)

    const toggleBottomPanel = useWorkspaceStore((state) => state.toggleBottomPanel)

    return (
        <section className="flex h-full min-h-0 min-w-0 flex-col bg-panel">
            <Tabs
                value={activeTab}
                onValueChange={(value) => {
                    const tab = analysisTabs.find((item) => item.id === value)

                    if (tab) {
                        setActiveTab(tab.id)
                    }
                }}
                className="min-h-0 min-w-0 flex-1 gap-0"
            >
                <header className="flex h-(--tab-height) shrink-0 items-center border-b px-2">
                    <div className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden scrollbar-none">
                        <TabsList variant="line" className="h-8 justify-start gap-1">
                            {analysisTabs.map((tab) => {
                                const Icon = tab.icon

                                return (
                                    <TabsTrigger
                                        key={tab.id}
                                        value={tab.id}
                                        className="gap-1.5 px-2 text-xs"
                                    >
                                        <Icon className="size-3.5" />

                                        {tab.label}
                                    </TabsTrigger>
                                )
                            })}
                        </TabsList>
                    </div>

                    <IconButton
                        icon={X}
                        label="Close bottom panel"
                        tooltip={false}
                        iconClassName="size-4"
                        className="shrink-0"
                        onClick={toggleBottomPanel}
                    />
                </header>

                {analysisTabs.map((tab) => {
                    const Viewer = tab.viewer

                    return (
                        <TabsContent
                            key={tab.id}
                            value={tab.id}
                            className="min-h-0 min-w-0 flex-1 overflow-hidden"
                        >
                            {activeTab === tab.id &&
                                (Viewer ? (
                                    <Suspense
                                        fallback={
                                            <div
                                                role="status"
                                                className="flex h-full min-h-0 items-center justify-center gap-2 text-xs text-muted-foreground"
                                            >
                                                <LoaderCircle className="size-4 animate-spin" />
                                                Loading {tab.label}...
                                            </div>
                                        }
                                    >
                                        <Viewer />
                                    </Suspense>
                                ) : (
                                    <EmptyState
                                        icon={tab.icon}
                                        title={tab.message}
                                        className="h-full min-h-24 gap-3"
                                        titleClassName="font-normal text-muted-foreground"
                                    />
                                ))}
                        </TabsContent>
                    )
                })}
            </Tabs>
        </section>
    )
}
