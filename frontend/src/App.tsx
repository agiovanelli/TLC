import { WorkspaceLayout } from
    "@/components/layout/WorkspaceLayout"

import { UnsavedChangesDialog } from
    "@/features/editor/components/UnsavedChangesDialog"

import { useBeforeUnload } from
    "@/hooks/useBeforeUnload"

export default function App() {

    useBeforeUnload()

    return (
        <>

            <WorkspaceLayout />

            <UnsavedChangesDialog />

        </>
    )
}