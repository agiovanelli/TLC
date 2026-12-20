package org.testlang.api.service;

import org.springframework.stereotype.Service;
import org.testlang.api.dto.response.CompilerStatusResponse;

// Mantiene lo stato delle funzionalità effettivamente disponibili tramite le API.
@Service
public class CompilerStatusService {

    public CompilerStatusResponse getStatus() {
        // TODO: aggiornare le capabilities all'integrazione delle singole operazioni.
        return new CompilerStatusResponse(
                "UP",
                "1",
                new CompilerStatusResponse.Capabilities(false, false, false, false));
    }
}
