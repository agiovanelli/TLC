# Interfaccia grafica

L'interfaccia grafica è progettata come ambiente integrato per la scrittura, l'analisi e l'esecuzione di programmi di test. Consente di osservare le strutture interne del sistema, comprendere le segnalazioni diagnostiche e verificare i risultati dei casi generati automaticamente. L'interfaccia è indipendente dal motore di elaborazione e comunica con esso mediante servizi applicativi.

## 1. Stack tecnologico

| Componente | Tecnologia |
|---|---|
| Linguaggio | TypeScript |
| Framework UI | React |
| Build system | Vite |
| Styling | Tailwind CSS |
| Componenti grafici | shadcn/ui |
| Editor del codice | Monaco Editor |
| Visualizzazione dei grafi | React Flow |
| Layout automatico dei grafi | ELK.js |
| Gestione dello stato | Zustand |
| Icone | Lucide |
| Animazioni e transizioni | Motion |
| Grafici statistici | Apache ECharts |
| Ambiente di sviluppo | Visual Studio Code |
| Backend | Spring Boot |
| Comunicazione | Servizi applicativi |

Le librerie accessorie sono integrate progressivamente, secondo le esigenze delle funzionalità grafiche. L'analisi del linguaggio, la generazione degli input e l'esecuzione delle funzioni esterne rimangono responsabilità del backend.

## 2. Architettura frontend

Il frontend è organizzato in componenti riutilizzabili. La gestione dello stato mantiene coerenti il sorgente aperto, le librerie selezionate, la diagnostica, le strutture di analisi, i casi generati e i risultati.

Le strutture visualizzate derivano dai risultati del motore e non da una seconda implementazione delle regole semantiche nel frontend.

<!-- TODO: Definire la struttura definitiva dei componenti e delle directory. -->

## 3. Organizzazione del workspace

L'interfaccia è organizzata in un unico workspace in stile IDE, con pannelli ridimensionabili e richiudibili, tema chiaro e scuro e navigazione tra le diverse rappresentazioni del programma.

```text
┌──────────────────────────────────────────────────────────────────┐
│ Nuovo  Apri  Salva  Importa JAR   Analizza   Genera casi   Esegui  │
├────────────────┬─────────────────────────────────────────────────┤
│ Programmi      │ Editor del sorgente                             │
│                │                                                 │
│ Librerie JAR   │ TEST "Example"                                  │
│   Classi       │     INPUT x IN 0 TO 100                         │
│     Metodi     │     SET result = CALL increment(x)              │
│                │     AS result, x + 1                            │
│                │ END                                             │
├────────────────┴─────────────────────────────────────────────────┤
│ Diagnostica | Token | AST | Simboli | Funzioni | CFG | Data Flow  │
│ Casi generati | Risultati                                        │
│                                                                  │
│ Pannello di analisi e visualizzazione selezionato                 │
├──────────────────────────────────────────────────────────────────┤
│ Stato dell'analisi · Avanzamento · Esiti                         │
└──────────────────────────────────────────────────────────────────┘
```

La disposizione illustrata è concettuale. Le visualizzazioni di alberi e grafi possono occupare un pannello esteso per facilitare l'esplorazione di programmi complessi. La barra delle operazioni distingue analisi, generazione ed esecuzione; un'azione può richiedere il completamento delle fasi precedenti.

## 4. Editor e gestione dei programmi

L'editor consente di creare, aprire, modificare e salvare file sorgente locali. Monaco Editor fornisce numeri di riga, syntax highlighting personalizzato, indentazione, ricerca e navigazione nel codice. La grammatica visuale distingue keyword, operatori, letterali, identificatori e commenti.

Gli errori e i warning restituiti dal backend sono associati alle posizioni nel sorgente. La selezione di una segnalazione permette di raggiungere l'istruzione interessata. L'autocompletamento delle keyword e delle firme disponibili nel Function Registry costituisce un'estensione prevista dell'editor.

I programmi possono essere importati ed esportati come file locali. Non è previsto un database né un sistema di autenticazione. Le modifiche non salvate vengono segnalate prima della sostituzione del sorgente.

## 5. Gestione delle librerie e Function Explorer

