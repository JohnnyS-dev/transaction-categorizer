# Transaction Categorizer

A stateless, privacy-first web application that accepts a CSV export from any bank, automatically categorizes transactions into income and expense groups, flags unusual spending, and generates a formatted PDF summary report. No data is ever stored — everything lives in memory for the duration of the session.

**[Live Demo →](https://johnsavoy.github.io/transaction-categorizer)** *(Demo Mode works without a running backend)*

---

## Features

- Automatic CSV column detection — works with Chase, Bank of America, Wells Fargo, and most major bank exports
- Rule-based transaction categorizer with 11 expense categories and 4 income categories
- Flags unusual transactions (any amount more than 2× the category average)
- Manual category resolution for uncategorized transactions
- Income / Expense toggle with donut chart and per-category breakdown
- Client-side PDF export — no backend round-trip
- Demo Mode with realistic sample data — no CSV required
- Zero storage: all data is gone when the tab closes

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Java 17, Spring Boot 3.x |
| CSV parsing | OpenCSV |
| Frontend | React 18, Vite |
| Charts | Recharts |
| PDF export | jsPDF + jspdf-autotable + html2canvas |
| HTTP client | Axios |
| Frontend hosting | GitHub Pages |

## Local Development

**Prerequisites:** Java 17+, Maven, Node.js 18+

```bash
# Clone the repo
git clone https://github.com/johnsavoy/transaction-categorizer.git
cd transaction-categorizer

# Start the backend (runs on :8080)
cd backend
mvn spring-boot:run

# In a second terminal — start the frontend (runs on :5173)
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` requests to the backend automatically.

To run without the backend, click **Try Demo** on the upload screen.

## How to Use

1. Export a CSV from your bank's website (look for "Download transactions" or "Export")
2. Open the app and drag the CSV onto the upload area, or click to browse
3. Click **Upload & Analyze** — the dashboard appears in seconds
4. Use the **Expenses / Income** toggle to switch views
5. Review any **Unusual Transactions** and dismiss false positives
6. Assign correct categories to **Uncategorized Transactions** using the dropdowns
7. Click **Export PDF** in the header to download a formatted report

## Supported CSV Formats

The backend auto-detects column structure — no manual mapping required. Tested with:

- Chase (single Amount column, positive/negative)
- Bank of America (Debit / Credit split columns)
- Wells Fargo (single Amount column)
- Most exports that include Date, Description, and Amount headers

If column detection fails, the app returns a descriptive error explaining what was expected.

---

## Security

> **This demo runs over HTTP for portfolio/demonstration purposes.**

### Data lifecycle

- The CSV file is read in the browser and sent via POST to the backend
- The backend processes everything in memory — no file is written to disk
- The categorized JSON response is held in React component state only
- The PDF is generated entirely client-side from that state
- Closing or refreshing the tab permanently destroys all data
- No database, no user accounts, no server-side persistence of any kind

### HTTP security headers (enabled for all responses)

| Header | Value |
|---|---|
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `no-referrer` |

### Upgrading to HTTPS for production

All three platforms below provision a free TLS certificate via Let's Encrypt automatically — no configuration required:

**Render**
1. Push the backend to a GitHub repo
2. Create a new **Web Service** on [render.com](https://render.com), connect the repo
3. Set build command: `mvn package -DskipTests` and start command: `java -jar target/*.jar`
4. Render assigns an `https://` URL on the first deploy

**Railway**
1. Connect your GitHub repo at [railway.app](https://railway.app)
2. Railway detects the Spring Boot app and builds it automatically
3. Click **Generate Domain** — HTTPS is provisioned immediately

**Fly.io**
```bash
fly launch   # auto-detects Spring Boot
fly deploy
```

### Additional hardening for production

Add the following to `application.properties` once HTTPS is in place:

```properties
# Force HTTPS and tell browsers to remember it for 1 year
server.servlet.session.cookie.secure=true
```

Add the `spring-boot-starter-security` dependency to `pom.xml` and configure a `SecurityFilterChain` bean to:
- Add `Strict-Transport-Security` (HSTS) headers
- Restrict CORS to your specific frontend domain only (update `CorsConfig.java`)
- Rate-limit the `/api/transactions/upload` endpoint to prevent abuse

---

## Future Enhancements

- Multi-month comparison view
- Savings suggestions based on spending patterns
- Integration with Portfolio Tracker (Project #2)
- Budget targets per category with over/under indicators
