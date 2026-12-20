
package org.testlang.compiler;

import java.util.ArrayList;
import java.util.List;

import org.antlr.runtime.ANTLRStringStream;
import org.antlr.runtime.Token;
import org.junit.jupiter.api.Test;

import org.testlang.parser.TestLanguageLexer;

import static org.junit.jupiter.api.Assertions.*;
import static org.testlang.parser.TestLanguageLexer.*;

class TestLanguageLexerTest {

    private TestLanguageLexer createLexer(String source) {

        return new TestLanguageLexer(
                new ANTLRStringStream(source)
        );
    }

    private List<Integer> tokenize(String source) {

        TestLanguageLexer lexer = createLexer(source);

        List<Integer> types = new ArrayList<>();

        Token token;

        while ((token = lexer.nextToken()).getType()
                != Token.EOF) {

            if (token.getChannel() == Token.DEFAULT_CHANNEL) {

                types.add(token.getType());
            }
        }

        assertFalse(
                lexer.hasLexicalErrors(),
                lexer.getLexicalErrors().toString()
        );

        return types;
    }

    @Test
    void shouldRecognizeAllKeywords() {

        assertEquals(
                List.of(
                        TEST, END, INPUT, IN,
                        SET, CALL,
                        AS, ASTRUE, ASFALSE, ASNULL,
                        IF, THEN, ELSE, FOR, TO,
                        AND, OR, NOT,
                        TRUE, FALSE, NULL
                ),
                tokenize("""
                        TEST END INPUT IN SET CALL
                        AS ASTRUE ASFALSE ASNULL
                        IF THEN ELSE FOR TO
                        AND OR NOT TRUE FALSE NULL
                        """)
        );
    }

    @Test
    void shouldRecognizeIdentifiers() {

        assertEquals(
                List.of(ID, ID, ID, ID, ID),
                tokenize("result Result _value x1 TESTING")
        );
    }

    @Test
    void shouldDistinguishKeywordsFromIdentifiers() {

        assertEquals(
                List.of(TEST, ID, ID, ID, TRUE, ID),
                tokenize("TEST test Test TEST123 TRUE true")
        );
    }

    @Test
    void shouldRecognizeNumericLiterals() {

        assertEquals(
                List.of(INTEGER, INTEGER, DECIMAL, DECIMAL),
                tokenize("0 100 19.99 0.5")
        );
    }

    @Test
    void shouldRecognizeNegativeNumbers() {

        assertEquals(
                List.of(MINUS, INTEGER, MINUS, DECIMAL),
                tokenize("-5 -19.99")
        );
    }

    @Test
    void shouldRecognizeSubtractionWithoutSpaces() {

        assertEquals(
                List.of(INTEGER, MINUS, INTEGER),
                tokenize("10-5")
        );
    }

    @Test
    void shouldRecognizeArithmeticOperators() {

        assertEquals(
                List.of(PLUS, MINUS, MULT, DIV, MOD),
                tokenize("+ - * / %")
        );
    }

    @Test
    void shouldRecognizeComparisonOperators() {

        assertEquals(
                List.of(EQ, NEQ, GE, LE, GT, LT, ASSIGN),
                tokenize("== != >= <= > < =")
        );
    }

    @Test
    void shouldRecognizeStrings() {

        assertEquals(
                List.of(STRING, STRING, STRING),
                tokenize("\"Hello\" \"Mario Rossi\" \"\"")
        );
    }

    @Test
    void shouldRecognizeFunctionCallTokens() {

        assertEquals(
                List.of(
                        CALL, ID, LPAREN,
                        INTEGER, COMMA, INTEGER,
                        RPAREN
                ),
                tokenize("CALL add(10, 5)")
        );
    }

    @Test
    void shouldIgnoreComments() {

        assertEquals(
                List.of(SET, ID, ASSIGN, INTEGER),
                tokenize("""
                        ?? Initial comment
                        SET x = 10 ?? Inline comment
                        """)
        );
    }

    @Test
    void shouldIgnoreWhitespace() {

        assertEquals(
                List.of(SET, ID, ASSIGN, INTEGER),
                tokenize("SET \t x \r\n = \n 10")
        );
    }

    @Test
    void shouldNotInterpretStringContentAsComment() {

        assertEquals(
                List.of(STRING),
                tokenize("\"Hello?? World\"")
        );
    }

    @Test
    void shouldDetectIllegalCharacter() {

        TestLanguageLexer lexer = createLexer("@");

        lexer.nextToken();

        assertTrue(lexer.hasLexicalErrors());
    }

    @Test
    void shouldRejectSemicolon() {

        TestLanguageLexer lexer = createLexer(";");

        lexer.nextToken();

        assertTrue(lexer.hasLexicalErrors());
    }

    @Test
    void shouldDetectUnterminatedString() {

        TestLanguageLexer lexer =
                createLexer("\"Hello");

        lexer.nextToken();

        assertTrue(lexer.hasLexicalErrors());
    }

    @Test
    void shouldAcceptSyntacticallyInvalidTokenSequence() {

        assertEquals(
                List.of(INPUT, INPUT, ID, TO, TO, INTEGER),
                tokenize("INPUT INPUT x TO TO 100")
        );
    }
}
