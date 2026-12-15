// Gestisce la selezione locale dei file senza mantenere un input nel workspace.
interface FilePickerOptions {
    accept: string
    multiple?: boolean
    onSelect: (files: File[]) => void | Promise<void>
}

export function openFilePicker({ accept, multiple = false, onSelect }: FilePickerOptions): void {
    const input = document.createElement("input")

    input.type = "file"
    input.accept = accept
    input.multiple = multiple

    input.onchange = async () => {
        const files = Array.from(input.files ?? [])

        if (files.length > 0) {
            await onSelect(files)
        }
    }

    input.click()
}
