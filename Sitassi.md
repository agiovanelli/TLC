# Sintassi

## 1. Obiettivo del linguaggio

TestLang permette di organizzare casi di test, impostare variabili, richiamare funzioni predefinite, confrontare risultati ed eseguire verifiche con condizioni e cicli. Le funzioni richiamabili con `CALL` saranno esposte dall'ambiente Java: nella versione iniziale non è prevista la definizione di nuove funzioni all'interno del DSL.

## 2. Parole chiave

| Categoria | Keyword | Scopo |
|---|---|---|
| Struttura | `TEST`, `END` | Aprire un test e chiudere un blocco |
| Variabili e chiamate | `SET`, `CALL` | Assegnare valori ed eseguire funzioni |
| Asserzioni | `ASSERT`, `ASSERT_TRUE`, `ASSERT_FALSE`, `ASSERT_NULL` | Verificare i risultati |
| Flusso di controllo | `IF`, `THEN`, `ELSE`, `FOR`, `TO` | Condizioni e cicli con intervallo |
| Operatori logici | `AND`, `OR`, `NOT` | Combinare condizioni |
| Valori letterali | `TRUE`, `FALSE`, `NULL` | Booleani e valore nullo |

Le parole chiave sono scritte in maiuscolo. I nomi delle variabili e delle funzioni sono identificatori distinti dalle parole riservate.

## 3. Struttura di un programma

Un programma è formato da uno o più blocchi `TEST`. Ogni test ha un nome racchiuso tra doppi apici, contiene una o più istruzioni e termina con `END`.

```text
TEST "Addition test"
    ASSERT 5 + 3, 8
END

TEST "Subtraction test"
    ASSERT 10 - 4, 6
END
```

## 4. Variabili e assegnazioni: `SET`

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
ASSERT x, 20
```


## 5. Chiamate a funzioni: `CALL`

`CALL` invoca una funzione messa a disposizione dall'interprete. La chiamata può essere utilizzata come espressione o come istruzione autonoma.

```text
SET result = CALL add(10, 5)
ASSERT result, 15

CALL resetCalculator()
```

Forma generale:

```text
CALL functionName(argument1, argument2)
```

È ammessa anche una lista vuota di argomenti: `CALL functionName()`. Il nome della funzione, il numero e il tipo degli argomenti saranno controllati semanticamente.

## 6. Asserzioni

`ASSERT` confronta due valori, mentre le altre asserzioni verificano proprietà specifiche.

| Istruzione | Forma | Significato |
|---|---|---|
| `ASSERT` | `ASSERT actual, expected` | Verifica l'uguaglianza tra risultato ottenuto e risultato atteso |
| `ASSERT_TRUE` | `ASSERT_TRUE expression` | L'espressione deve essere vera |
| `ASSERT_FALSE` | `ASSERT_FALSE expression` | L'espressione deve essere falsa |
| `ASSERT_NULL` | `ASSERT_NULL expression` | Il valore deve essere nullo |

```text
SET result = CALL add(10, 5)
ASSERT result, 15
ASSERT_TRUE result > 10
ASSERT_FALSE result < 0

SET user = NULL
ASSERT_NULL user
```

Un'asserzione falsa è un **test fallito**, non necessariamente un errore sintattico o semantico.

## 7. Condizioni: `IF`, `THEN`, `ELSE`, `END`

```text
IF age >= 18 THEN
    ASSERT_TRUE active
ELSE
    ASSERT_FALSE active
END
```

Il ramo `ELSE` è facoltativo:

```text
IF result > 0 THEN
    ASSERT_TRUE result != 0
END
```


## 8. Cicli: `FOR`, `TO`, `THEN`, `END`

`FOR` incremententa in automatico di 1; se l'estremo iniziale è maggiore di quello finale, vengono eseguite zero iterazioni.

Il ciclo iniziale usa un intervallo intero inclusivo:

```text
FOR i = 1 TO 5 THEN
    ASSERT_TRUE i > 0
