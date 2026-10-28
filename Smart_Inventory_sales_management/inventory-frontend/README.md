# Smart Inventory – Frontend

React + plain CSS (Vite) frontend for the Smart Inventory and Sales Management System API.

## Run
```bash
npm install
cp .env.example .env     # set VITE_API_URL if your API isn't on http://localhost:3000/api
npm run dev              # opens on http://localhost:5173
```

## Backend requirement
Your API must allow CORS from the frontend origin. In your Express app:
```js
const cors = require('cors');   // npm i cors
app.use(cors({ origin: 'http://localhost:5173' }));
```

## Things to adjust to match your schemas
- `src/pages/Categories.jsx` and `src/pages/Suppliers.jsx`: field names (name, description, email, phone, address) are guesses.
- `src/AuthContext.jsx`: expects the login response to contain `token` (top level or under `data`).
- `src/pages/Sales.jsx`: columns look for revenue/profit/soldBy under a few likely names.
- Reports and Stock history render whatever fields the API returns automatically.
