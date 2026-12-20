package org.testlang.api.config;

import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

// Mantiene le origini autorizzate nella configurazione dell'applicazione.
@ConfigurationProperties(prefix = "compiler.api.cors")
public record CorsProperties(List<String> allowedOrigins) {

    public CorsProperties {
        allowedOrigins = allowedOrigins == null
                ? List.of()
                : List.copyOf(allowedOrigins);

        if (allowedOrigins.stream().anyMatch(origin -> origin.isBlank() || origin.contains("*"))) {
            throw new IllegalArgumentException("CORS origins must be explicit and non-empty");
        }
    }
}
