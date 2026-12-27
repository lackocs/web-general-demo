# Demo general per a negocis locals

Demo estàtica i reutilitzable perquè un comerç de Barcelona vegi com quedaria la seva web.

- Quatre sectors: perruqueria, reformes, clínica dental/fisioteràpia i botiga.
- El visitant pot escriure el nom del seu negoci i veure’l al moment.
- Català i castellà.
- Oferta visible: **400 €**, pagament únic, web personalitzada, sense quotes mensuals obligatòries.
- Contacte: [lackocs09@gmail.com](mailto:lackocs09@gmail.com)

Els negocis, adreces, telèfons i horaris són **ficticis**. No hi ha ressenyes inventades. Les fotos són d’arxiu (Unsplash) i estan marcades com a referències visuals.

## Veure-la en local

```bash
python3 -m http.server 8080
```

Obre `http://127.0.0.1:8080`.

## Publicar a GitHub Pages

Els fitxers van a l’arrel del repositori (`index.html`, `css/`, `js/`, `images/`, `.nojekyll`) amb rutes relatives.

1. Fusiona la pull request a `main`.
2. A GitHub: **Settings → Pages → Deploy from a branch → main / root**.
3. La URL prevista és `https://lackocs.github.io/web-general-demo/`

Pots compartir un sector concret amb `?sector=salon`, `?sector=reno`, `?sector=clinic` o `?sector=shop`, i l’idioma amb `?lang=ca` o `?lang=es`.
