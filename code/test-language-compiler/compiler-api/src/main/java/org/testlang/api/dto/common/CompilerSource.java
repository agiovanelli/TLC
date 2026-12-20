package org.testlang.api.dto.common;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public record CompilerSource(@NotBlank String documentId, @NotBlank String documentName,
                             @NotNull String sourceContent) {}
