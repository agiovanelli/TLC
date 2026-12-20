package org.testlang.api.library.fixtures;

// Metodi di prova compatibili e non compatibili con la sintassi e la semantica TLC.
public class DiscoveryFixture {
    static {
        System.setProperty("tlc.test.discovery.initialized", "true");
    }

    public static int sum(int left, int right) { return left + right; }
    public static Integer sum(Integer left, Integer right) { return left + right; }
    public static Double decimal(double value) { return value; }
    public static boolean valid(Boolean value) { return Boolean.TRUE.equals(value); }
    public static String text(String value) { return value; }
    public static void reset() {}
    public static int increment() { return 1; }

    public static long unsupported(long value) { return value; }
    public static float unsupportedFloat(float value) { return value; }
    public static Void boxedVoid() { return null; }
    public static int array(int[] values) { return values.length; }
    public static int varargs(int... values) { return values.length; }
    public static int TEST() { return 1; }
    public static int $name() { return 1; }
    public static int café() { return 1; }
    public int instance() { return 1; }
    private static int hidden() { return 1; }

    static class Hidden {
        public static int inaccessible() { return 1; }
    }
}
