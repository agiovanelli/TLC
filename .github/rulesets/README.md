# Protezione del branch main

Il JSON è un ruleset importabile, equivalente alla protezione richiesta. Non viene applicato automaticamente da GitHub quando si esegue un push.

1. Pubblicare il workflow sul branch interface e aprire una PR verso main. Attendere la prima esecuzione positiva di Frontend CI / Frontend checks.
2. Con permessi amministrativi, aprire Settings → Rules → Rulesets. Controllare le eventuali regole già presenti; non sovrascriverle.
3. Selezionare New ruleset → Import a ruleset, scegliendo main-protection.json. Verificare che il target sia main, che lo status check corrisponda al job effettivo Frontend checks (GitHub Actions), e che l'enforcement sia Active. Salvare.
4. Verificare dalla PR che il controllo sia obbligatorio. Se l'import non è disponibile, usare Settings → Branches → Add classic branch protection rule: pattern main, Require status checks to pass before merging, Require branches to be up to date before merging, selezionare Frontend checks, lasciare Allow force pushes e Allow deletions disattivati, attivare Do not allow bypassing the above settings se presente. Usare una sola delle due alternative.

Non sono richieste approvazioni obbligatorie né eccezioni amministrative. Un push diretto su main di un commit non già verificato sarà normalmente rifiutato: il trigger push rimane per le integrazioni autorizzate e i merge. La protezione non è attivabile solo tramite il file YAML. La disponibilità dipende dal piano GitHub e dalla visibilità del repository; occorrono permessi adeguati.

Documentazione: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/managing-rulesets-for-a-repository
