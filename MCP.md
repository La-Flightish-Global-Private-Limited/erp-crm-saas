# MCP Servers Setup Guide for Amazon Q in VS Code

## What are MCP Servers?

MCP (Model Context Protocol) servers allow Amazon Q to interact with external tools like databases, Git, GitHub, etc.

---

## Step 1: Locate Config File

### Windows:
1. Press `Win + R`
2. Type: `%APPDATA%\Code\User\globalStorage\amazonwebservices.amazon-q`
3. Press `Enter`

### Manual Path:
```
C:\Users\mydea\AppData\Roaming\Code\User\globalStorage\amazonwebservices.amazon-q
```

---

## Step 2: Create/Edit `mcp_config.json`

### If file doesn't exist:
1. Right-click in the folder
2. Select `New` → `Text Document`
3. Name it: `mcp_config.json`
4. **Important:** Remove `.txt` extension

### If file exists:
1. Open it with Notepad or VS Code

---

## Step 3: Add Configuration

Copy this entire configuration into `mcp_config.json`:

```json
{
  "mcpServers": {
    "postgres": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-postgres",
        "postgresql://postgres:postgres@localhost:5432/erp_crm"
      ]
    },
    "git": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-git",
        "--repository",
        "c:/Users/mydea/Downloads/erp-crm-saas"
      ]
    },
    "memory": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-memory"
      ]
    },
    "github": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-github"
      ],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "your_github_token_here"
      }
    }
  }
}
```

---

## Step 4: Customize PostgreSQL Connection

### Find this line:
```json
"postgresql://postgres:postgres@localhost:5432/erp_crm"
```

### Update with your values:
```
postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE
```

**Example:**
- Username: `postgres`
- Password: `your_password`
- Host: `localhost`
- Port: `5432`
- Database: `erp_crm`

**Result:**
```json
"postgresql://postgres:your_password@localhost:5432/erp_crm"
```

---

## Step 5: Customize Git Repository Path

### Find this line:
```json
"c:/Users/mydea/Downloads/erp-crm-saas"
```

### Update to your project path:
```json
"c:/Users/YOUR_USERNAME/path/to/your/project"
```