Il Library Manager consente di importare e rimuovere librerie JAR, visualizzare lo stato del caricamento e consultare eventuali errori di compatibilità o dipendenze mancanti.

Il Function Explorer presenta le classi e i metodi accessibili identificati dal backend. Per ogni funzione sono disponibili nome, classe, libreria, firma Java, tipi dei parametri, tipo restituito e nullabilità. Le firme sovraccaricate sono visualizzate separatamente. La presenza di una funzione nell'elenco non implica che ogni chiamata sia semanticamente valida: la risoluzione dipende dagli argomenti utilizzati.

## 6. Analisi e diagnostica

L'operazione di analisi produce informazioni relative al Lexer, al Parser, all'AST, alla Symbol Table, al Function Registry, al CFG e alla Data-Flow Analysis. Un indicatore mostra lo stato delle fasi effettivamente completate.

Il pannello Diagnostics presenta le segnalazioni mediante codice, severità, riga, colonna e descrizione. Consente di distinguere gli errori bloccanti dai warning sulla qualità dei test, filtrare le segnalazioni e navigare al sorgente. Le operazioni di generazione ed esecuzione non sono disponibili in presenza di errori bloccanti.

| Visualizzazione | Informazioni principali |
|---|---|
| Tokens | Tipo, lessema, riga e colonna |
| AST | Nodi, relazioni gerarchiche e posizione nel sorgente |
| Symbol Table | Identificatore, tipo, scope, modificabilità e nullabilità |
| Function Registry | Descrittori delle funzioni e firme risolte |
| CFG | Basic block, archi, condizioni e rami |
| Data Flow | Definizioni, utilizzi, informazioni ai punti del CFG e dipendenze |

## 7. Visualizzazione delle strutture interne

### 7.1 Abstract Syntax Tree

L'AST è visualizzato come albero interattivo mediante React Flow, con layout automatico, zoom, navigazione ed espansione dei nodi. La selezione di un nodo evidenzia, quando disponibile, la porzione corrispondente del sorgente. Le categorie di nodi sono distinguibili mediante etichette e rappresentazioni grafiche coerenti.

### 7.2 Control Flow Graph

Il CFG è rappresentato mediante nodi per i basic block e archi per le transizioni. Le condizioni, i rami TRUE e FALSE, gli archi di ritorno dei cicli e i nodi di ingresso e uscita sono identificabili visivamente. ELK.js supporta la disposizione automatica dei grafi.

Dopo l'esecuzione è possibile evidenziare i rami osservati e quelli non osservati. La copertura visualizzata riguarda il programma di test e non il codice interno delle funzioni esterne.

### 7.3 Data-Flow Analysis

Il pannello mostra le informazioni sulle definizioni e gli utilizzi delle variabili, sulle assegnazioni che raggiungono un punto del programma e sulle dipendenze tra chiamate e asserzioni. La selezione di una variabile permette di consultare le informazioni disponibili nei punti del CFG. Le visualizzazioni non presentano informazioni potenziali come risultati certi.

## 8. Generazione dei casi di test

Il pannello Test Cases mostra le combinazioni di input prodotte dal generatore, il test di appartenenza e il criterio di selezione. I valori limite e gli estremi dei domini sono evidenziabili per spiegare la strategia di generazione.

| Campo | Descrizione |
|---|---|
| Identificatore | Riferimento univoco al caso |
| Test | Blocco TEST di appartenenza |
| Input | Valori selezionati per ciascuna variabile |
| Criterio | Estremo, valore interno, confine o altro obiettivo |
| Stato | Generato, in esecuzione, completato o non eseguito |

Eventuali limiti di generazione e obiettivi non risolti vengono mostrati separatamente. I rami che si intendono esercitare sono distinti dai rami effettivamente osservati durante l'esecuzione.

## 9. Esecuzione e report

L'interfaccia consente di avviare l'esecuzione dei casi generati e consultare il report complessivo. Il riepilogo distingue PASS, FAIL, ERROR, NO_ASSERTIONS e NOT_EXECUTED, secondo le definizioni della specifica semantica.

