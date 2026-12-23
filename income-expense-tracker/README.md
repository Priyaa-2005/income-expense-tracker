# PocketWise – Income & Expense Tracker

A responsive browser-based personal finance tracker built with HTML5, CSS3 and vanilla JavaScript (ES6+). Add income and expenses, monitor your balance, and manage transaction history.

## Features

- Add income and expense transactions with description, amount, category and date.
- Summary cards calculate total income, total expenses and current balance.
- Edit and delete existing transactions.
- Search transactions and filter by income or expense.
- Form validation for required fields and positive amounts.
- LocalStorage persistence: transactions remain after refreshing the browser.
- Dark/light theme toggle.
- Export transaction history as CSV.
- Responsive layout for desktop, tablet and mobile.

## Technologies

- HTML5 – semantic structure and accessible form labels.
- CSS3 – custom styling, Flexbox, Grid and media queries.
- JavaScript ES6+ – DOM manipulation, events, arrow functions, `const`/`let`, template literals, destructuring, spread syntax, array methods and LocalStorage.
- Git and GitHub – version control.

## Run locally

1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Open `index.html` in a browser (or use the VS Code Live Server extension).
4. Add a transaction to get started.

No package installation or build step is required.

## Project structure

```text
income-expense-tracker/
├── index.html
├── style.css
├── script.js
└── README.md
```

## How data is stored

Transactions and the selected theme are stored in the browser's LocalStorage. Data is local to the browser and device; clearing browser storage will remove it. This project does not send financial data to a server.

## AI assistance disclosure

AI assistance was used for project planning, debugging guidance, and explanations of implementation ideas. The submitted code should be reviewed, tested, and understood by the student before submission.

## Future improvements

- Category-wise charts and monthly reports.
- Optional currency conversion using a public exchange-rate API.
- Backend authentication and cloud synchronisation.
