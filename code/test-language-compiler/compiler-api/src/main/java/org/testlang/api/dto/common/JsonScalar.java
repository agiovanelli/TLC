package org.testlang.api.dto.common;

import tools.jackson.databind.JsonNode;

// I valori del linguaggio non comprendono oggetti o array.
public final class JsonScalar {
    private JsonScalar() {}

    public static void validate(JsonNode value) {
        if (value != null && !(value.isNull() || value.isString()
                || value.isNumber() || value.isBoolean())) {
            throw new IllegalArgumentException("Expected a JSON scalar value");
        }
    }
}
