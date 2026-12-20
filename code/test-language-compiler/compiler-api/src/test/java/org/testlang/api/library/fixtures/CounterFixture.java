package org.testlang.api.library.fixtures;

// Classe di seconda parte usata soltanto per verificare l'isolamento.
public class CounterFixture {
    private static int counter;

    static {
        System.setProperty("tlc.test.counter.initialized", "true");
    }

    public static int increment() {
        return ++counter;
    }
}
