# Community Hero — Hyperlocal Problem Solver

An AI-powered community issue reporting platform that enables citizens to report hyperlocal municipal issues (potholes, water leaks, trash, etc.) with coordinates and images, auto-classify tickets with Google Gemini, view issues on a dark GIS map, and verify reports to initiate city dispatches.

---

## 🚀 1. Local Development Setup

Follow these steps to run the application locally on your machine.

### Prerequisites
* **Node.js:** version `v20.x` or higher
* **Docker Desktop:** installed and running

### Step 1: Clone and Install Dependencies
Navigate to the project root and run:
```bash
npm install
```

### Step 2: Spin Up the Database (PostgreSQL + PostGIS)
Make sure Docker Desktop is open and running, then start the container:
```bash
docker run --name community-hero-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_DB=community_hero \
  -p 5432:5432 \
  -d postgis/postgis
```

### Step 3: Configure Environment Variables
Create a file named `.env` in the root directory (or update the existing one) with these parameters:
```env
# Authentication (Auth.js / NextAuth v5)
AUTH_SECRET="your-32-character-random-string"

# OAuth Credentials (GitHub / Google)
AUTH_GITHUB_ID="your-github-client-id"
AUTH_GITHUB_SECRET="your-github-client-secret"
AUTH_GOOGLE_ID="your-google-client-id"
AUTH_GOOGLE_SECRET="your-google-client-secret"

# Database Connection URL (PostgreSQL)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/community_hero?schema=public"

# Google Gemini API
GEMINI_API_KEY="your-gemini-api-key" # Optional for local mock mode

# GCP Cloud Storage
GCP_PROJECT_ID="community-hero-dev"
GCP_STORAGE_BUCKET="community-hero-uploads"
```

### Step 4: Run Prisma Setup
Generate the type-safe client modules and synchronize the database tables:
```bash
# Generate the Client models
npx prisma generate

# Create tables in the PostgreSQL database
npx prisma db push
```

### Step 5: Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser.

---

## 📦 2. Build for Production (Local Test)

To compile the optimized production-ready bundle locally:
```bash
# Compile and build pages
npm run build

# Start the built standalone server
npm run start
```

---

## ☁️ 3. Google Cloud Platform (GCP) Deployment

This project is configured to deploy to **GCP Cloud Run** utilizing **GCP Secret Manager** and **Cloud SQL (PostgreSQL)**.

### Prerequisites
Install the [Google Cloud SDK](https://cloud.google.com/sdk/docs/install) and log in:
```bash
gcloud auth login
```

### Step 1: Set Project & Enable APIs
Replace `[PROJECT_ID]` with your Google Cloud Project ID:
```bash
gcloud config set project [PROJECT_ID]

# Enable services
gcloud services enable \
  run.googleapis.com \
  sqladmin.googleapis.com \
  secretmanager.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com
```

### Step 2: Create Cloud SQL Database
```bash
gcloud sql instances create community-hero-db \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=us-central1

# Create database
gcloud sql databases create community_hero --instance=community-hero-db
```
*(Connect to database and enable the GIS extension: `CREATE EXTENSION postgis;`)*

### Step 3: Load Secrets into Secret Manager
```bash
# Save database URL
echo -n "postgresql://[USER]:[PASSWORD]@localhost:5432/community_hero" | \
  gcloud secrets create DATABASE_URL --data-file=-

# Save Gemini API Key
echo -n "[GEMINI_API_KEY]" | \
  gcloud secrets create GEMINI_API_KEY --data-file=-

# Save NextAuth Secret
echo -n "[SECRET]" | \
  gcloud secrets create NEXTAUTH_SECRET --data-file=-
```

### Step 4: Create Artifact Registry
```bash
gcloud artifacts repositories create community-hero-repo \
  --repository-format=docker \
  --location=us-central1 \
  --description="Community Hero Docker Registry"
```

### Step 5: Trigger Build and Deploy
Execute the Cloud Build workflow configured in `cloudbuild.yaml`:
```bash
gcloud builds submit --config=cloudbuild.yaml
```

The terminal will print out the live build logs and output your **Cloud Run Service URL** once compilation finishes!
