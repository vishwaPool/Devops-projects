# Simple AKS Application

This repository contains a sample three-component application deployed to Azure Kubernetes Service (AKS):

- `frontend` — static web UI served from NGINX
- `backend` — Node.js Express API that reads sample data from PostgreSQL
- `db` — PostgreSQL database

The application is designed so the frontend calls the backend at `http://backend-service:4000/api/products` within the Kubernetes namespace.

## Structure

- `frontend/` — static website and Dockerfile
- `backend/` — Node.js API, Dockerfile, package manifest
- `k8s/` — Kubernetes manifests and kustomization
- `.github/workflows/aks-deploy.yml` — CI/CD workflow to build images and deploy to AKS

## AKS Deployment

The GitHub Actions workflow will:

1. Authenticate with Azure using `AZURE_CREDENTIALS`
2. Build and push frontend/backend Docker images to Azure Container Registry (ACR)
3. Connect to AKS and apply Kubernetes manifests

## Required GitHub secrets

- `AZURE_CREDENTIALS` — Azure service principal credentials JSON
- `ACR_NAME` — Azure Container Registry name
- `AKS_RESOURCE_GROUP` — AKS resource group name
- `AKS_CLUSTER_NAME` — AKS cluster name

## How to use

1. Create the GitHub secrets listed above.
2. Push to the `main` branch.
3. The workflow will build, push, and deploy the app to AKS.

## Notes

- The DB is deployed as a PostgreSQL pod using a PVC.
- The backend uses a Kubernetes service named `backend-service` so the frontend can access it inside the cluster.