La vista di dettaglio di un caso presenta gli input utilizzati, le asserzioni eseguite, i risultati attesi ed effettivi, le posizioni nel sorgente e le eventuali eccezioni. Un errore di esecuzione è distinto da un'asserzione fallita. La copertura dei rami viene mostrata separatamente dagli esiti dei casi.

### 9.1 Esempio dimostrativo

Si consideri una libreria che espone un metodo `public static int increment(int x)` e un programma che verifica il risultato atteso:

```text
TEST "Boundary validation"
    INPUT x IN 0 TO 100
    SET result = CALL increment(x)
    IF x == 50 THEN
        AS result, 51
    ELSE
        AS result, x + 1
    END
    ASTRUE x >= 0
END
```

L'analisi può segnalare l'ultima asserzione come sempre vera, poiché il dominio di x garantisce la condizione. Il generatore può selezionare i valori 49, 50 e 51 oltre agli estremi del dominio. Se il metodo esterno restituisce erroneamente 50 quando x vale 50, il caso corrispondente risulta FAIL.

| Input | Atteso | Effettivo ipotizzato | Esito illustrativo |
|---:|---:|---:|---|
| 0 | 1 | 1 | PASS |
| 49 | 50 | 50 | PASS |
| 50 | 51 | 50 | FAIL |
| 51 | 52 | 52 | PASS |
| 100 | 101 | 101 | PASS |

L'esempio mostra la relazione tra diagnostica statica, generazione dei confini ed esecuzione. I risultati sono dimostrativi e non derivano da un'esecuzione del sistema già implementato.

## 10. Comunicazione con il backend

L'interfaccia comunica con il motore di elaborazione attraverso i servizi applicativi realizzati con Spring Boot. La comunicazione consente di gestire le librerie esterne, richiedere l'analisi dei programmi, consultare le strutture interne, generare ed eseguire i casi di test e visualizzare i risultati.

L'interfaccia deve garantire la coerenza tra sorgente, librerie selezionate e risultati visualizzati.

<!-- TODO: Definire le modalità di comunicazione, i contratti dei servizi e i formati di scambio dei dati. -->

## 11. Funzionalità essenziali e avanzate

| Funzionalità | Priorità |
|---|---|
| Editor, importazione ed esportazione dei sorgenti | Essenziale |
| Gestione JAR e Function Explorer | Essenziale |
| Analisi e diagnostica con navigazione al sorgente | Essenziale |
| Consultazione di token, AST, Symbol Table e Function Registry | Essenziale |
| Visualizzazione interattiva del CFG e informazioni Data Flow | Essenziale |
| Visualizzazione dei casi generati e report di esecuzione | Essenziale |
| Temi e pannelli ridimensionabili | Essenziale per il workspace |
| Autocompletamento delle funzioni | Avanzata |
| Live Analysis con richieste temporizzate | Avanzata |
| Execution Replay e animazione dei percorsi | Avanzata |
| Heatmap degli input e grafici statistici interattivi | Avanzata |
| Aggiornamenti progressivi durante l’esecuzione | Avanzata |

L'Execution Replay utilizza una traccia prodotta dal runtime per riprodurre le istruzioni effettivamente eseguite, i valori osservati e il percorso attraversato nel CFG. La riproduzione non comporta una nuova invocazione dei metodi esterni. Le animazioni e i grafici statistici hanno funzione informativa e non alterano la semantica dell'esecuzione.

## 12. Validazione dell'interfaccia

La validazione verifica la corrispondenza tra dati forniti dal backend e informazioni mostrate, la navigazione dal report al sorgente, la gestione degli errori, la coerenza dello stato dopo modifiche ai programmi e il corretto funzionamento dei pannelli.

Le visualizzazioni devono rimanere utilizzabili anche in presenza di numerosi token, nodi, segnalazioni e casi di test, mediante caricamento o rendering selettivo ove necessario. Etichette testuali accompagnano i colori degli esiti e della diagnostica, rendendo le informazioni riconoscibili anche indipendentemente dal colore.

L'interfaccia è destinata all'uso locale con librerie affidabili. La gestione delle librerie non costituisce un ambiente di esecuzione isolato dal sistema operativo. Le funzionalità avanzate vengono integrate dopo la validazione delle operazioni essenziali e del motore di elaborazione.
