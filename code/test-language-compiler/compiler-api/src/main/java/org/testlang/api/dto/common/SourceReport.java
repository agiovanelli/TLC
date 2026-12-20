package org.testlang.api.dto.common;

// Identifica il documento e la versione del contenuto analizzato.
public interface SourceReport {
    String documentId();
    String sourceContent();
}
