import { AnalysisSelect } from "@/components/analysis/AnalysisSelect"

import { FlaskConical } from "lucide-react"

export interface TestOption {
    testId: string
    testName: string
}

interface TestSelectorProps {
    tests: readonly TestOption[]

    selectedTestId: string | null

    onSelect: (testId: string) => void

    disabled?: boolean

    allowAll?: boolean
}

export function TestSelector({
    tests,
    selectedTestId,
    onSelect,
    disabled = false,
    allowAll = false,
}: TestSelectorProps) {
    return (
        <div className="flex min-w-0 items-center gap-2">
            <FlaskConical className="size-3.5 shrink-0 text-muted-foreground" />

            <AnalysisSelect
                aria-label="Select test"
                value={selectedTestId ?? ""}
                disabled={disabled || tests.length === 0}
                onChange={(event) => onSelect(event.target.value)}
                className="min-w-24 max-w-48"
            >
                {tests.length === 0 ? (
                    <option value="">No tests available</option>
                ) : (
                    allowAll && <option value="">All tests</option>
                )}

                {tests.map((test) => (
                    <option key={test.testId} value={test.testId}>
                        {test.testName}
                    </option>
                ))}
            </AnalysisSelect>
        </div>
    )
}
