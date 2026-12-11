import {
    CircleAlert,
    List,
    GitFork,
    Table2,
    GitBranch,
    Workflow,
    FlaskConical,
    X,
} from "lucide-react"

import type { LucideIcon } from "lucide-react"
import type { ComponentType } from "react"

import { Button } from "@/components/ui/button"

import {
    Tabs,
    TabsList,
    TabsTrigger,
    TabsContent,
} from "@/components/ui/tabs"

import { DiagnosticsViewer } from "@/features/diagnostics/components/DiagnosticsViewer"
import { TokensViewer } from "@/features/tokens/components/TokensViewer"
import { SymbolTableViewer } from "@/features/symbols/components/SymbolTableViewer"

import { useWorkspaceStore } from "@/stores/workspaceStore"

import type { AnalysisTab } from "@/types/workspace"

interface AnalysisItem {
    id: AnalysisTab
    label: string
    icon: LucideIcon
    message: string
}

const analysisTabs: AnalysisItem[] = [
    {
        id: "diagnostics",
        label: "Diagnostics",
        icon: CircleAlert,
        message: "No diagnostics available",
    },
    {
        id: "tokens",
        label: "Tokens",
        icon: List,
        message: "No lexical analysis available",
    },
    {
        id: "ast",
        label: "AST",
        icon: GitFork,
        message: "No abstract syntax tree available",
    },
    {
        id: "symbols",
        label: "Symbols",
        icon: Table2,
        message: "No symbol table available",
    },
    {
        id: "cfg",
        label: "CFG",
        icon: GitBranch,
        message: "No control-flow graph available",
    },
    {
        id: "data-flow",
        label: "Data Flow",
        icon: Workflow,
        message: "No data-flow analysis available",
    },
    {
        id: "results",
        label: "Results",
        icon: FlaskConical,
        message: "No test results available",
    },
]

const analysisViewers: Partial<
    Record<AnalysisTab, ComponentType>
> = {
    diagnostics: DiagnosticsViewer,
    tokens: TokensViewer,
    symbols: SymbolTableViewer,
}

export function BottomPanel() {

    const activeTab = useWorkspaceStore(
        (state) => state.activeAnalysisTab
    )

    const setActiveTab = useWorkspaceStore(
        (state) => state.setActiveAnalysisTab
    )

    const toggleBottomPanel = useWorkspaceStore(
        (state) => state.toggleBottomPanel
    )

    return (
        <section className="flex h-full min-h-0 min-w-0 flex-col bg-panel">

            <Tabs
                value={activeTab}
                onValueChange={(value) =>
                    setActiveTab(value as AnalysisTab)
                }
                className="min-h-0 min-w-0 flex-1 gap-0"
            >

                {/* Panel header */}

                <header
                    className="flex h-(--tab-height) shrink-0
                               items-center border-b px-2"
                >

                    <div
                        className="min-w-0 flex-1 overflow-x-auto
                                   overflow-y-hidden scrollbar-none"
                    >

                        <TabsList
                            variant="line"
                            className="h-8 justify-start gap-1"
                        >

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

                    <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Close bottom panel"
                        onClick={toggleBottomPanel}
                        className="shrink-0"
                    >
                        <X className="size-4" />
                    </Button>

                </header>

                {/* Panel content */}

                {analysisTabs.map((tab) => {

                    const Icon = tab.icon

                    const Viewer = analysisViewers[tab.id]

                    return (
                        <TabsContent
                            key={tab.id}
                            value={tab.id}
                            className="min-h-0 min-w-0 flex-1
                                       overflow-hidden"
                        >

                            {Viewer ? (

                                <Viewer />

                            ) : (

                                <div
                                    className="flex h-full min-h-24
                                               flex-col items-center
                                               justify-center gap-3
                                               overflow-auto p-4
                                               text-center"
                                >

                                    <Icon
                                        className="size-7
                                                   text-muted-foreground/60"
                                    />

                                    <p className="text-xs text-muted-foreground">

                                        {tab.message}

                                    </p>

                                </div>

                            )}

                        </TabsContent>
                    )
                })}

            </Tabs>

        </section>
    )
}