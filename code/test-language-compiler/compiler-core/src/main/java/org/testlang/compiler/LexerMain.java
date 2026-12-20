
package org.testlang.compiler;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.HashMap;
import java.util.Map;

import org.antlr.runtime.ANTLRStringStream;
import org.antlr.runtime.CommonTokenStream;
import org.antlr.runtime.Token;

import org.testlang.parser.TestLanguageLexer;

public class LexerMain {

    private static final Map<Integer, String> TOKEN_NAMES =
            loadTokenNames();

    public static void main(String[] args) {

        String source = """
                TEST "Calculator validation"

                    INPUT x IN -100 TO 100

                    ?? Variable declarations
                    SET a = 10
                    SET price = 19.99
                    SET active = TRUE

                    SET result = CALL add(x, a)

                    IF result >= 0 AND active THEN
                        ASTRUE result != 0
                    ELSE
                        ASFALSE active
                    END

                    FOR i = 1 TO 5 THEN
                        AS i % 2, 0
                    END

                    SET user = NULL
                    ASNULL user

                END
                """;

        ANTLRStringStream input =
                new ANTLRStringStream(source);

        TestLanguageLexer lexer =
                new TestLanguageLexer(input);

        CommonTokenStream tokens =
                new CommonTokenStream(lexer);

        tokens.fill();

        System.out.println("LEXICAL ANALYSIS");
        System.out.println("-".repeat(75));

        System.out.printf(
                "%-6s %-18s %-28s %-8s %-8s%n",
                "ID", "TOKEN", "TEXT", "LINE", "COLUMN"
        );

        System.out.println("-".repeat(75));

        for (Object element : tokens.getTokens()) {

            Token token = (Token) element;

            if (token.getType() == Token.EOF) {
                continue;
            }

            if (token.getChannel() != Token.DEFAULT_CHANNEL) {
                continue;
            }

            String tokenName = TOKEN_NAMES.getOrDefault(
                    token.getType(),
                    "UNKNOWN"
            );

            System.out.printf(
                    "%-6d %-18s %-28s %-8d %-8d%n",
                    token.getType(),
                    tokenName,
                    token.getText(),
                    token.getLine(),
                    token.getCharPositionInLine() + 1
            );
        }

        System.out.println("-".repeat(75));

        if (lexer.hasLexicalErrors()) {

            System.out.println("LEXICAL ANALYSIS FAILED");

            for (String error : lexer.getLexicalErrors()) {
                System.out.println(error);
            }

        } else {

            System.out.println("LEXICAL ANALYSIS SUCCESSFUL");
        }
    }

    private static Map<Integer, String> loadTokenNames() {

        Map<Integer, String> names = new HashMap<>();

        for (Field field :
                TestLanguageLexer.class.getDeclaredFields()) {

            int modifiers = field.getModifiers();

            if (field.getType() == int.class
                    && Modifier.isPublic(modifiers)
                    && Modifier.isStatic(modifiers)
                    && Modifier.isFinal(modifiers)) {

                try {

                    names.put(
                            field.getInt(null),
                            field.getName()
                    );

                } catch (IllegalAccessException e) {

                    throw new IllegalStateException(e);
                }
            }
        }

        return names;
    }
}