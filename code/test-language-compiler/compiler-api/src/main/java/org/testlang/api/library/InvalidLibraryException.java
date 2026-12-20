package org.testlang.api.library;

// Errori previsti nella preparazione delle librerie, utilizzabili nella diagnostica.
public class InvalidLibraryException extends Exception {
    public enum Code {
        INVALID_ARCHIVE, ARCHIVE_LIMIT_EXCEEDED, UNSUPPORTED_ARCHIVE,
        DUPLICATE_LIBRARY_ID, DUPLICATE_CLASS
    }

    private final Code code;

    public InvalidLibraryException(Code code, String message) {
        super(message);
        this.code = code;
    }

    public InvalidLibraryException(Code code, String message, Throwable cause) {
        super(message, cause);
        this.code = code;
    }

    public Code code() {
        return code;
    }
}
