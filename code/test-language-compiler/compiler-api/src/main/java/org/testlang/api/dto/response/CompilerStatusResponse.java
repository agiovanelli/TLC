package org.testlang.api.dto.response;

// Distingue la disponibilità del backend dalle operazioni esposte.
public record CompilerStatusResponse(
        String status,
        String apiVersion,
        Capabilities capabilities) {

    public record Capabilities(
            boolean discoverLibraries,
            boolean analyze,
            boolean generate,
            boolean run) {
    }
}
