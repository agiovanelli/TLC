package org.testlang.api.config;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;

import static org.junit.jupiter.api.Assertions.*;

class WebConfigurationTest {

    private static final String LOCALHOST = "http://localhost:5173";
    private static final String LOOPBACK = "http://127.0.0.1:5173";

    private CorsConfiguration createConfiguration(List<String> origins) {
        WebConfiguration configuration = new WebConfiguration(new CorsProperties(origins));
        InspectableCorsRegistry registry = new InspectableCorsRegistry();

        configuration.addCorsMappings(registry);

        return registry.getCompilerConfiguration();
    }

    @Test
    void shouldAllowConfiguredFrontendOrigins() {
        CorsConfiguration configuration = createConfiguration(List.of(LOCALHOST, LOOPBACK));

        assertEquals(LOCALHOST, configuration.checkOrigin(LOCALHOST));
        assertEquals(LOOPBACK, configuration.checkOrigin(LOOPBACK));
        assertEquals(Boolean.FALSE, configuration.getAllowCredentials());
    }

    @Test
    void shouldRejectUnconfiguredOrigins() {
        CorsConfiguration configuration = createConfiguration(List.of(LOCALHOST));

        assertNull(configuration.checkOrigin("https://example.com"));
        assertNull(configuration.checkOrigin(LOOPBACK));
    }

    @Test
    void shouldAllowOnlySupportedMethods() {
        CorsConfiguration configuration = createConfiguration(List.of(LOCALHOST));

        assertNotNull(configuration.checkHttpMethod(HttpMethod.GET));
        assertNotNull(configuration.checkHttpMethod(HttpMethod.POST));
        assertNotNull(configuration.checkHttpMethod(HttpMethod.OPTIONS));
        assertNull(configuration.checkHttpMethod(HttpMethod.DELETE));
    }

    @Test
    void shouldRejectWildcardOrigins() {
        assertThrows(IllegalArgumentException.class, () -> new CorsProperties(List.of("*")));
    }

    @Test
    void shouldNotAllowCrossOriginRequestsWithoutConfiguredOrigins() {
        CorsConfiguration configuration = createConfiguration(List.of());

        assertNull(configuration.checkOrigin(LOCALHOST));
    }

    // Espone la configurazione registrata esclusivamente per i test.
    private static class InspectableCorsRegistry extends CorsRegistry {

        CorsConfiguration getCompilerConfiguration() {
            return getCorsConfigurations().get("/api/compiler/**");
        }
    }
}
