# ZEP Arbeitsort Quick Select

Animierter Segment-Switch **Büro · Home Office · Sonstiges** über dem Arbeitsort-Dropdown in „Projektzeit erfassen/ändern“.

## Installation (Chrome / Edge / Arc / Brave)
1. `chrome://extensions` öffnen → **Entwicklermodus** einschalten
2. **Entpackte Erweiterung laden** → diesen Ordner wählen
3. ZEP neu laden

## Installation (Firefox ≥ 128)
**Zum Ausprobieren (temporär, weg nach Neustart):**
`about:debugging#/runtime/this-firefox` → **Temporäres Add-on laden …** → `manifest.json` in diesem Ordner wählen.

**Dauerhaft:** Firefox installiert dauerhaft nur von Mozilla signierte Add-ons.
1. Mit einem Firefox-Konto auf https://addons.mozilla.org/developers/ anmelden
2. **Submit a New Add-on** → **On your own** (nicht gelistet, kein öffentliches Review)
3. `zep-arbeitsort-quickselect-firefox.zip` hochladen → nach wenigen Minuten gibt es eine signierte `.xpi`
4. Die `.xpi` in Firefox ziehen (oder an Kollegen schicken) → installieren

Beim ersten Öffnen von ZEP ggf. im Puzzle-Menü der Erweiterung den Zugriff auf die Seite erlauben.

Läuft die ZEP-Instanz unter einer anderen Domain als `*.zep-online.de` / `*.zep.de`, in `manifest.json` unter `matches` ergänzen.

## Bedienung
- **Büro** → Wert `NULL` (Erste Tätigkeitsstätte), **Home Office** → Wert `Mobil`
- **Sonstiges** klappt das Original-Dropdown aus; der Button zeigt danach das Kürzel (z.B. `DK`)
- Tastatur: `Alt+B` / `Alt+H` / `Alt+S`, Pfeiltasten im Switch

## Funktionsweise
Das Original-`<select>` bleibt die Datenquelle. Die Erweiterung erkennt es an den Optionen `NULL` + `Mobil`, setzt nur den Wert und feuert `input`/`change`. Programmatische Wertänderungen durch ZEP werden alle 300 ms übernommen.

`demo.html` ist eine Testseite ohne ZEP.
