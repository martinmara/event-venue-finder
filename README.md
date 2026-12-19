# Mbarë — evente dhe bileta

Një platformë eventesh me Shqipërinë në qendër. Shqip është gjuha e parazgjedhur; vizitorët mund të kalojnë në anglisht. Publiku shfleton evente të publikuara nga administratori dhe njoftime rishitjeje të miratuara. Kush shet biletë dërgon një njoftim për shqyrtim; blerësi kontakton shitësin drejtpërdrejt.

Administratori shton evente, i publikon, i ruan si draft ose i anulon. Njoftimet e biletave fillojnë si `pending` dhe shfaqen vetëm pas miratimit. Platforma nuk përpunon pagesa dhe nuk transferon bileta.

## Preview lokal

```bash
npm install
npm run dev
```

Pa variabla databaze, serveri përdor evente dhe bileta shembull në memorie. Administratori demo:

- Email: `admin@gather.demo`
- Fjalëkalimi: `demo1234`

Shtesat në demo humbasin kur serveri riniset. Përdore vetëm për të parë ndërfaqen.

## MySQL dhe Hostinger

Konfiguro këto variabla në Hostinger hPanel, jo në kod:

- `NODE_ENV=production`
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`

Përdor `ADMIN_EMAIL` dhe një fjalëkalim unik e të gjatë për hyrjen e administratorit. Në lokalin e zhvillimit, kredencialet demo përdoren vetëm kur nuk janë vendosur variablat `ADMIN_*`.

Pas lidhjes me databazën, ekzekuto `npm run migrate`. Migrimet shtojnë tabelat ekzistuese të kërkesave për rezervim dhe tabelat e reja `events` dhe `ticket_listings`; ato nuk fshijnë tabelat apo të dhënat ekzistuese. Për Hostinger me MySQL në të njëjtin account, zakonisht përdoret `DB_HOST=127.0.0.1` dhe `DB_PORT=3306`. Serveri dëgjon në `0.0.0.0` dhe përdor `process.env.PORT` nga hosti.

## Publikimi

Hostinger Web App:

- Build: `npm run build`
- Output: `dist`
- Entry: `server/index.js`
- Node.js: 20+

Publiku mund të shikojë eventet dhe biletat e miratuara. Një njoftim i ri për biletë përfshin emrin dhe email-in e shitësit dhe bëhet publik vetëm pasi administratori e miraton. Kontakti, pagesa dhe transferimi i biletës kryhen jashtë platformës.
