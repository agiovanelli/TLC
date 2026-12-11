import {
    FolderOpen,
    Package,
    Braces,
    FlaskConical,
    Ellipsis,
} from "lucide-react"

import {
    FileExplorer,
} from "@/features/explorer/components/FileExplorer"

import {
    FunctionExplorer,
} from "@/features/functions/components/FunctionExplorer"

import {
    LibraryManager,
} from "@/features/libraries/components/LibraryManager"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

import { useWorkspaceStore } from "@/stores/workspaceStore"

import type { SidebarSection } from "@/types/workspace"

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

    const activeSidebar = useWorkspaceStore(
        (state) => state.activeSidebar
    )

    const section = sections[activeSidebar]
    const Icon = section.icon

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

                <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Section options"
                    disabled
                >
                    <Ellipsis className="size-4" />
                </Button>

            </header>

            {/* Section content */}

            <ScrollArea
                className="min-h-0 w-full min-w-0 flex-1
               [&_[data-radix-scroll-area-viewport]>div]:!block"
            >

                {activeSidebar === "explorer" ? (

                    <FileExplorer />

                ) : activeSidebar === "libraries" ? (

                    <LibraryManager />

                ) : activeSidebar === "functions" ? (

                    <FunctionExplorer />

                ) : (

                    <div
                        className="flex flex-col items-center
                       gap-3 px-5 py-12 text-center"
                    >

                        <div className="rounded-xl bg-muted p-3">

                            <Icon
                                className="size-6 text-muted-foreground"
                            />

                        </div>

                        <p className="text-sm font-medium">

                            {section.message}

                        </p>

                        <p
                            className="text-xs leading-relaxed
                           text-muted-foreground"
                        >

                            {section.description}

                        </p>

                    </div>
                )}

            </ScrollArea>

        </aside>
    )
}