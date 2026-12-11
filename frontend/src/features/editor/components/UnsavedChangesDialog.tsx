import { useState } from "react"

import {
    TriangleAlert,
    CircleAlert,
    Save,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel,
} from "@/components/ui/alert-dialog"

import { useDocumentStore } from "@/stores/documentStore"

import {
    discardAndCloseDocument,
    saveAndCloseDocument,
} from "@/services/fileService"

export function UnsavedChangesDialog() {

    const [error, setError] = useState<string | null>(null)

    const pendingDocument = useDocumentStore(
        (state) =>
            state.documents.find(
                (document) =>
                    document.id === state.pendingCloseDocumentId
            )
    )

    const setPendingCloseDocument = useDocumentStore(
        (state) => state.setPendingCloseDocument
    )

    function handleCancel() {

        setError(null)

        setPendingCloseDocument(null)
    }

    function handleDiscard() {

        if (!pendingDocument) {
            return
        }

        setError(null)

        discardAndCloseDocument(pendingDocument.id)
    }

    function handleSave() {

        if (!pendingDocument) {
            return
        }

        const success = saveAndCloseDocument(
            pendingDocument.id
        )

        if (!success) {

            setError(
                "Unable to export the document. Please try again."
            )

            return
        }

        setError(null)
    }

    return (
        <AlertDialog

            open={Boolean(pendingDocument)}

            onOpenChange={(open) => {

                if (!open) {
                    handleCancel()
                }
            }}
        >

            <AlertDialogContent className="sm:max-w-115">

                <AlertDialogHeader>

                    <div className="mb-2 flex items-center gap-3">

                        <div
                            className="flex size-11 shrink-0
                                       items-center justify-center
                                       rounded-lg bg-warning/10"
                        >

                            <TriangleAlert
                                className="size-6 text-warning"
                            />

                        </div>

                        <AlertDialogTitle className="text-base">
                            Unsaved changes
                        </AlertDialogTitle>

                    </div>

                    <AlertDialogDescription
                        className="space-y-3 text-sm"
                        asChild
                    >

                        <div>

                            <p>
                                Do you want to save the changes
                                you made to{" "}

                                <span className="break-all font-semibold
                                                 text-foreground">

                                    {pendingDocument?.name}

                                </span>
                                ?
                            </p>

                            <p>
                                Your changes will be lost if
                                you don't save them.
                            </p>

                            <p className="text-xs text-muted-foreground">
                                Saving will download a copy of the
                                document before closing it.
                            </p>

                        </div>

                    </AlertDialogDescription>

                </AlertDialogHeader>

                {error && (

                    <div
                        role="alert"
                        className="flex items-center gap-2
                                   rounded-md border border-error/20
                                   bg-error/10 p-3 text-xs text-error"
                    >

                        <CircleAlert className="size-4 shrink-0" />

                        {error}

                    </div>
                )}

                <AlertDialogFooter className="mt-2">

                    <AlertDialogCancel onClick={handleCancel}>
                        Cancel
                    </AlertDialogCancel>

                    <Button
                        variant="outline"
                        className="border-error/30 text-error
                                   hover:bg-error/10 hover:text-error"
                        onClick={handleDiscard}
                    >
                        Don't save
                    </Button>

                    <Button onClick={handleSave}>

                        <Save className="size-4" />

                        Save

                    </Button>

                </AlertDialogFooter>

            </AlertDialogContent>

        </AlertDialog>
    )
}