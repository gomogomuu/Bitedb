# Assignment 1 Guidelines – Person 1 (Infrastructure)

**Course:** COSC6105 – Cloud Native Applications

**Case Study:** BiteDB

**Role:** Person 1 – Infrastructure (Terraform Provisioning, Networking, AKS, MySQL Private Endpoint, & ACR)

## 1. Main Objectives & Mandatory Rules

As **Person 1**, your primary focus is to provision all required Azure cloud infrastructure using **Terraform** (Infrastructure-as-Code), configure private database networking, set up the Azure Container Registry (ACR), and hand over cluster access/endpoints to Person 2 for application deployment.

### Mandatory Assignment Rules (Do Not Violate!)

1. **Strict Naming Conventions:** Every provisioned Azure resource **MUST** follow the exact naming format specified in the case study (replace `[NIM]` with the designated Student ID):
   * **Resource Group:** `[NIM]-rg` (e.g., `2702210434-rg`)
   * **Virtual Network:** `[NIM]-vnet`
   * **AKS Cluster:** `[NIM]-aks`
   * **MySQL Flexible Server:** `[NIM]-db`
   * **Azure Container Registry:** `[NIM]acr` (alphanumeric only, no hyphens, e.g., `2702210434acr`)

2. **High Availability AKS:** The AKS cluster (`[NIM]-aks`) **MUST** be provisioned across **multiple availability zones** (e.g., `zones = ["1", "2", "3"]` or `["1", "2"]` depending on the chosen Azure region's support).

3. **Private Database Access Only:**
   * Public network access on Azure Database for MySQL Flexible Server (`[NIM]-db`) **MUST be disabled**.
   * Database access **MUST go through a Private Endpoint** located inside a dedicated subnet within the **same VNet (`[NIM]-vnet`)** as the AKS cluster.

4. **Infrastructure-as-Code (Terraform):** Core infrastructure must be defined and provisioned via Terraform configuration files (`.tf`), not manually clicked through the portal (except where supplementary verification/screenshots are needed).

5. **Documentation Proof:** Every single step **MUST include clear screenshots** (Terraform `init`/`plan`/`apply` outputs, Azure Portal resource views, VNet/Subnet topology, Private Endpoint status, and ACR setup) for the official report.

## 2. Required Tools

Ensure the following tools are installed on your local machine:

* **Terraform CLI:** To write, validate, plan, and apply Infrastructure-as-Code (`.tf` files).
* **Azure CLI (`az`):** To authenticate into your Azure subscription (`az login`), verify resources, and configure AKS-ACR integration.
* **Kubernetes CLI (`kubectl`):** To verify cluster node readiness and install the Ingress Controller (e.g., NGINX Ingress Controller).
* **Code Editor (VS Code / Cursor / etc.):** With Terraform extensions for syntax validation.
* **Microsoft Word / LibreOffice:** To fill out your sections in the official report template (`COMP6105 - Assignment - NIM.docx`).

## 3. Step-by-Step Execution Plan

### Step 1: Set Up Terraform Project Structure

* [ ] Create a dedicated directory (e.g., `terraform/`) with clean modular or structured `.tf` files:
  * `providers.tf` (AzureRM provider configuration & subscription details)
  * `variables.tf` (Variables for `nim`, `location`, `db_admin_username`, `db_admin_password`, etc.)
  * `main.tf` or separate files (`network.tf`, `aks.tf`, `database.tf`, `acr.tf`)
  * `outputs.tf` (Outputs for AKS cluster name, ACR login server, and MySQL Private Endpoint FQDN/IP)
* [ ] Authenticate via Azure CLI (`az login`) and run `terraform init`.

### Step 2: Provision Resource Group & Virtual Network

* [ ] Define the **Resource Group** named `[NIM]-rg`.
* [ ] Define the **Virtual Network** named `[NIM]-vnet` with an appropriate address space (e.g., `10.0.0.0/16`).
* [ ] Create at least **two subnets** inside `[NIM]-vnet`:
  * **AKS Subnet** (e.g., `aks-subnet`, `10.0.1.0/24`) for the Kubernetes cluster nodes.
  * **Database Private Endpoint Subnet** (e.g., `db-pe-subnet`, `10.0.2.0/24`) with private endpoint network policies configured properly.

### Step 3: Provision High Availability AKS Cluster (`[NIM]-aks`)

* [ ] Define `azurerm_kubernetes_cluster` named `[NIM]-aks` inside `[NIM]-rg` and attached to the **AKS Subnet**.
* [ ] Configure **multi-zone High Availability** in the `default_node_pool` (e.g., `zones = ["1", "2", "3"]`). Make sure to choose an Azure region that supports Availability Zones for both AKS and MySQL Flexible Server (such as `Southeast Asia` or `East US`).
* [ ] Enable system-assigned managed identity (`identity { type = "SystemAssigned" }`).

### Step 4: Provision Azure Database for MySQL Flexible Server & Private Endpoint (`[NIM]-db`)

* [ ] Define `azurerm_mysql_flexible_server` named `[NIM]-db` inside `[NIM]-rg`.
* [ ] **Disable public network access** (`public_network_access_enabled = false`).
* [ ] Create a **Private DNS Zone** (`privatelink.mysql.database.azure.com`) and link it to `[NIM]-vnet`.
* [ ] Create an **Azure Private Endpoint** inside the **Database Private Endpoint Subnet** pointing to `[NIM]-db` (`subresource_names = ["mysqlServer"]`), integrated with the Private DNS Zone so AKS pods can resolve the database's private IP internally.
* [ ] Create the initial application database (e.g., `bitedb`) via `azurerm_mysql_flexible_database` if required by the backend source code.

### Step 5: Create Azure Container Registry (`[NIM]acr`) & Integrate with AKS

* [ ] Provision `azurerm_container_registry` named `[NIM]acr` (no hyphens) inside `[NIM]-rg` (SKU: `Basic` or `Standard`).
* [ ] Grant the AKS cluster's Kubelet/Managed Identity the **`AcrPull`** role on `[NIM]acr` (either via `azurerm_role_assignment` in Terraform or `az aks update --name [NIM]-aks --resource-group [NIM]-rg --attach-acr [NIM]acr`) so AKS can pull Docker images seamlessly.

### Step 6: Execute Terraform & Install Ingress Controller

* [ ] Run `terraform plan` and `terraform apply` to deploy all resources.
* [ ] **Documentation:** Take screenshots of the `terraform apply` completion summary and the created resources inside the Azure Portal (Resource Group, VNet/Subnets, AKS Availability Zones, MySQL Networking/Private Endpoint, and ACR).
* [ ] Connect to the AKS cluster (`az aks get-credentials --resource-group [NIM]-rg --name [NIM]-aks`) and install the **NGINX Ingress Controller** so Person 2's `Ingress` manifest can obtain a Public IP.

### Step 7: Handoff Details to Person 2

Share the following outputs and credentials with **Person 2** once provisioning is verified:

* [ ] **ACR Login Server & Credentials:** `[NIM]acr.azurecr.io` (plus RBAC access or ACR admin credentials so Person 2 can run `docker push`).
* [ ] **AKS Access:** Resource Group `[NIM]-rg` and Cluster Name `[NIM]-aks` (or shared `kubeconfig` / RBAC access to run `kubectl apply`).
* [ ] **MySQL Connection Info:** Private FQDN (`[NIM]-db.mysql.database.azure.com`), resolved Private IP, database name, admin username, and admin password.
* [ ] **Ingress Class Name:** Confirm the Ingress class (e.g., `nginx`) installed on the cluster.

## 4. Final Report Checklist (Person 1 Sections)

Fill out your designated sections in **`COMP6105 - Assignment - NIM.docx`**:

* [ ] **Section 1 – Provision Infrastructure with Terraform:**
  * Terraform configuration setup (`providers.tf`, `variables.tf`, `main.tf`).
  * Virtual Network (`[NIM]-vnet`) and Subnets creation.
  * High Availability AKS Cluster (`[NIM]-aks`) across multiple availability zones.
  * Azure Database for MySQL Flexible Server (`[NIM]-db`) with public access disabled and Private Endpoint configured.
* [ ] **Section 3 – Create an Azure Container Registry (ACR):**
  * Creation of `[NIM]acr` with the required naming convention and AKS integration (combined with Person 2's image push screenshots).