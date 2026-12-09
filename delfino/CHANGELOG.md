# Versionen

Schema **Haupt.Neben.Fix**:
- **Hauptversion** (1, 2, 3 …): grosser Schritt, der das Spiel spuerbar veraendert.
- **Nebenversion** (x.1, x.2 …): neue Funktion.
- **Fix** (x.x.1, x.x.2 …): Korrektur oder kleine Optik-Aenderung.

Die sichtbare Version steht in `firmware/delfino/VERSION`. Der Stick vergleicht beim Update eine Build-Nummer,
die aus der Version berechnet wird (3.4.2 = 30402) – also fuer jedes Update die Version erhoehen.
„Build“ unten = Nummer der alten Releases im Repo Elitepole92/delfino (v1 … v20).

## 3 – Spiel neu abgestimmt
- **3.6.0** Stick-Launcher: ist er installiert, heisst Einstellungen -> Update "Apps" und fuehrt zurueck in den Launcher (der macht dann die Updates); Notfall: B beim Einschalten halten
- **3.5.2** Empfangsbestaetigung fuer Push: gesendete Alarme und angekommene Nachrichten stehen in der Statistik
- **3.5.1** Alarm kommt rechtzeitig: spaetestens 24 h vor dem Tod (mit Restzeit), zweite Nachricht unter 8 h – GitHub startet die Alarm-Action nur alle paar Stunden
- **3.5.0** Echte Push-Nachrichten (wie Medienhamster): von Hand per Action, und automatisch, wenn das Tier ohne Betreuung fast tot ist
- **3.4.2** Stick-Firmware umgezogen ins Repo Games (delfino/firmware); Updates kommen ab jetzt von dort
- **3.4.1** Handy-App umgezogen nach https://elitepole92.github.io/Games/delfino/ (alte Adresse leitet weiter)
- **3.4.0** Anonyme Nutzungsstatistik der Handy-App (wie Backstage Brawl, Firestore), Auswertung unter docs/statistik.html
- **3.3.0** Medien Hamster versteckt (Tierwahl: mit B hinter "Zurueck" weiter, dann A), Orakel abgeschaltet (Code bleibt), Handy-App fragt beim ersten Oeffnen nach Mitteilungen
- **3.2.0** Beduerfnisse kommen spaeter (Hunger nach ca. 3,5 h), krank erst bei Unordnung oder Vernachlaessigung; Gesundheit sinkt dann umso schneller, je schlechter es dem Tier geht (alles leer: ca. 2 h)
- **3.1.2** Versionsnummer im Menue unter dem Copyright und im Update-Hinweis der Handy-App
- **3.1.1** Handy-App: eigene, verstaendliche Anleitung (nur App)
- **3.1.0** Engelchen und „ist jetzt an einem besseren Ort“, Anleitung beim ersten Start und im Menue, gesunder Start (Build 20)
- **3.0.0** Tier haelt ueber Nacht durch, Hamster-Logik ueberarbeitet, Start- und Todesbildschirm, Trawling, Handy-Mitteilungen, Zeit bei Display aus, pummeliger Pole-Dance (Build 19)

## 2 – Medien Hamster
- **2.3.0** Akku: Verlauf, abgesicherter Leichtschlaf, Tiefschlaf nach 10 min, Aus-Taste (Build 18)
- **2.2.1** Pole-Dance: neue Pose, dicke dunkle Stange, Strahlen statt Lichtpunkte (Build 16)
- **2.2.0** Pole-Dance-Party mit Discokugel und Dollarscheinen, Dollar-Symbol (Build 15)
- **2.1.2** Name als Schablonen-Aufdruck auf dem Case (Build 14)
- **2.1.1** Groesserer Besen, Party dauert laenger mit eigener Melodie (Build 13)
- **2.1.0** Aufraeumen und Party (Build 12)
- **2.0.1** Name auf Tape (Build 11)
- **2.0.0** Viertes Tier: Medien Hamster am Messestand (Build 10)

## 1 – Delfino auf dem Stick
- **1.3.4** Orakel: Rigging-Handschuhe statt Leatherman (Build 9)
- **1.3.3** Orakel: Antworten wie ein gemischter Stapel (Build 8)
- **1.3.2** Orakel: groessere Schrift, gelbe Weste, schwarzer Helm (Build 7)
- **1.3.1** Orakel wird zu „Esmeraldas VT“ (Build 6)
- **1.3.0** Verstecktes Orakel im Menue (Build 5)
- **1.2.2** Handy-App offline spielbar, Hinweis bei neuer Version (nur App)
- **1.2.1** Mikrofon raus, Power-Taste kurz = Display aus (Build 4)
- **1.2.0** Handy-Version ueber GitHub Pages (nur App)
- **1.1.1** Display nur per Taste wecken, Leichtschlaf (Build 3)
- **1.1.0** Orca neu, Name und Alter rechts unten, Copyright, Energiesparen (Build 2)
- **1.0.0** Delfino: Tamagotchi fuer den M5StickS3 mit Updates per WLAN (Build 1)
