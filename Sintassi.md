# Sintassi

## 1. Parole chiave

| Categoria | Keyword | Scopo |
|---|---|---|
| Struttura | `TEST`, `END` | Aprire un test e chiudere un blocco |
| Variabili e chiamate | `SET`, `CALL` | Assegnare valori ed eseguire funzioni |
| Asserzioni | `AS`, `ASTRUE`, `ASFALSE`, `ASNULL` | Verificare i risultati |
| Flusso di controllo | `IF`, `THEN`, `ELSE`, `FOR`, `TO` | Condizioni e cicli con intervallo |
| Operatori logici | `AND`, `OR`, `NOT` | Combinare condizioni |
| Valori letterali | `TRUE`, `FALSE`, `NULL` | Booleani e valore nullo |

Le parole chiave sono scritte in maiuscolo. I nomi delle variabili e delle funzioni sono identificatori distinti dalle parole riservate.

## 2. Struttura di un programma

Un programma è formato da uno o più blocchi `TEST`. Ogni test ha un nome racchiuso tra doppi apici, contiene una o più istruzioni e termina con `END`.

```text
TEST "Addition test"
    AS 5 + 3, 8
END

TEST "Subtraction test"
    AS 10 - 4, 6
END
```

## 3. Variabili e assegnazioni: `SET`

`SET` assegna il risultato di un'espressione a un identificatore; non serve specificare il tipo nel testo del programma poichè viene dedotto dal valore assegnato.
`SET` crea una variabile se assente e ne aggiorna il valore se già presente.

```text
SET age = 25
SET price = 19.99
SET name = "Mario"
SET active = TRUE
SET user = NULL

SET x = 10
SET x = 20
AS x, 20
```


## 4. Chiamate a funzioni: `CALL`

`CALL` invoca una funzione messa a disposizione dall'interprete. La chiamata può essere utilizzata come espressione o come istruzione autonoma.

```text
SET result = CALL add(10, 5)
AS result, 15

CALL resetCalculator()
```

Forma generale:

```text
CALL functionName(argument1, argument2)
```

È ammessa anche una lista vuota di argomenti: `CALL functionName()`. Il nome della funzione, il numero e il tipo degli argomenti saranno controllati semanticamente.

## 5. Asserzioni

`AS` confronta due valori, mentre le altre asserzioni verificano proprietà specifiche.

| Istruzione | Forma | Significato |
|---|---|---|
| `AS` | `AS actual, expected` | Verifica l'uguaglianza tra risultato ottenuto e risultato atteso |
| `ASTRUE` | `ASTRUE expression` | L'espressione deve essere vera |
| `ASFALSE` | `ASFALSE expression` | L'espressione deve essere falsa |
| `ASNULL` | `ASNULL expression` | Il valore deve essere nullo |

```text
SET result = CALL add(10, 5)
AS result, 15
ASTRUE result > 10
ASFALSE result < 0

SET user = NULL
ASNULL user
```

Un'asserzione falsa è un **test fallito**, non necessariamente un errore sintattico o semantico.

## 6. Condizioni: `IF`, `THEN`, `ELSE`, `END`

```text
IF age >= 18 THEN
    ASTRUE active
ELSE
    ASFALSE active
END
```

Il ramo `ELSE` è facoltativo:

```text
IF result > 0 THEN
    ASTRUE result != 0
END
```


## 7. Cicli: `FOR`, `TO`, `THEN`, `END`

`FOR` incremententa in automatico di 1; se l'estremo iniziale è maggiore di quello finale, vengono eseguite zero iterazioni.

Il ciclo iniziale usa un intervallo intero inclusivo:

```text
FOR i = 1 TO 5 THEN
    ASTRUE i > 0
END
```


## 8. Tipi e letterali

| Tipo | Esempi |
|---|---|
| `INTEGER` | `0`, `10`, `-5` |
| `DECIMAL` | `3.14`, `19.99` |
| `STRING` | `"Hello"`, `"Mario Rossi"` |
| `BOOLEAN` | `TRUE`, `FALSE` |
| Valore speciale | `NULL` |

