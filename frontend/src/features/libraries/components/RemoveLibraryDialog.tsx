import {
    Trash2,
    Package,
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

import { useLibraryStore } from "@/stores/libraryStore"

import {
    confirmLibraryRemoval,
} from "@/services/libraryService"

import { formatFileSize } from "@/lib/formatters"

export function RemoveLibraryDialog() {

    const pendingLibrary = useLibraryStore(
        (state) =>
            state.libraries.find(
                (library) =>
                    library.id === state.pendingRemoveLibraryId
            )
    )

    const setPendingRemoveLibrary = useLibraryStore(
        (state) => state.setPendingRemoveLibrary
    )

    function handleCancel() {

        setPendingRemoveLibrary(null)
    }

    return (
        <AlertDialog

            open={Boolean(pendingLibrary)}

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
                                       rounded-lg bg-error/10"
                        >

                            <Trash2 className="size-5 text-error" />

                        </div>

                        <AlertDialogTitle className="text-base">

                            Remove library?

                        </AlertDialogTitle>

                    </div>

                    <AlertDialogDescription>

                        This library will be removed from
                        the current workspace. The original
                        file on your computer will not be deleted.

                    </AlertDialogDescription>

                </AlertDialogHeader>

                {pendingLibrary && (

                    <div
                        className="flex items-center gap-3
                                   rounded-md border bg-muted/50 p-3"
                    >

                        <Package
                            className="size-5 shrink-0 text-primary"
                        />

                        <div className="min-w-0">

                            <p className="break-all text-sm font-medium">

                                {pendingLibrary.name}

                            </p>

                            <p
                                className="text-xs text-muted-foreground"
                            >

                                {formatFileSize(pendingLibrary.size)}

                            </p>

                        </div>

                    </div>
                )}

                <AlertDialogFooter className="mt-2">

                    <AlertDialogCancel onClick={handleCancel}>

                        Cancel

                    </AlertDialogCancel>

                    <Button

                        variant="destructive"

                        onClick={confirmLibraryRemoval}
                    >

                        <Trash2 className="size-4" />

                        Remove library

                    </Button>

                </AlertDialogFooter>

            </AlertDialogContent>

        </AlertDialog>
    )
}