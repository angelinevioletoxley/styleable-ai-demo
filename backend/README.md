# StyleAble AI – Backend

Backend services for StyleAble AI, an AI-powered fashion styling application.

This project currently contains two backend implementations:

1. **Node.js + Express** – Local development backend.
2. **Python + FastAPI** – Extended backend with wardrobe APIs, database integration, and Clothsy AI virtual try-on integration.

## 1. Node.js Backend

### Technology Stack
- Node.js
- Express
- Multer
- Local JSON storage

### Features
- API health check
- Sample outfit retrieval
- Wardrobe item listing and details
- Clothing image uploads
- Wardrobe item deletion
- Static image serving

### Run Locally

From the `backend` directory:

```powershell
npm.cmd install
npm.cmd start
```

Backend URL: `http://localhost:5000`

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend status |
| GET | `/api/health` | Health check |
| GET | `/api/outfits` | List outfits |
| GET | `/api/outfits/:outfit_id` | Get outfit details |
| GET | `/api/wardrobe` | List wardrobe items |
| GET | `/api/wardrobe/:item_id` | Get wardrobe item |
| POST | `/api/wardrobe` | Upload wardrobe item |
| DELETE | `/api/wardrobe/:item_id` | Delete wardrobe item |

### Image Upload
- Supported formats: JPEG, PNG, WebP
- Maximum file size: 2 MB
- Images are stored locally in `uploads/`.

### Storage
The Node.js backend uses local JSON files:
- `data/outfits.json`
- `data/wardrobe.json`

## 2. Python Backend

### Technology Stack
- Python
- FastAPI
- Neon PostgreSQL
- SQLite fallback
- Clothsy AI integration
- Pytest

### Features
- REST API
- Wardrobe management
- Database integration
- Outfit retrieval with category filtering
- Virtual Try-On integration using Clothsy AI
- Privacy information endpoint
- Automated API tests

### Run Locally

Configure environment variables in `.env`:

```env
CLOTHSY_API_KEY=your_clothsy_api_key
DATABASE_URL=your_database_url
```

Without `DATABASE_URL`, the application uses local SQLite.

Install dependencies and start the application:

```powershell
pip install -r requirements.txt
uvicorn app.main:app --reload --port 4000
```

Interactive API documentation:

`http://localhost:4000/docs`

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/tryon` | Virtual Try-On |
| GET | `/api/outfits` | List outfits |
| GET | `/api/outfits/{id}` | Outfit details |
| GET | `/api/wardrobe` | List wardrobe |
| POST | `/api/wardrobe` | Add wardrobe item |
| DELETE | `/api/wardrobe/{id}` | Delete wardrobe item |
| GET | `/api/privacy` | Privacy information |

**Wardrobe categories:** tops, bottoms, dresses, outerwear, shoes, accessories.

### Testing

```powershell
python -m pytest
```

## 3. Current Project Status

- Node.js backend: Local API and wardrobe operations implemented and tested.
- Python backend: API implementation and automated tests available.
- Database: Neon integration implemented; SQLite fallback available.
- Virtual Try-On: Clothsy integration implemented, but live success has not yet been verified. Previous testing returned HTTP 503.
- Deployment and complete frontend integration: Not yet verified.

## 4. Important Notes

- The two backend implementations are separate services and use different ports.
- Node.js runs on port 5000.
- Python FastAPI runs on port 4000.
- Local Node.js storage and Python database storage are separate.
- Do not commit `.env`, API keys, uploaded personal images, or local database files.
- Virtual Try-On must not be presented as a working feature until a successful live integration test is completed.