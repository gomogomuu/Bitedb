# Assignment 1 Guidelines – Person 2 (Application)

**Course:** COSC6105 – Cloud Native Applications  
**Case Study:** BiteDB  
**Role:** Person 2 – Application (Containerization, Kubernetes Deployment, & Documentation)

## 1. Main Objectives & Mandatory Rules

As **Person 2**, your primary focus is to containerize the Frontend and Backend applications using Docker, prepare the Kubernetes manifests (`.yaml`), deploy the application to the AKS cluster provisioned by Person 1, and compile the complete documentation report.

### Mandatory Assignment Rules (Do Not Violate!)

1. **Service Type:** Both Frontend and Backend Services **MUST be of type `ClusterIP`**. Exposing them directly via `LoadBalancer` or `NodePort` is strictly prohibited.
2. **Ingress Single Entrypoint:** External (internet) access to the Frontend and Backend **MUST go through `Ingress`** configured with **path-based routing** (e.g., `/` for Frontend and `/api` for Backend, depending on the source code).
3. **Kubernetes Secret:** All sensitive information such as *database host*, *username*, *password*, and *connection strings* **MUST be stored in a `Secret`**, never hardcoded inside Deployment YAML files or Dockerfiles.
4. **ACR Naming Convention:** When referencing images in your YAML files, ensure they follow Person 1's ACR naming format `[NIM]acr.azurecr.io/...` (e.g., `2702210434acr.azurecr.io/bitedb-frontend:latest`).
5. **Documentation Proof:** Every single step **MUST include clear screenshots**. At the end of the report, you must provide proof that the Frontend page is accessible via the **Ingress Public IP**, along with a screenshot/response showing a working **Backend API** call.
6. **Submission File Formats:** Final deliverables must be submitted in **`DOCX`, `PDF`, `YAML`, and `Dockerfile`** formats.

## 2. Required Tools

Ensure the following tools are installed on your local machine:

* **Local Phase (No Azure Required):**
  * Docker (Docker Desktop / Docker Engine) & Docker Compose (for local testing).
  * Code Editor (VS Code / Cursor / etc.).
  * Web Browser & API Testing Tool (`curl` / Postman / Thunder Client).
  * Microsoft Word / LibreOffice (to fill out the official report template).
* **Cluster Integration Phase (Once Person 1 Finishes Provisioning):**
  * Azure CLI (`az`) – to log into ACR and retrieve AKS credentials.
  * Kubernetes CLI (`kubectl`) – to deploy YAML manifests to AKS.

## 3. Step-by-Step Execution Plan

### Phase A: Local Work (Can Start Immediately Without Azure)

#### Step 1: Analyze BiteDB Source Code
* [ ] Inspect the project folder structure (separate the `frontend` and `backend` directories).
* [ ] Identify the programming languages, *frameworks*, and runtime versions used (e.g., Node.js/React/Vite for Frontend, Express/Go/Python for Backend).
* [ ] List all **Environment Variables (`.env`)** required by the application (especially MySQL connection settings: `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`, `JWT_SECRET`, etc.).
* [ ] Note the default *ports* on which the Frontend and Backend run.
* [ ] Check how the Frontend calls the Backend API (whether via relative paths like `/api/...` or a specific URL) to properly configure Ingress routing later.

#### Step 2: Containerize the Application (Create `Dockerfile`s)
* [ ] Create a `Dockerfile` inside the **Frontend** directory.
  * Use a *multi-stage build* (e.g., `node:alpine` for building, then `nginx:alpine` for serving static files) to keep the image lightweight and serve on standard port 80.
  * Ensure the Nginx configuration (if using Nginx) supports *client-side routing* (`try_files $uri $uri/ /index.html;`).
* [ ] Create a `Dockerfile` inside the **Backend** directory.
  * Match the base image to the Backend runtime, install dependencies, copy source code, expose the application port, and define the startup command.
* [ ] Create a `.dockerignore` file in both directories (ignore `node_modules`, `.git`, `.env`, etc.).

#### Step 3: Build & Test Containers Locally
* [ ] Run `docker build` for both Frontend and Backend.
* [ ] Run the containers locally (using `docker run` or a temporary `docker-compose.yml` alongside a local MySQL container).
* [ ] Test in the browser to verify that the Frontend renders properly and communicates with the Backend API (e.g., login, register, and recipe listing work properly).
* [ ] **Documentation:** Take screenshots of the `docker build` process, `docker ps`, and the running application on `localhost`.

