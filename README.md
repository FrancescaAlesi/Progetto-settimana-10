# ☀️ App Meteo — Dashboard Meteorologica Interattiva

Una web application moderna e reattiva sviluppata in **React** per il monitoraggio meteorologico in tempo reale, l'analisi delle previsioni a 5 giorni e il confronto rapido tra più città preferite, basata sulle API ufficiali di **OpenWeatherMap**.


## 📸 Evoluzione del Progetto: Prima vs Dopo

Il progetto è partito da un mockup statico di base fino a diventare una Single Page Application (SPA) completa, multi-pagina, interattiva e dotata di tema chiaro/scuro.

### 🔹 Versione Iniziale (Mockup di partenza)
* Layout a schermata singola con dati statici di base (Genova), senza navigazione tra viste, senza unità selezionabili e privo di controlli interattivi sui grafici o gestione dei preferiti.

### 🔹 Versione Finale (Applicazione completa)
* **Dashboard Principale (Tema Chiaro & Tema Scuro):** Card metriche dettagliate, grafico SVG interattivo con tooltip dinamico al passaggio del mouse, switch `°C` / `°F`, barra di ricerca, pillole città rapide, sidebar laterale richiudibile e pannello destro con icona meteo composta, alba/tramonto con calcolo relativo e previsioni orarie.
* **Vista Previsioni (5 Giorni & Evoluzione Oraria):** Card cliccabili per ciascuno dei prossimi 5 giorni e grafico a curva morbida (Bezier SVG) sovrapposto agli slot ogni 3 ore con temperatura, vento e probabilità di precipitazioni.
* **Vista Le Mie Città & Confronto Rapido:** Griglia delle città salvate in `localStorage` con badge *Default*, rimozione rapida, Modal per aggiungere nuove località e grafico a barre comparativo tra Temperatura (`°C`) e Vento (`km/h`).
* **Stati UI & Gestione Errori:** Spinner personalizzato a forma di sole rotante (`SunSpinner`), alert dedicati per città inesistenti o errori di rete e pagina `404 Not Found` per rotte non valide.


## ✨ Funzionalità Extra Implementate (Oltre i Requisiti Base)

Rispetto alla struttura iniziale del progetto, sono state progettate e sviluppate numerose funzionalità aggiuntive per arricchire l'esperienza utente (UX) e l'architettura del codice:

1. **Architettura Multi-Pagina con React Router (`react-router`):**
   * Navigazione fluida tra **Dashboard** (`/` e rotta parametrica `/meteo/:cityName`), **Previsioni** (`/previsioni`), **Le Mie Città** (`/mie-citta`) e gestione delle rotte inesistenti tramite pagina dedicata **404 Not Found** (`*`).
2. **Dark Mode & Sistema di Temi con Variabili CSS:**
   * Tema chiaro dai toni caldi sabbia/crema e tema scuro ad alto contrasto (`theme-dark`), attivabili comodamente dal pulsante dedicato nella sidebar di navigazione.
3. **Sidebar di Navigazione Richiudibile (`NavigationSidebar`):**
   * Menu laterale espandibile/collassabile tramite pulsante hamburger presente nell'intestazione di ogni pagina, con visualizzazione dinamica di mese, anno e data completa in italiano.
4. **Grafici SVG Custom Realizzati da Zero (Zero Librerie Esterne):**
   * **Dashboard (`TemperatureChart`):** Grafico ad area con gradiente e **tooltip dinamico interattivo** che segue il puntatore del mouse mostrando data, ora, temperatura e descrizione meteo.
   * **Previsioni (`Previsioni`):** Curva SVG smooth con punti evidenziati sovrapposta alle fasce orarie ogni 3 ore.
   * **Confronto Città (`MieCitta`):** Istogramma comparativo a doppia barra (Temperatura vs Vento) calcolato proporzionalmente sui valori massimi delle città salvate.
5. **Gestione Persistente delle Città Preferite (`localStorage`):**
   * Salvataggio automatico delle città aggiunte sia tramite l'icona **Cuore** nella Dashboard sia tramite il **Modal** (`+ Aggiungi nuova città`) nella sezione *Le Mie Città*, con sincronizzazione immediata tra le pillole di scelta rapida e le varie viste.
6. **Switch Unità di Misura Metrico / Imperiale (`°C` / `°F`):**
   * Conversione in tempo reale delle temperature (`°C` / `°F`) e della velocità del vento (`km/h` / `mph`) tramite chiamate parametriche all'API.
7. **Spinner Animato Personalizzato (`SunSpinner`) & Gestione Richieste HTTP:**
   * Componente di caricamento con icona sole animata via CSS (`@keyframes spinSun`) e utilizzo di `AbortController` negli `useEffect` per evitare race condition e memory leak durante i cambi rapidi di città.
8. **Calcoli Temporali e Fusi Orari:**
   * Formattazione precisa degli orari di **Alba e Tramonto** basata sul `timezone` offset restituito dall'API per ogni città nel mondo (es. Genova, Tokyo, Los Angeles) e calcolo relativo (*"9 ore fa"*, *"adesso"*, *"tra 2 ore"*).


## 🛠️ Tecnologie Utilizzate

* **React 19** & **Vite**
* **React Router** (`BrowserRouter`, `Routes`, `Route`, `Outlet`, `NavLink`, `useParams`, `useNavigate`)
* **React Bootstrap** & **Bootstrap 5**
* **React Icons** (`react-icons/fi`)
* **CSS3 Custom Properties** & **SVG Inline**
* **OpenWeatherMap API** (`weather` e `forecast` endpoints)


## 📂 Struttura del Progetto

```text
├── public/
│   └── sole.png
├── src/
│   ├── components/
│   │   ├── MetricCards.jsx
│   │   ├── NavigationSidebar.jsx
│   │   ├── SunSpinner.jsx
│   │   ├── TemperatureChart.jsx
│   │   ├── TopBar.jsx
│   │   └── WeatherSidebar.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Previsioni.jsx
│   │   ├── MieCitta.jsx
│   │   └── NotFound.jsx
│   ├── styles/
│   │   └── app.css
│   ├── App.jsx
│   ├── config.js
│   └── main.jsx
├── .env
└── index.html
```