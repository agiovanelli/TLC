import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout"

import { NotificationProvider } from "@/components/common/NotificationProvider"

import { UnsavedChangesDialog } from "@/features/editor/components/UnsavedChangesDialog"
import { RemoveLibraryDialog } from "@/features/libraries/components/RemoveLibraryDialog"

import { useBeforeUnload } from "@/hooks/useBeforeUnload"

export default function App() {
    useBeforeUnload()

    return (
        <>
            <WorkspaceLayout />

            <UnsavedChangesDialog />

            <RemoveLibraryDialog />

            <NotificationProvider />
        </>
    )
}