#### Step 4: Draft Kubernetes Manifests (`.yaml`)
Create a dedicated directory (e.g., `k8s/`) and prepare the following manifest files:
* [ ] `secret.yaml`: Stores database credentials and application secrets in base64 format (or `stringData`).
* [ ] `backend-deployment.yaml` & `backend-service.yaml`:
  * Deployment pulls the image from ACR (`[NIM]acr.azurecr.io/bitedb-backend:latest`) and injects environment variables from `Secret`.
  * Service **must be `type: ClusterIP`**.
* [ ] `frontend-deployment.yaml` & `frontend-service.yaml`:
  * Deployment pulls the image from ACR (`[NIM]acr.azurecr.io/bitedb-frontend:latest`).
  * Service **must be `type: ClusterIP`**.
* [ ] `ingress.yaml`:
  * Uses an Ingress Controller (such as NGINX Ingress Controller).
  * Configures *path-based routing*: routes `/api` to `backend-service`, and `/` to `frontend-service`.

### Phase B: Azure Integration & Deployment (Coordinate with Person 1)

#### Step 5: Sync Configuration Details with Person 1
Request the following details from your teammate (Person 1) once Terraform provisioning is complete:
* [ ] **ACR Name:** `[NIM]acr` (along with permissions/credentials to *push* images).
* [ ] **Resource Group & AKS Names:** `[NIM]-rg` and `[NIM]-aks` (confirm that Person 1 has attached ACR to AKS via `az aks update`).
* [ ] **MySQL Private Endpoint Details:** Private FQDN/IP of `[NIM]-db`, database name, admin username, and password.
* [ ] **Ingress Controller:** Confirm whether the NGINX Ingress Controller is already installed on the AKS cluster (or install it yourself via `kubectl` / `helm` after connecting to AKS).

#### Step 6: Push Images to Azure Container Registry (ACR)
* [ ] Log into Azure & ACR from your local terminal:
  ```bash
  az login
  az acr login --name [NIM]acr
  ```
* [ ] Tag your local images to match the ACR registry URL:
  ```bash
  docker tag bitedb-frontend:latest [NIM]acr.azurecr.io/bitedb-frontend:latest
  docker tag bitedb-backend:latest [NIM]acr.azurecr.io/bitedb-backend:latest
  ```
* [ ] Push both images to ACR:
  ```bash
  docker push [NIM]acr.azurecr.io/bitedb-frontend:latest
  docker push [NIM]acr.azurecr.io/bitedb-backend:latest
  ```
* [ ] **Documentation:** Take screenshots of the successful `docker push` terminal output and the repositories inside the Azure Portal.

#### Step 7: Deploy to AKS & End-to-End Verification
* [ ] Update `secret.yaml` with the actual MySQL Private Endpoint connection details from Person 1.
* [ ] Connect `kubectl` to the AKS cluster:
  ```bash
  az aks get-credentials --resource-group [NIM]-rg --name [NIM]-aks
  ```
* [ ] Apply all YAML manifests:
  ```bash
  kubectl apply -f k8s/
  ```
* [ ] Check the status of pods, services, and ingress until an **External/Public IP** is assigned to the Ingress:
  ```bash
  kubectl get pods
  kubectl get svc
  kubectl get ingress
  ```
* [ ] Open a browser and navigate to the **Ingress Public IP**. Verify that the BiteDB website loads and features calling the Backend API (such as fetching recipes or logging in) return successful responses.
* [ ] **Documentation:** Take screenshots of `kubectl get all`, `kubectl get ingress`, the live website accessed via the Public IP, and proof of a successful Backend API response (from browser Network tab / Postman / `curl`).

## 4. Final Report Checklist

Use the official **`COMP6105 - Assignment - NIM.docx`** template and ensure the following sections are complete:
* [ ] **Document Information:** Name, Student ID (NIM), Case Code (`O273-COSC6105-BD01-01`), and development date.
* [ ] **Section 1 (From Person 1):** Screenshots & explanations of Terraform provisioning (RG, VNet, Subnets, HA AKS, MySQL + Private Endpoint).
* [ ] **Section 2 (From Person 2):** Screenshots & explanations of creating Frontend & Backend `Dockerfile`s and local container testing.
* [ ] **Section 3 (Combined Person 1 & 2):** Screenshots & explanations of creating ACR `[NIM]acr` and pushing container images.
* [ ] **Section 4 (From Person 2):** Screenshots & explanations of Kubernetes YAML files (`Deployment`, `ClusterIP Service`, `Secret`, `Ingress`), proof of accessing the site via the Ingress Public IP, and proof of a working Backend API response.
* [ ] **Export & Submit:** Save the report in both **`.DOCX`** and **`.PDF`** formats, and include all **`.YAML`** and **`Dockerfile`** files as required.