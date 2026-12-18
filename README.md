# LLION Dairy (frontend)

Angular frontend for **LLION Dairy** — Livestock, Lactation, Inventory, Operations & Nutrition.

Built from the **llionPlus** shell (Angular 19, Syncfusion, Bootstrap, JWT), scoped to Dairy modules only (option C), with a future bridge to llionPlus.

## Stack

- Angular 19 + Syncfusion EJ2
- Auth JWT (`/api/DevToken` in development against LLIONDairyAPI)
- API (IIS Express): `https://localhost:44301/api/`

## Run

1. Start **LLIONDairyAPI** with profile **IIS Express** (Visual Studio) → `https://localhost:44301/swagger`
2. Frontend:

```bash
npm install
npm start
```

Open `http://localhost:4200/`. Login: user `dairy.dev`, organization `1`.

## Modules ready

- Finca: Sectores, Potreros, Lotes
- Hato: Razas, Animales
- Other Dairy menu nodes → coming soon placeholder
