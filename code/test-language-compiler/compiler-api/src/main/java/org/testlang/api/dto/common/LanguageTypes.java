package org.testlang.api.dto.common;

// Tipi esposti dal linguaggio, indipendenti dai tipi Java.
public final class LanguageTypes {
    private LanguageTypes() {}
    public enum ValueType { INTEGER, DECIMAL, BOOLEAN, STRING }
    public enum FunctionReturnType { INTEGER, DECIMAL, BOOLEAN, STRING, VOID }
    public enum InferredType { INTEGER, DECIMAL, BOOLEAN, STRING, NULL, UNKNOWN }
}
