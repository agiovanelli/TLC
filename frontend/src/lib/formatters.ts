export function formatFileSize(
    bytes: number
): string {

    if (bytes === 0) {
        return "0 B"
    }

    const units = [
        "B",
        "KB",
        "MB",
        "GB",
        "TB",
    ]

    const index = Math.min(
        Math.floor(Math.log(bytes) / Math.log(1000)),
        units.length - 1
    )

    const value =
        bytes / Math.pow(1000, index)

    const decimals = index === 0 ? 0 : 1

    return `${value.toFixed(decimals)} ${units[index]}`
}