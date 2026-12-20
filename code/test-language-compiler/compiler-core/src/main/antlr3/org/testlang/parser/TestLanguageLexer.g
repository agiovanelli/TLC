
lexer grammar TestLanguageLexer;

options {
    language = Java;
}

@header {
    package org.testlang.parser;
}

// ERROR MANAGEMENT
@members {

    private final java.util.List<String> lexicalErrors =
        new java.util.ArrayList<String>();

    @Override
    public void displayRecognitionError(
            String[] tokenNames,
            RecognitionException e) {

        String message =
            getErrorHeader(e) + " " +
            getErrorMessage(e, tokenNames);

        lexicalErrors.add(message);
    }

    public java.util.List<String> getLexicalErrors() {

        return java.util.Collections.unmodifiableList(
            lexicalErrors
        );
    }

    public boolean hasLexicalErrors() {

        return !lexicalErrors.isEmpty();
    }
}

// STRUCTURE KEYWORDS
TEST        : 'TEST';
END         : 'END';

// INPUT GENERATION KEYWORDS
INPUT       : 'INPUT';
IN          : 'IN';

// VARIABLES AND FUNCTION CALLS
SET         : 'SET';
CALL        : 'CALL';

// ASSERTION KEYWORDS
AS          : 'AS';
ASTRUE      : 'ASTRUE';
ASFALSE     : 'ASFALSE';
ASNULL      : 'ASNULL';

// CONTROL FLOW KEYWORDS
IF          : 'IF';
THEN        : 'THEN';
ELSE        : 'ELSE';
FOR         : 'FOR';
TO          : 'TO';

// LOGICAL OPERATORS
AND         : 'AND';
OR          : 'OR';
NOT         : 'NOT';

// BOOLEAN AND NULL LITERALS
TRUE        : 'TRUE';
FALSE       : 'FALSE';
NULL        : 'NULL';

// ARITHMETIC OPERATORS
PLUS        : '+';
MINUS       : '-';
MULT        : '*';
DIV         : '/';
MOD         : '%';

// COMPARISON OPERATORS
EQ          : '==';
NEQ         : '!=';
GE          : '>=';
LE          : '<=';
GT          : '>';
LT          : '<';

// ASSIGNMENT OPERATOR
ASSIGN      : '=';

// DELIMITERS
LPAREN      : '(';
RPAREN      : ')';
COMMA       : ',';

// NUMERIC LITERALS
DECIMAL
    : DIGIT+ '.' DIGIT+
    ;

INTEGER
    : DIGIT+
    ;

// STRING LITERALS
STRING
    : '"' (~('"' | '\r' | '\n'))* '"'
    ;

// IDENTIFIERS
ID
    : LETTER (LETTER | DIGIT)*
    ;

// LINE COMMENTS
LINE_COMMENT
    : '??' ~('\r' | '\n')*
      { $channel = HIDDEN; }
    ;

// WHITESPACE
WS
    : (' ' | '\t' | '\r' | '\n')+
      { $channel = HIDDEN; }
    ;

// FRAGMENTS
fragment DIGIT
    : '0'..'9'
    ;

fragment LETTER
    : 'a'..'z'
    | 'A'..'Z'
    | '_'
    ;
