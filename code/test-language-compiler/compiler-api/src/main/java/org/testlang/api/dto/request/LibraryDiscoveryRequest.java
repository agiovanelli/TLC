package org.testlang.api.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.testlang.api.dto.common.*;
import java.util.List;

public record LibraryDiscoveryRequest(
        @NotBlank String requestId,
        @NotNull @PositiveOrZero @Max(9007199254740991L) Long libraryRevision,
        @NotNull List<@NotNull @Valid LibraryReference> libraries) {}
