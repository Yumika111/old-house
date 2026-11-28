# Stopař — mobilní GPS hra

Jednoduchý mobilní webový prototyp pro jednoho hráče. Hráč postupuje přes šest stanovišť; správná odpověď označí úkol jako splněný a odkryje další bod. Postup se ukládá v prohlížeči zařízení.

## Nastavení hry

V `app.js` uprav pole `STOPS`:

- `title` a `place` jsou název bodu a jeho popisek.
- `lat` a `lon` jsou GPS souřadnice v desetinných stupních (například `49.1951` a `16.6068`).
- `task`, `answer` a `hint` určují hádanku, správnou odpověď a nápovědu.

Změň všech šest souřadnic i textů podle své trasy. Odpovědi se porovnávají bez ohledu na velikost písmen a diakritiku. Stanoviště lze ověřit v okruhu 60 metrů; tuto vzdálenost upravíš hodnotou `RADIUS_METERS` v `app.js`.

## Spuštění na telefonu

Nahraj soubory na web s HTTPS a otevři stránku v mobilním prohlížeči. Geolokace v prohlížeči obvykle vyžaduje zabezpečené připojení (HTTPS) a souhlas uživatele s přístupem k poloze. Aplikaci lze přidat na plochu telefonu přes nabídku prohlížeče.

Dokud jsou souřadnice `null`, aplikace ukazuje ukázkové hádanky, ale GPS ověření nepovolí. Hra je zatím určena pro jednoho hráče na jednom zařízení; neobsahuje účty, server ani sdílený multiplayer.

## Postup hráče

1. Dojdi k aktuálnímu bodu a stiskni **Ověřit polohu**.
2. Po ověření polohy vyřeš hádanku. Hra přiřadí splnění jen právě aktivnímu bodu.
3. Další bod se odemkne po správné odpovědi. Tlačítkem ↻ lze místní postup vynulovat.
