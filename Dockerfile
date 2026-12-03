# Official Playwright image: browsers and system dependencies are pre-installed.
# Keep the tag in sync with the @playwright/test version in package.json.
FROM mcr.microsoft.com/playwright:v1.65.1-noble

WORKDIR /app
ENV CI=true

COPY package*.json ./
RUN npm ci

COPY . .

# Results land in /app/playwright-report and /app/test-results - mount them to keep them.
CMD ["npx", "playwright", "test"]
