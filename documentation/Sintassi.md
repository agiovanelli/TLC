# Specifica sintattica

Il linguaggio è progettato per la definizione di test software. Consente di descrivere input, operazioni, condizioni e verifiche in una forma strutturata, indipendente dal sistema sottoposto a test. Il presente documento definisce i costrutti del linguaggio e le relative convenzioni sintattiche. Le regole di validità e di esecuzione sono descritte nella specifica semantica.

## 1. Parole chiave

| Categoria | Keyword | Scopo |
|---|---|---|
| Struttura | `TEST`, `END` | Aprire un test e chiudere un blocco |
| Input generati | `INPUT`, `IN` | Definire un dominio intero per la generazione automatica |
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

## 3. Input generati: `INPUT`, `IN`, `TO`

```text
INPUT balance IN 0 TO 1000
INPUT amount IN 0 TO 1000
```

Gli estremi sono letterali interi, eventualmente negativi, e sono inclusivi. Le dichiarazioni `INPUT` sono facoltative e devono comparire all’inizio del blocco `TEST`, prima delle istruzioni eseguibili. Ogni input definisce una variabile il cui valore viene selezionato automaticamente dal dominio indicato.

```text
TEST "Withdrawal"
    INPUT balance IN 0 TO 1000
    INPUT amount IN 0 TO 1000
    SET result = CALL withdraw(balance, amount)
    IF amount > balance THEN
        ASNULL result
    ELSE
        AS result, balance - amount
    END
END
```

`withdraw` rappresenta una funzione esterna utilizzata a scopo illustrativo. Gli input consentono di eseguire lo stesso test con combinazioni di valori differenti.

## 4. Variabili e assegnazioni: `SET`

`SET` assegna il risultato di un'espressione a un identificatore; non serve specificare il tipo nel testo del programma poiché viene dedotto dal valore assegnato.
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

## 5. Chiamate a funzioni: `CALL`

`CALL` invoca una funzione messa a disposizione dal runtime. La chiamata può essere utilizzata come espressione o come istruzione autonoma.

```text
SET result = CALL add(10, 5)
AS result, 15

CALL resetCalculator()
```

Forma generale:

```text
CALL functionName(argument1, argument2)
```

È ammessa anche una lista vuota di argomenti: `CALL functionName()`. Il nome della funzione, il numero e il tipo degli argomenti sono soggetti a verifica semantica.

## 6. Asserzioni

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

Un’asserzione falsa costituisce un fallimento della verifica durante l’esecuzione, non un errore sintattico o semantico.

## 7. Condizioni: `IF`, `THEN`, `ELSE`, `END`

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

## 8. Cicli: `FOR`, `TO`, `THEN`, `END`

`FOR` incrementa in automatico di 1; se l'estremo iniziale è maggiore di quello finale, vengono eseguite zero iterazioni.

Gli estremi del ciclo sono espressioni intere e l’intervallo è inclusivo:

```text
FOR i = 1 TO 5 THEN
    ASTRUE i > 0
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

La tipizzazione prevista è **implicita**: `INTEGER`, `DECIMAL`, `STRING` e `BOOLEAN` descrivono i tipi supportati, ma non sono dichiarazioni da inserire prima di `SET`.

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
| 2 | `- (unario)` |
| 3 | `*`, `/`, `%` |
| 4 | `+`, `- (binario)` |
| 5 | `<`, `>`, `<=`, `>=` |
| 6 | `==`, `!=` |
| 7 | `NOT` |
| 8 | `AND` |
| 9 | `OR` |

```text
SET x = 5 + 3 * 2
AS x, 11

SET y = (5 + 3) * 2
AS y, 16

ASTRUE x > 10 AND x < 20
```

## 11. Convenzioni sintattiche

- Le parole chiave sono in **maiuscolo** (`TEST`, `ASTRUE`, `TRUE` ecc.).
- Gli identificatori distinguono maiuscole e minuscole (`result` e `Result` sono diversi).
- Non sono previsti `;` al termine delle istruzioni.
- Il parser riconosce la fine delle istruzioni dalla loro struttura.
- Sono previsti commenti di riga con `??`, riconosciuti durante l'analisi lessicale ma ignorati durante l'analisi sintattica.
- I nomi dei test e le stringhe usano doppi apici.

Esempio di commento:

```text
TEST "Comments"
    ?? Il test verifica il risultato di una somma.
    AS CALL add(2, 3), 5
END
```

## 12. Esempio completo

Le funzioni `add`, `multiply` e `findUser` rappresentano operazioni esterne disponibili nell’ambiente di esecuzione dell’esempio.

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

## 13. Esempi di esito del test e degli errori

| Codice / situazione | Esito previsto |
|---|---|
| `AS 10, 10` | Test superato (`PASS`) |
| `AS 10, 20` | Asserzione fallita (`FAIL`) |
| `AS 5 ==` | Errore sintattico (espressione incompleta) |
| `AS x, 10` con `x` mai definita | Errore semantico |
| `ASTRUE 25` | Errore semantico: atteso booleano |
| `SET x = 10 / 0` | Errore di esecuzione |
