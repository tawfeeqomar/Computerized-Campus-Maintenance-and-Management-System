# Cascade Makefile
# Quick commands for common development tasks

.PHONY: help install dev build test lint clean docker deploy

# Default target
.DEFAULT_GOAL := help

# Colors for output
BLUE := \033[0;34m
GREEN := \033[0;32m
YELLOW := \033[0;33m
NC := \033[0m # No Color

##@ General

help: ## Display this help message
	@echo "$(BLUE)Cascade - Campus Issue Tracking System$(NC)"
	@echo ""
	@awk 'BEGIN {FS = ":.*##"; printf "Usage:\n  make $(GREEN)<target>$(NC)\n\n"} \
		/^[a-zA-Z_-]+:.*?##/ { printf "  $(GREEN)%-15s$(NC) %s\n", $$1, $$2 } \
		/^##@/ { printf "\n$(YELLOW)%s$(NC)\n", substr($$0, 5) } ' $(MAKEFILE_LIST)

##@ Development

install: ## Install dependencies
	@echo "$(BLUE)Installing dependencies...$(NC)"
	npm install

dev: ## Start development server
	@echo "$(BLUE)Starting development server...$(NC)"
	npm run dev

build: ## Build for production
	@echo "$(BLUE)Building for production...$(NC)"
	npm run build

start: build ## Build and start production server
	@echo "$(BLUE)Starting production server...$(NC)"
	npm run start

##@ Code Quality

lint: ## Run linter
	@echo "$(BLUE)Running linter...$(NC)"
	npm run lint

lint-fix: ## Fix linting errors
	@echo "$(BLUE)Fixing linting errors...$(NC)"
	npm run lint -- --fix

format: ## Format code with Prettier
	@echo "$(BLUE)Formatting code...$(NC)"
	npm run format

type-check: ## Run TypeScript type checking
	@echo "$(BLUE)Type checking...$(NC)"
	npm run type-check

check: lint type-check ## Run all checks (lint + type-check)

##@ Testing

test: ## Run all tests
	@echo "$(BLUE)Running tests...$(NC)"
	npm test

test-watch: ## Run tests in watch mode
	@echo "$(BLUE)Running tests in watch mode...$(NC)"
	npm test -- --watch

test-coverage: ## Run tests with coverage
	@echo "$(BLUE)Running tests with coverage...$(NC)"
	npm test -- --coverage

test-e2e: ## Run end-to-end tests
	@echo "$(BLUE)Running E2E tests...$(NC)"
	npm run test:e2e

##@ Database

db-push: ## Push database schema (Prisma)
	@echo "$(BLUE)Pushing database schema...$(NC)"
	npx prisma db push

db-migrate: ## Run database migrations
	@echo "$(BLUE)Running database migrations...$(NC)"
	npx prisma migrate deploy

db-migrate-dev: ## Create and apply migration (dev)
	@echo "$(BLUE)Creating migration...$(NC)"
	npx prisma migrate dev

db-studio: ## Open Prisma Studio
	@echo "$(BLUE)Opening Prisma Studio...$(NC)"
	npx prisma studio

db-seed: ## Seed database
	@echo "$(BLUE)Seeding database...$(NC)"
	npx prisma db seed

db-reset: ## Reset database (WARNING: deletes all data)
	@echo "$(YELLOW)WARNING: This will delete all data!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		echo "\n$(BLUE)Resetting database...$(NC)"; \
		npx prisma migrate reset; \
	fi

##@ Docker

docker-build: ## Build Docker image
	@echo "$(BLUE)Building Docker image...$(NC)"
	docker build -t cascade:latest .

docker-run: ## Run Docker container
	@echo "$(BLUE)Running Docker container...$(NC)"
	docker run -p 3000:3000 --env-file .env.local cascade:latest

docker-up: ## Start Docker Compose services
	@echo "$(BLUE)Starting Docker Compose...$(NC)"
	docker-compose up -d

docker-down: ## Stop Docker Compose services
	@echo "$(BLUE)Stopping Docker Compose...$(NC)"
	docker-compose down

docker-logs: ## View Docker Compose logs
	docker-compose logs -f

docker-clean: ## Remove Docker containers and images
	@echo "$(BLUE)Cleaning Docker...$(NC)"
	docker-compose down -v
	docker rmi cascade:latest || true

##@ Deployment

deploy-vercel: ## Deploy to Vercel
	@echo "$(BLUE)Deploying to Vercel...$(NC)"
	vercel --prod

deploy-docker: docker-build ## Build and deploy Docker image
	@echo "$(BLUE)Deploying Docker image...$(NC)"
	docker push yourregistry/cascade:latest

##@ Utilities

clean: ## Clean build artifacts and dependencies
	@echo "$(BLUE)Cleaning...$(NC)"
	rm -rf .next
	rm -rf node_modules
	rm -rf coverage
	rm -rf dist
	rm -rf out

analyze: build ## Analyze bundle size
	@echo "$(BLUE)Analyzing bundle...$(NC)"
	ANALYZE=true npm run build

update: ## Update dependencies
	@echo "$(BLUE)Updating dependencies...$(NC)"
	npm update

audit: ## Run security audit
	@echo "$(BLUE)Running security audit...$(NC)"
	npm audit

audit-fix: ## Fix security vulnerabilities
	@echo "$(BLUE)Fixing vulnerabilities...$(NC)"
	npm audit fix

version-major: ## Bump major version
	@echo "$(BLUE)Bumping major version...$(NC)"
	npm version major

version-minor: ## Bump minor version
	@echo "$(BLUE)Bumping minor version...$(NC)"
	npm version minor

version-patch: ## Bump patch version
	@echo "$(BLUE)Bumping patch version...$(NC)"
	npm version patch

##@ CI/CD

ci: lint type-check test build ## Run CI pipeline locally

pre-commit: lint type-check ## Pre-commit checks
	@echo "$(GREEN)Pre-commit checks passed!$(NC)"

pre-push: ci ## Pre-push checks
	@echo "$(GREEN)Pre-push checks passed!$(NC)"

##@ Documentation

docs: ## Generate documentation
	@echo "$(BLUE)Generating documentation...$(NC)"
	npm run docs

docs-serve: ## Serve documentation locally
	@echo "$(BLUE)Serving documentation...$(NC)"
	npm run docs:serve

##@ Quick Workflows

quick-start: install dev ## Install and start dev server

full-check: clean install lint type-check test build ## Full check before commit

release-prep: full-check ## Prepare for release
	@echo "$(GREEN)Ready for release!$(NC)"
	@echo "Run 'make version-{major|minor|patch}' to bump version"

hotfix: ## Quick hotfix workflow
	@echo "$(BLUE)Running hotfix checks...$(NC)"
	make lint type-check test
	@echo "$(GREEN)Hotfix checks passed!$(NC)"

