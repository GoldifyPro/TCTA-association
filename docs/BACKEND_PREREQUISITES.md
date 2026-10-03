# Backend Sprint - Prerequisites Checklist

**Start Date:** Tonight (in shaa ALLAH)
**Duration:** 5 days
**Review this before we begin**

---

## ✅ What You Need to Provide (CRITICAL)

### 1. Stripe Account
- [ ] Create Stripe account (stripe.com)
- [ ] Get **Publishable Key** (starts with pk_test_)
- [ ] Get **Secret Key** (starts with sk_test_)
- [ ] Setup **Webhook Endpoint** (we'll give you URL)
- [ ] Get **Webhook Signing Secret**

**Why:** Needed for payment processing and certificate trigger

---

### 2. Email Configuration (Pick ONE)

#### Option A: Gmail SMTP
- [ ] Enable 2FA on Gmail
- [ ] Generate **App Password** (16 chars)
- [ ] Email: your-gmail@gmail.com
- [ ] App Password: xxxxx xxxxx xxxxx xxxxx

#### Option B: SendGrid
- [ ] Create SendGrid account (sendgrid.com)
- [ ] Get **API Key**
- [ ] Verify **Sender Email**

#### Option C: Other (Mailgun, AWS SES, etc.)
- [ ] Provide credentials

**Why:** Needed to send certificate PDFs to members

---

### 3. Server/Hosting (Pick ONE)

#### Option A: DigitalOcean
- [ ] Create account
- [ ] Create **App Platform** or **Droplet**
- [ ] Database: PostgreSQL
- [ ] Provide: App credentials

#### Option B: AWS
- [ ] Create account
- [ ] Setup **EC2** instance (or use Elastic Beanstalk)
- [ ] Setup **RDS** for PostgreSQL
- [ ] Provide: Access credentials

#### Option C: Heroku
- [ ] Create account
- [ ] Create **Postgres add-on**
- [ ] Provide: App name

#### Option D: On-premises/Your Server
- [ ] Provide: Server IP, SSH credentials
- [ ] PostgreSQL installed: YES/NO

#### Option E: Local Development Only (for now)
- [ ] Docker + Docker Compose installed locally
- [ ] Will deploy later

**Why:** Production deployment of Django + Celery + PostgreSQL

---

### 4. Certificate Template Design

- [ ] **Membership Certificate** design (PDF or image)
  - Include: TCTA logo, member name, date, ID
  - Provide: Design file or describe what you want

- [ ] **Certificate of Clearance** design (PDF or image)
  - Include: Similar to membership
  - Provide: Design file or describe what you want

**Why:** We'll code this as HTML template for auto-generation

---

### 5. External Data Sources (Optional for 5-day MVP)

- [ ] **Auction data API** (if external source exists)
  - Provide: API endpoint, auth credentials

- [ ] **Market bulletins** source (RSS feed, API, etc.)
  - Provide: Feed URL or API endpoint

**Why:** Needed for automatic data pipeline (Celery tasks)

---

### 6. Business Logic Details

**Auction Settings:**
- [ ] How long do auctions run? (hours/days)
- [ ] Minimum bid increment? (e.g., 10%)
- [ ] Can same trader bid multiple times? (YES/NO)

**Payment Settings:**
- [ ] Membership fee amount: $___
- [ ] Annual fee amount: $___
- [ ] When are certs issued? (immediately/24hrs)
- [ ] Certificate expiry? (1 year/never)

**Trader Management:**
- [ ] Manual approval needed? (YES/NO)
- [ ] Auto-approve on payment? (YES/NO)
- [ ] Verification documents required? (YES/NO)

---

## 📝 Credentials Storage

**Create a file:** `credentials.txt` (DON'T commit to Git!)

```
=== STRIPE ===
Publishable Key: pk_test_xxxxx
Secret Key: sk_test_xxxxx
Webhook Secret: whsec_xxxxx

=== EMAIL ===
Provider: [Gmail/SendGrid/Other]
Email: your-email@example.com
Password/API Key: xxxxx

=== DATABASE ===
Host: [local/remote]
User: postgres
Password: xxxxx
Database: tcta_db

=== SERVER ===
Type: [DigitalOcean/AWS/Heroku/Other]
Credentials: xxxxx

=== CERTIFICATE ===
Membership design: [file path or description]
Clearance design: [file path or description]
```

---

## 🖥️ System Requirements (Local)

### Minimum
- [ ] 4GB RAM
- [ ] 10GB free disk
- [ ] Modern OS (Windows/Mac/Linux)

### Required Software
- [ ] Python 3.10+ (check: `python --version`)
- [ ] Git (check: `git --version`)
- [ ] Docker (check: `docker --version`)
- [ ] Docker Compose (check: `docker compose --version`)

### Verify Setup
```bash
# Run these commands to verify:
python --version          # Should be 3.10 or higher
pip --version             # Should exist
git --version             # Should be 2.x or higher
docker --version          # Should be 20.x or higher
docker compose --version  # Should be 2.x or higher
```

**If any fail:** Let me know, I'll help you install

---

## 📂 Directory Setup (for tonight)

Create this folder structure:

```
C:\Projects\                          (or your location)
│
├── tcta-backend/                     (we'll create this)
│   ├── manage.py
│   ├── requirements.txt
│   ├── docker-compose.yml
│   └── ... (rest of code)
│
└── tcta-frontend/                    (existing - we'll connect)
    ├── src/
    ├── package.json
    └── vite.config.ts
```

---

## 🚀 How Tonight Will Go

### Before I Start Coding
1. You provide credentials from above checklist
2. You confirm certificate design
3. You confirm business logic details
4. I create `.env` file locally

### Day 1 (Tonight)
1. Clone backend repo (or init new)
2. Setup Django + models
3. Test locally with Docker
4. Push to Git

### Days 2-5
1. Build endpoints
2. Integrate payments
3. Test thoroughly
4. Deploy

---

## ⚠️ If You Can't Provide Everything

**No worries!** Here's what we can proceed with:

**MUST HAVE:**
- [ ] Server/hosting choice (or use local for now)
- [ ] Stripe test keys

**NICE TO HAVE (can add later):**
- [ ] Certificate design (can use placeholder)
- [ ] Email credentials (can test with console)
- [ ] External data APIs (skip in MVP, add Phase 2)

---

## 📋 Final Checklist Before 11 PM Tonight

- [ ] Read BACKEND_PLAN.md ✍️
- [ ] Gather credentials from this list
- [ ] Test your internet connection (stable?)
- [ ] Have Docker installed
- [ ] Have Python 3.10+ installed
- [ ] Have Git installed
- [ ] Clear calendar for 5 days (30-40 hours focused work)
- [ ] Ready to start sharp? 🚀

---

## 🎬 To Begin Tonight

Reply with:
1. **All credentials** (or "will provide tomorrow")
2. **Confirmation** you've read the plan
3. **Any questions** before we start
4. **Tonight's start time** (e.g., 9 PM)

**Then we begin: in shaa ALLAH** 🙏

---

**Questions? Ask now before we start coding!**

Once you confirm everything, we lock in and build for 5 days straight.

