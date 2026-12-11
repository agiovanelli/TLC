import {
    Files,
    Package,
    Braces,
    FlaskConical,
} from "lucide-react"

import type { LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

import { cn } from "@/lib/utils"
import { useWorkspaceStore } from "@/stores/workspaceStore"

import type { SidebarSection } from "@/types/workspace"

interface ActivityItem {
    id: SidebarSection
    label: string
    icon: LucideIcon
}

const activities: ActivityItem[] = [
    {
        id: "explorer",
        label: "Explorer",
        icon: Files,
    },
    {
        id: "libraries",
        label: "Libraries",
        icon: Package,
    },
    {
        id: "functions",
        label: "Functions",
        icon: Braces,
    },
    {
        id: "tests",
        label: "Tests",
        icon: FlaskConical,
    },
]

export function ActivityBar() {

    const activeSidebar = useWorkspaceStore(
        (state) => state.activeSidebar
    )

    const sidebarOpen = useWorkspaceStore(
        (state) => state.sidebarOpen
    )

    const setActiveSidebar = useWorkspaceStore(
        (state) => state.setActiveSidebar
    )

    return (
        <nav
            aria-label="Workspace navigation"
            className="flex w-(--activity-bar-width) shrink-0
                       flex-col items-center gap-1 border-r
                       bg-activity-bar py-2"
        >

            {activities.map((activity) => {

                const Icon = activity.icon

                const isActive =
                    sidebarOpen &&
                    activeSidebar === activity.id

                return (
                    <Tooltip key={activity.id}>

                        <TooltipTrigger asChild>

                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label={activity.label}
                                aria-pressed={isActive}
                                onClick={() =>
                                    setActiveSidebar(activity.id)
                                }
                                className={cn(
                                    "relative size-10 rounded-md",
                                    "text-muted-foreground",
                                    isActive &&
                                        "bg-selection text-selection-foreground"
                                )}
                            >

                                {isActive && (
                                    <span
                                        className="absolute -left-1
                                                   h-6 w-0.5 rounded-full
                                                   bg-primary"
                                    />
                                )}

                                <Icon className="size-5" />

                            </Button>

                        </TooltipTrigger>

                        <TooltipContent side="right">
                            {activity.label}
                        </TooltipContent>

                    </Tooltip>
                )
            })}

        </nav>
    )
}