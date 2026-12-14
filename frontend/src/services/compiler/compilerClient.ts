import type {
    LibraryDiscoveryRequest,
    LibraryDiscoveryResponse,
    AnalyzeRequest,
    AnalyzeResponse,
    GenerateRequest,
    GenerateResponse,
    RunRequest,
    RunResponse,
} from "@/types/compiler"

export interface CompilerClientOptions {
    signal?: AbortSignal
}

export interface CompilerClient {
    discoverLibraries(
        request: LibraryDiscoveryRequest,
        options?: CompilerClientOptions,
    ): Promise<LibraryDiscoveryResponse>

    analyze(request: AnalyzeRequest, options?: CompilerClientOptions): Promise<AnalyzeResponse>

    generate(request: GenerateRequest, options?: CompilerClientOptions): Promise<GenerateResponse>

    run(request: RunRequest, options?: CompilerClientOptions): Promise<RunResponse>
}
