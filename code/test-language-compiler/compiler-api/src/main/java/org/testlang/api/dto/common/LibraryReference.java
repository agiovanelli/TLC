package org.testlang.api.dto.common;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

// Il file binario viaggia in una parte multipart separata.
public record LibraryReference(@NotBlank String libraryId, @NotBlank String libraryName) {}
