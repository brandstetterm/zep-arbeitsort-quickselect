# ZEP Arbeitsort Quick Select

Ein Klick statt Dropdown-Suche: Die Browser-Erweiterung setzt in ZEP über das Feld **Arbeitsort** („Projektzeit erfassen/ändern“) einen animierten Umschalter **Büro · Home Office · Sonstiges**.

![Demo: Wechsel zwischen Büro, Home Office und Sonstiges](docs/demo.gif)

| Home Office | Sonstiges (z. B. Dänemark) |
| --- | --- |
| ![Home Office ausgewählt](docs/screenshot-home-office.png) | ![Sonstiges mit Original-Dropdown](docs/screenshot-sonstiges.png) |

## Installation

**➡️ [Neueste Version herunterladen](https://github.com/brandstetterm/zep-arbeitsort-quickselect/releases/latest)**

### Chrome, Edge, Arc, Brave
1. `zep-arbeitsort-quickselect-vX.Y.Z.zip` aus dem Release herunterladen und entpacken – an einen Ort, wo der Ordner bleiben kann (nicht im Downloads-Ordner löschen, sonst ist die Erweiterung weg).
2. `chrome://extensions` öffnen → oben rechts **Entwicklermodus** einschalten.
3. **Entpackte Erweiterung laden** → den entpackten Ordner wählen.
4. ZEP neu laden.

> Chrome zeigt beim Start evtl. einen Hinweis zu Erweiterungen im Entwicklermodus – das ist bei nicht aus dem Web Store installierten Erweiterungen normal.

### Firefox (ab Version 128)
- **Ausprobieren** (bis zum nächsten Neustart): `about:debugging#/runtime/this-firefox` → **Temporäres Add-on laden …** → `manifest.json` im entpackten Ordner wählen.
- **Dauerhaft:** Firefox installiert dauerhaft nur von Mozilla signierte Add-ons. Wenn dem Release eine `.xpi` beiliegt, diese einfach in Firefox ziehen. Sonst selbst signieren:
  1. Auf <https://addons.mozilla.org/developers/> anmelden → **Submit a New Add-on** → **On your own** (nicht gelistet, kein öffentliches Review).
  2. `zep-arbeitsort-quickselect-vX.Y.Z-firefox.zip` hochladen → nach wenigen Minuten gibt es eine signierte `.xpi`.
  3. Die `.xpi` in Firefox ziehen → installieren.

Beim ersten Öffnen von ZEP ggf. im Puzzle-Menü der Erweiterung den Zugriff auf die Seite erlauben.

### Update
Neue ZIP herunterladen, den alten Ordner damit ersetzen und in `chrome://extensions` bei der Erweiterung auf ↻ klicken.

## Bedienung
- **Büro** → Erste Tätigkeitsstätte, **Home Office** → `Mobil`
- **Sonstiges** klappt das Original-Dropdown aus; der Button zeigt danach das Kürzel (z. B. `DK`)
- Tastatur: `Alt+B` / `Alt+H` / `Alt+S`, Pfeiltasten im Umschalter

## Datenschutz & Berechtigungen
- Läuft nur auf `*.zep-online.de` und `*.zep.de`.
- Keine Netzwerkanfragen, kein Tracking, keine gespeicherten Daten – die Erweiterung setzt nur den Wert des vorhandenen Dropdowns.
- Der komplette Code sind zwei kleine Dateien: [`content.js`](content.js) und [`content.css`](content.css).

Läuft eure ZEP-Instanz unter einer anderen Domain, in `manifest.json` unter `host_permissions` und `matches` ergänzen.

## Funktionsweise
Das Original-`<select>` bleibt die Datenquelle. Die Erweiterung erkennt es an den Optionen `NULL` + `Mobil`, setzt nur den Wert und feuert `input`/`change`, sodass ZEP die Änderung ganz normal übernimmt. Programmatische Wertänderungen durch ZEP werden alle 300 ms übernommen.

## Entwicklung
- `demo.html` ist eine Testseite ohne ZEP: `python3 -m http.server` im Projektordner starten und `http://localhost:8000/demo.html` öffnen.
- `./scripts/build.sh` baut die Release-ZIPs nach `dist/`.
- **Release:** Version in `manifest.json` erhöhen, committen, dann `git tag vX.Y.Z && git push --tags` – die GitHub Action baut die ZIPs und erstellt das Release.

Fehler oder Ideen? Gerne als [Issue](https://github.com/brandstetterm/zep-arbeitsort-quickselect/issues) melden.

## Lizenz
[MIT](LICENSE) · Inoffizielles Hilfswerkzeug, nicht von der ZEP GmbH.