La tipizzazione prevista è **implicita**: `INTEGER`, `DECIMAL`, `STRING` e `BOOLEAN` descrivono i tipi supportati, ma non sono dichiarazioni da inserire prima di `SET`. Il segno `-` di `-5` è trattato come operatore unario.

## 9. Operatori supportati

| Categoria | Operatori | Esempio |
|---|---|---|
| Aritmetici | `+`, `-`, `*`, `/`, `%` | `a * 2 + b` |
| Confronto | `==`, `!=`, `>`, `<`, `>=`, `<=` | `age >= 18` |
| Logici | `AND`, `OR`, `NOT` | `active AND age >= 18` |
| Concatenazione di stringhe | `+` | `"Hello " + name` |
| Raggruppamento | `(`, `)` | `(a + b) * 2` |

Le chiamate a funzione possono essere usate come operandi: `CALL add(2, 3) * 4`.

### 9.1 Precedenza degli operatori

Dalla più alta alla più bassa:

| Priorità | Operatori |
|---|---|
| 1 | Parentesi `(...)` |
| 2 | `NOT`, meno unario `-` |
| 3 | `*`, `/`, `%` |
| 4 | `+`, `-` |
| 5 | `<`, `>`, `<=`, `>=` |
| 6 | `==`, `!=` |
| 7 | `AND` |
| 8 | `OR` |

Gli operatori binari della stessa precedenza sono valutati da sinistra a destra. Il meno unario e `NOT` sono applicati al rispettivo operando.

```text
SET x = 5 + 3 * 2
AS x, 11

SET y = (5 + 3) * 2
AS y, 16

ASTRUE x > 10 AND x < 20
```

### 9.2 Regole di tipo

- Le operazioni aritmetiche richiedono numeri; `%` richiede interi.
- `/` produce un valore decimale anche quando gli operandi sono interi; la divisione per zero è un errore di esecuzione.
- `+` concatena anche due stringhe, ma non converte automaticamente numeri in stringhe.
- `<`, `>`, `<=`, `>=` confrontano numeri; `==` e `!=` confrontano valori di tipi compatibili, inclusi `INTEGER` e `DECIMAL` tra loro.
- `AND`, `OR`, `NOT` operano su booleani. `AND` e `OR` usano la valutazione *short-circuit*.


## 10. Convenzioni sintattiche proposte

- Le parole chiave sono in **maiuscolo** (`TEST`, `ASTRUE`, `TRUE` ecc.).
- Gli identificatori distinguono maiuscole e minuscole (`result` e `Result` sono diversi).
- Non sono previsti `;` al termine delle istruzioni.
- Il parser riconosce la fine delle istruzioni dalla loro struttura.
- Sono previsti commenti di riga con `??`, ignorati durante l'analisi lessicale.
- I nomi dei test e le stringhe usano doppi apici.

Esempio di commento:

```text
TEST "Comments"
    ?? Il test verifica il risultato di una somma.
    AS CALL add(2, 3), 5
END
```

## 11. Esempio completo

Le funzioni `add`, `multiply` e `findUser` sono **funzioni dimostrative da implementare nell'ambiente**.

```text
TEST "Calculator validation"

    SET a = 10
    SET b = 5

    SET sum = CALL add(a, b)
    SET product = CALL multiply(a, b)

    AS sum, 15
    AS product, 50
    ASTRUE sum > 0
    ASFALSE product < 0

    IF sum < product THEN
        ASTRUE sum != product
    ELSE
        ASFALSE sum < product
    END

    FOR i = 1 TO 5 THEN
        SET result = CALL multiply(i, 2)
        AS result, i * 2
    END

    SET user = CALL findUser(999)
    ASNULL user

END
```


## 12. Esempi di esito del test e degli errori

| Codice / situazione | Esito previsto |
|---|---|
| `AS 10, 10` | Test superato (`PASS`) |
| `AS 10, 20` | Asserzione fallita (`FAIL`) |
| `AS 5 ==` | Errore sintattico (espressione incompleta) |
| `AS x, 10` con `x` mai definita | Errore semantico |
| `ASTRUE 25` | Errore semantico: atteso booleano |
| `SET x = 10 / 0` | Errore di esecuzione |