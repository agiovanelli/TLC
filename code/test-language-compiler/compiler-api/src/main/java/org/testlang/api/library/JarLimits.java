package org.testlang.api.library;

// Limiti aggiuntivi per la validazione del contenuto degli archivi.
record JarLimits(long maxArchiveBytes, long maxExpandedBytes, int maxEntries) {
    static JarLimits defaults() {
        return new JarLimits(25L * 1024 * 1024, 128L * 1024 * 1024, 10_000);
    }

    JarLimits {
        if (maxArchiveBytes <= 0 || maxExpandedBytes <= 0 || maxEntries <= 0) {
            throw new IllegalArgumentException("Invalid JAR limits");
        }
    }
}