**Important:** 
- Use forward slashes `/` NOT backslashes `\`
- Use absolute path

**Example:**
```json
"c:/Projects/erp-crm-saas"
```

---

## Step 6: (Optional) Add GitHub Token

### If you want GitHub integration:

1. Go to: https://github.com/settings/tokens
2. Click `Generate new token (classic)`
3. Give it a name: `Amazon Q MCP`
4. Select scopes:
   - ✅ `repo` (Full control of private repositories)
   - ✅ `read:org` (Read org and team membership)
5. Click `Generate token`
6. Copy the token (starts with `ghp_`)
7. Replace `your_github_token_here` in config

**Example:**
```json
"GITHUB_PERSONAL_ACCESS_TOKEN": "ghp_abc123xyz789..."
```

### If you DON'T want GitHub:

Remove the entire GitHub section:

```json
{
  "mcpServers": {
    "postgres": { ... },
    "git": { ... },
    "memory": { ... }
  }
}
```

---

## Step 7: Save the File

1. Press `Ctrl + S` to save
2. Close the file

---

## Step 8: Verify Prerequisites

### Check Node.js is installed:
```bash
node --version
npm --version
```

**If not installed:**
- Download from: https://nodejs.org/
- Install LTS version
- Restart Command Prompt

### Check PostgreSQL is running:
```bash
psql -U postgres -d erp_crm
```

**If error:**
- Start PostgreSQL service
- Or start Docker container if using Docker

---

## Step 9: Restart VS Code

1. Close **ALL** VS Code windows
2. Wait 10 seconds
3. Open VS Code
4. Open your project folder

---

## Step 10: Verify MCP Servers

### In Amazon Q Chat:

1. Open Amazon Q panel (click Q icon in sidebar)
2. Type `@` and press space
3. You should see:
   - `@postgres`
   - `@git`
   - `@memory`
   - `@github` (if configured)

---

## Step 11: Test Each MCP Server

### Test Postgres:
```
@postgres Show me all tables in the database
```

**Expected:** List of tables (contacts, leads, orders, etc.)

### Test Git:
```
@git Show me the current branch
```

**Expected:** Current branch name (e.g., main, master)

### Test Memory:
```
@memory Remember: We use contactsApi pattern for all API calls
```

**Expected:** Confirmation message

### Test GitHub (if configured):
```
@github List my repositories
```

**Expected:** List of your GitHub repositories

---

## Troubleshooting

### MCP servers don't appear after restart:

**1. Check file location:**
```
C:\Users\mydea\AppData\Roaming\Code\User\globalStorage\amazonwebservices.amazon-q\mcp_config.json
```

**2. Check file name:**
- Must be: `mcp_config.json`
- NOT: `mcp_config.json.txt`

**To check:**
- Open folder
- View → Show → File name extensions
- Verify no `.txt` at the end

**3. Validate JSON syntax:**
- Go to: https://jsonlint.com/
- Paste your config
- Click `Validate JSON`
- Fix any errors shown

**4. Check paths use forward slashes:**
```json
✅ "c:/Users/mydea/Downloads/erp-crm-saas"
❌ "c:\Users\mydea\Downloads\erp-crm-saas"
```

**5. Restart VS Code properly:**
- Close ALL VS Code windows (check taskbar)
- Wait 10 seconds
- Open VS Code fresh

---

### Postgres MCP not working:

**1. Check PostgreSQL is running:**
```bash
# Windows
services.msc
# Find PostgreSQL service
# Status should be "Running"
```

**2. Test connection manually:**
```bash
psql -U postgres -d erp_crm
```

**3. Check connection string:**
```json
"postgresql://USERNAME:PASSWORD@localhost:5432/DATABASE"
```

**4. Common issues:**
- Wrong password
- Database doesn't exist
- PostgreSQL not running
- Wrong port (default is 5432)

---

### Git MCP not working:

**1. Check repository path exists:**
```bash
dir "c:\Users\mydea\Downloads\erp-crm-saas"
```

**2. Check it's a Git repository:**
```bash
cd c:\Users\mydea\Downloads\erp-crm-saas
git status
```

**3. Use forward slashes in config:**
```json
"c:/Users/mydea/Downloads/erp-crm-saas"
```

---

### GitHub MCP not working:

**1. Check token is valid:**
- Go to: https://github.com/settings/tokens
- Verify token exists and not expired

**2. Check token has correct scopes:**
- `repo` ✅
- `read:org` ✅

**3. Check token in config:**
```json
"GITHUB_PERSONAL_ACCESS_TOKEN": "ghp_..."
```
- Must start with `ghp_`
- No quotes inside the value
- No extra spaces

---

## Minimal Configuration (If Issues Persist)

Start with just Git and Memory:

```json
{
  "mcpServers": {
    "git": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-git",
        "--repository",
        "c:/Users/mydea/Downloads/erp-crm-saas"
      ]
    },
    "memory": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-memory"
      ]
    }
  }
}
```

Once these work, add Postgres and GitHub one by one.

---

## Usage Examples

### With Postgres MCP:

```
@postgres Show me the schema of the contacts table
@postgres How many contacts are in the database?
@postgres Show me all leads with status 'new'
@postgres What columns does the orders table have?
```

### With Git MCP:

```
@git Show me recent commits
@git What files have changed?
@git Show me the current branch
@git List all branches
```

### With Memory MCP:

```
@memory Remember: API base URL is http://localhost:8080/api/v1
@memory What is the API base URL?
@memory Remember: We use async/await for all API calls
```

### With GitHub MCP:

```
@github List my repositories
@github Show open issues in this repository
@github Create an issue titled "Bug in contacts page"
```

---

## Benefits for Your Project

### Postgres MCP:
- ✅ Query database directly from chat
- ✅ Verify API is saving data correctly
- ✅ Check table schemas
- ✅ Debug data issues

### Git MCP:
- ✅ Check git status without terminal
- ✅ View recent commits
- ✅ See changed files
- ✅ Create branches

### Memory MCP:
- ✅ Remember project patterns
- ✅ Store API conventions
- ✅ Keep track of decisions

### GitHub MCP:
- ✅ Create issues from chat
- ✅ List repositories
- ✅ Check PRs and issues

---

## Final Checklist

Before asking for help, verify:

- [ ] File exists at: `%APPDATA%\Code\User\globalStorage\amazonwebservices.amazon-q\mcp_config.json`
- [ ] File named exactly: `mcp_config.json` (no .txt)
- [ ] JSON syntax is valid (test at jsonlint.com)
- [ ] Paths use forward slashes `/`
- [ ] PostgreSQL is running (if using postgres MCP)
- [ ] Node.js is installed (`node --version` works)
- [ ] VS Code fully restarted (all windows closed)
- [ ] Type `@` in Amazon Q chat shows MCP servers

---

## Success!

If you see `@postgres`, `@git`, `@memory` when you type `@` in Amazon Q chat, you're done!

You can now use these MCP servers to interact with your database, Git repository, and more directly from Amazon Q.

---

## Need Help?

If MCP servers still don't work after following all steps:

1. Share your `mcp_config.json` content (remove sensitive tokens)
2. Share error messages from VS Code Developer Tools:
   - Help → Toggle Developer Tools
   - Console tab
   - Look for MCP-related errors
3. Verify Node.js version: `node --version` (should be v18 or higher)