END
```


## 9. Tipi e letterali

| Tipo | Esempi |
|---|---|
| `INTEGER` | `0`, `10`, `-5` |
| `DECIMAL` | `3.14`, `19.99` |
| `STRING` | `"Hello"`, `"Mario Rossi"` |
| `BOOLEAN` | `TRUE`, `FALSE` |
| Valore speciale | `NULL` |

La tipizzazione prevista è **implicita**: `INTEGER`, `DECIMAL`, `STRING` e `BOOLEAN` descrivono i tipi supportati, ma non sono dichiarazioni da inserire prima di `SET`. Il segno `-` di `-5` è trattato come operatore unario.

## 10. Operatori supportati

| Categoria | Operatori | Esempio |
|---|---|---|
| Aritmetici | `+`, `-`, `*`, `/`, `%` | `a * 2 + b` |
| Confronto | `==`, `!=`, `>`, `<`, `>=`, `<=` | `age >= 18` |
| Logici | `AND`, `OR`, `NOT` | `active AND age >= 18` |
| Concatenazione di stringhe | `+` | `"Hello " + name` |
| Raggruppamento | `(`, `)` | `(a + b) * 2` |

Le chiamate a funzione possono essere usate come operandi: `CALL add(2, 3) * 4`.

### 10.1 Precedenza degli operatori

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
ASSERT x, 11

SET y = (5 + 3) * 2
ASSERT y, 16

ASSERT_TRUE x > 10 AND x < 20
```

### 10.2 Regole di tipo

- Le operazioni aritmetiche richiedono numeri; `%` richiede interi.
- `/` produce un valore decimale anche quando gli operandi sono interi; la divisione per zero è un errore di esecuzione.
- `+` concatena anche due stringhe, ma non converte automaticamente numeri in stringhe.
- `<`, `>`, `<=`, `>=` confrontano numeri; `==` e `!=` confrontano valori di tipi compatibili, inclusi `INTEGER` e `DECIMAL` tra loro.
- `AND`, `OR`, `NOT` operano su booleani. `AND` e `OR` usano la valutazione *short-circuit*.


## 11. Convenzioni sintattiche proposte

- Le parole chiave sono in **maiuscolo** (`TEST`, `ASSERT_TRUE`, `TRUE` ecc.).
- Gli identificatori distinguono maiuscole e minuscole (`result` e `Result` sono diversi).
- Non sono previsti `;` al termine delle istruzioni.
- Il parser riconosce la fine delle istruzioni dalla loro struttura.
- Sono previsti commenti di riga con `//`, ignorati durante l'analisi lessicale.
- I nomi dei test e le stringhe usano doppi apici.
- I blocchi `TEST`, `IF` e `FOR` sono chiusi con `END`.

Esempio di commento:

```text
TEST "Comments"
    // Il test verifica il risultato di una somma.
    ASSERT CALL add(2, 3), 5
END
```

## 12. Esempio completo

Le funzioni `add`, `multiply` e `findUser` sono **funzioni dimostrative da implementare nell'ambiente**.

```text
TEST "Calculator validation"

    SET a = 10
    SET b = 5

    SET sum = CALL add(a, b)
    SET product = CALL multiply(a, b)

    ASSERT sum, 15
    ASSERT product, 50
    ASSERT_TRUE sum > 0
    ASSERT_FALSE product < 0

    IF sum < product THEN
        ASSERT_TRUE sum != product
    ELSE
        ASSERT_FALSE sum < product
    END

    FOR i = 1 TO 5 THEN
        SET result = CALL multiply(i, 2)
        ASSERT result, i * 2
    END

    SET user = CALL findUser(999)
    ASSERT_NULL user

END
```


## 13. Esempi di esito del test e degli errori

| Codice / situazione | Esito previsto |
|---|---|
| `ASSERT 10, 10` | Test superato (`PASS`) |
| `ASSERT 10, 20` | Asserzione fallita (`FAIL`) |
| `ASSERT 5 ==` | Errore sintattico (espressione incompleta) |
| `ASSERT x, 10` con `x` mai definita | Errore semantico |
| `ASSERT_TRUE 25` | Errore semantico: atteso booleano |
| `SET x = 10 / 0` | Errore di esecuzione |

