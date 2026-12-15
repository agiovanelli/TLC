import { lazy, Suspense } from "react"

import { FolderOpen, Package, Braces, FlaskConical, Ellipsis, LoaderCircle } from "lucide-react"

import { FileExplorer } from "@/features/explorer/components/FileExplorer"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

import { useWorkspaceStore } from "@/stores/workspaceStore"

import type { SidebarSection } from "@/types/workspace"

const FunctionExplorer = lazy(() =>
    import("@/features/functions/components/FunctionExplorer").then((module) => ({
        default: module.FunctionExplorer,
    })),
)

const LibraryManager = lazy(() =>
    import("@/features/libraries/components/LibraryManager").then((module) => ({
        default: module.LibraryManager,
    })),
)

const TestExplorer = lazy(() =>
    import("@/features/tests/components/TestExplorer").then((module) => ({
        default: module.TestExplorer,
    })),
)

const sections = {
    explorer: {
        title: "Explorer",
        icon: FolderOpen,
        message: "No files open",
        description: "Open or create a source file.",
    },

    libraries: {
        title: "Libraries",
        icon: Package,
        message: "No libraries loaded",
        description: "Import a JAR library to get started.",
    },

    functions: {
        title: "Functions",
        icon: Braces,
        message: "No functions available",
        description: "Functions from imported libraries will appear here.",
    },

    tests: {
        title: "Tests",
        icon: FlaskConical,
        message: "No tests available",
        description: "Test declarations will appear here.",
    },
} satisfies Record<
    SidebarSection,
    {
        title: string
        icon: typeof FolderOpen
        message: string
        description: string
    }
>

export function Sidebar() {
    const activeSidebar = useWorkspaceStore((state) => state.activeSidebar)

    const section = sections[activeSidebar]

    return (
        <aside className="flex h-full w-full min-w-0 flex-col overflow-hidden bg-sidebar">
            {/* Section header */}

            <header
                className="flex h-9 shrink-0 items-center
                           justify-between border-b px-3"
            >
                <span className="text-xs font-semibold uppercase tracking-wide">
                    {section.title}
                </span>

                <Button variant="ghost" size="icon-xs" aria-label="Section options" disabled>
                    <Ellipsis className="size-4" />
                </Button>
            </header>

            {/* Section content */}

            <ScrollArea
                className="min-h-0 w-full min-w-0 flex-1
               [&_[data-radix-scroll-area-viewport]>div]:!block"
            >
                <Suspense
                    fallback={
                        <div
                            role="status"
                            className="flex items-center justify-center gap-2 p-6 text-xs text-muted-foreground"
                        >
                            <LoaderCircle className="size-4 shrink-0 animate-spin" />
                            Loading {section.title}...
                        </div>
                    }
                >
                    {activeSidebar === "explorer" ? (
                        <FileExplorer />
                    ) : activeSidebar === "libraries" ? (
                        <LibraryManager />
                    ) : activeSidebar === "functions" ? (
                        <FunctionExplorer />
                    ) : (
                        <TestExplorer />
                    )}
                </Suspense>
            </ScrollArea>
        </aside>
    )
}
