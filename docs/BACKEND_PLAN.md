# TCTA Backend - 5-Day Sprint Plan

**Status:** Ready for Review
**Target:** Production-ready Django + DRF API
**Timeline:** 5 days (30-40 hours of focused work)
**Start:** Tonight (in shaa ALLAH)

---

## 📋 Executive Summary

Build complete Django REST Framework backend for TCTA membership system:
- ✅ 8 database models with relationships
- ✅ 30+ REST API endpoints
- ✅ Payment processing (Stripe)
- ✅ Certificate generation (automatic)
- ✅ Role-based access control
- ✅ Celery tasks for data pipeline
- ✅ Docker + production deployment
- ✅ 60-70% test coverage
- ✅ API documentation

---

## 🏗️ Backend Architecture

```
Frontend (React)
    ↓ (HTTP/JSON)
    ↓
Django REST Framework API (Port 8000)
    ├── Authentication (JWT/Token)
    ├── Role-based Permissions (Admin, Member, Trader)
    ├── Data Validation (Serializers)
    └── Business Logic (Services)
    ↓
PostgreSQL Database
    ├── Users (Auth, Roles)
    ├── Traders (Profile, Status)
    ├── Auctions (Bidding)
    ├── Certificates (Generation)
    ├── Unions (Management)
    ├── Payments (Stripe)
    ├── News/Bulletins
    └── Claims
    ↓
External Services
    ├── Stripe (Payments)
    ├── Email (Certificates)
    ├── External Auction API (Data pipeline)
    └── Market Data API (Bulletins)
    ↓
Celery (Background Tasks)
    ├── Generate certificates
    ├── Collect auction data
    ├── Collect market bulletins
    └── Send notifications
```

---

## 📁 Project Structure

```
tcta-backend/
│
├── manage.py
├── requirements.txt                 # Python dependencies
├── .env.example                     # Environment variables template
├── .gitignore
│
├── docker-compose.yml               # Local dev environment
├── Dockerfile                       # Production image
│
├── config/                          # Django settings
│   ├── __init__.py
│   ├── settings/
│   │   ├── base.py                 # Common settings
│   │   ├── development.py          # Dev-only
│   │   └── production.py           # Prod-only
│   ├── urls.py                     # Main URL router
│   ├── wsgi.py
│   └── celery.py                   # Celery config
│
├── apps/                            # Django apps (features)
│   │
│   ├── auth/                        # User authentication
│   │   ├── models.py               # User model
│   │   ├── serializers.py          # Request/response schemas
│   │   ├── views.py                # Login, register, password reset
│   │   ├── permissions.py          # Role checks
│   │   ├── urls.py                 # /auth routes
│   │   └── tests.py
│   │
│   ├── traders/                     # Trader management
│   │   ├── models.py               # Trader model
│   │   ├── serializers.py
│   │   ├── views.py                # Trader CRUD + export
│   │   ├── filters.py              # Search/filter logic
│   │   ├── urls.py                 # /traders routes
│   │   └── tests.py
│   │
│   ├── auctions/                    # Auction system
│   │   ├── models.py               # Auction, Bid models
│   │   ├── serializers.py
│   │   ├── views.py                # List, detail, bid
│   │   ├── services.py             # Bidding logic
│   │   ├── urls.py                 # /auctions routes
│   │   └── tests.py
│   │
│   ├── certificates/                # Certificate generation
│   │   ├── models.py               # Certificate model (2 types)
│   │   ├── serializers.py
│   │   ├── views.py                # List, download
│   │   ├── services.py             # PDF generation
│   │   ├── tasks.py                # Celery: generate_certificate()
│   │   ├── templates/
│   │   │   └── certificate.html    # Certificate template
│   │   ├── urls.py                 # /certificates routes
│   │   └── tests.py
│   │
│   ├── unions/                      # Cooperative unions
│   │   ├── models.py               # Union model
│   │   ├── serializers.py
│   │   ├── views.py                # CRUD
│   │   ├── urls.py                 # /unions routes
│   │   └── tests.py
│   │
│   ├── payments/                    # Payment processing
│   │   ├── models.py               # Transaction model
│   │   ├── serializers.py
│   │   ├── views.py                # Payment endpoints, webhook
│   │   ├── services.py             # Stripe integration
│   │   ├── tasks.py                # Celery: trigger certificate
│   │   ├── urls.py                 # /payments routes
│   │   └── tests.py
│   │
│   ├── statistics/                  # Dashboard metrics
│   │   ├── models.py               # Cached metrics
│   │   ├── serializers.py
│   │   ├── views.py                # Get stats by type
│   │   ├── services.py             # Aggregation logic
│   │   ├── tasks.py                # Celery: refresh_stats()
│   │   ├── urls.py                 # /statistics routes
│   │   └── tests.py
│   │
│   ├── bulletins/                   # News & market bulletins
│   │   ├── models.py               # Bulletin model
│   │   ├── serializers.py
│   │   ├── views.py                # List, create
│   │   ├── tasks.py                # Celery: collect_bulletins()
│   │   ├── urls.py                 # /bulletins routes
│   │   └── tests.py
│   │
│   └── claims/                      # Member claims
│       ├── models.py               # Claim model
│       ├── serializers.py
│       ├── views.py                # CRUD
│       ├── urls.py                 # /claims routes
│       └── tests.py
│
├── tests/                           # Integration & E2E tests
│   ├── conftest.py                 # Pytest fixtures
│   ├── test_auth_flow.py           # Login → register flow
│   ├── test_payment_flow.py        # Payment → certificate
│   ├── test_auction_flow.py        # Bidding flow
│   └── test_permissions.py         # Role-based access
│
├── docs/                            # Documentation
│   ├── API.md                       # Full API reference
│   ├── SETUP.md                     # Local development setup
│   ├── DEPLOYMENT.md                # Production deployment
│   ├── TESTING.md                   # Testing guide
│   └── ARCHITECTURE.md              # System design
│
└── .github/workflows/
    └── ci.yml                       # GitHub Actions CI/CD
```

---

## 🗄️ Database Models (8 Total)

### 1. User Model (extends Django User)
```python
class User(AbstractUser):
    ROLE_CHOICES = [
        ('ADMIN', 'Administrator'),
        ('MEMBER', 'Member/Trader'),
    ]
    
    role = CharField(choices=ROLE_CHOICES)
    phone = CharField()
    is_active = BooleanField(default=True)
    created_at = DateTimeField(auto_now_add=True)
```

### 2. Trader Model
```python
class Trader(Model):
    user = OneToOneField(User)
    business_name = CharField()
    member_id = CharField(unique=True)
    contact_person = CharField()
    business_email = EmailField()
    business_phone = CharField()
    location = CharField()
    
    status = CharField(choices=[('ACTIVE', 'Active'), ('PENDING', 'Pending')])
    join_date = DateField()
    
    membership_cert_issued = BooleanField(default=False)
    clearance_cert_issued = BooleanField(default=False)
```

### 3. Auction Model
```python
class Auction(Model):
    association = ForeignKey(Union)
    product = CharField()
    quantity = DecimalField()
    starting_price = DecimalField()
    current_bid = DecimalField()
    
    status = CharField(choices=[('ONGOING', '...'), ('CLOSED', '...'), ('HISTORY', '...')])
    created_at = DateTimeField()
    starts_at = DateTimeField()
    ends_at = DateTimeField()
    
    created_by = ForeignKey(User)  # Admin
    external_id = CharField(null=True)  # From external API
```

### 4. Bid Model
```python
class Bid(Model):
    auction = ForeignKey(Auction)
    trader = ForeignKey(Trader)
    amount = DecimalField()
    placed_at = DateTimeField(auto_now_add=True)
```

### 5. Certificate Model
```python
class Certificate(Model):
    TYPE_CHOICES = [
        ('MEMBERSHIP', 'Membership Certificate'),
        ('CLEARANCE', 'Certificate of Clearance'),
    ]
    
    trader = ForeignKey(Trader)
    certificate_type = CharField(choices=TYPE_CHOICES)
    
    certificate_file = FileField(upload_to='certificates/%Y/%m/')
    is_issued = BooleanField(default=False)
    issued_date = DateField(auto_now_add=True)
    
    created_at = DateTimeField(auto_now_add=True)
```

### 6. Union Model
```python
class Union(Model):
    name = CharField()
    location = CharField()
    members_count = IntegerField()
    logo = ImageField(upload_to='logos/')
    
    created_at = DateTimeField(auto_now_add=True)
```

### 7. Transaction Model
```python
class Transaction(Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('SUCCESS', 'Success'),
        ('FAILED', 'Failed'),
    ]
    
    trader = ForeignKey(Trader)
    amount = DecimalField()
    transaction_type = CharField()  # 'MEMBERSHIP', 'ANNUAL_FEE'
    
    stripe_payment_id = CharField()
    status = CharField(choices=STATUS_CHOICES)
    
    created_at = DateTimeField(auto_now_add=True)
    completed_at = DateTimeField(null=True)
```

### 8. Bulletin Model
```python
class Bulletin(Model):
    title = CharField()
    content = TextField()
    bulletin_type = CharField()  # 'NEWS', 'MARKET_UPDATE', 'ANNOUNCEMENT'
    
    created_by = ForeignKey(User)  # Admin or system
    source = CharField(null=True)  # External source
    
    created_at = DateTimeField(auto_now_add=True)
    updated_at = DateTimeField(auto_now=True)
```

---

## 🔌 API Endpoints (30+)

### Authentication (5 endpoints)
```
POST   /api/auth/register/           - Register new trader
POST   /api/auth/login/              - Login (returns token)
POST   /api/auth/logout/             - Logout
POST   /api/auth/refresh-token/      - Refresh JWT
POST   /api/auth/password-reset/     - Request password reset
```

### Traders (6 endpoints)
```
GET    /api/traders/                 - List all traders (admin only)
POST   /api/traders/                 - Create trader (admin only)
GET    /api/traders/{id}/            - Get trader detail
PUT    /api/traders/{id}/            - Update trader (admin)
DELETE /api/traders/{id}/            - Delete trader (admin)
GET    /api/traders/export/          - Export to CSV/Excel
```

### Auctions (8 endpoints)
```
GET    /api/auctions/                - List all auctions
GET    /api/auctions/ongoing/        - List ongoing
GET    /api/auctions/upcoming/       - List upcoming
GET    /api/auctions/history/        - List closed
GET    /api/auctions/{id}/           - Get auction detail
POST   /api/auctions/{id}/bid/       - Place bid
GET    /api/auctions/{id}/bids/      - Get all bids
POST   /api/auctions/                - Create auction (admin only)
```

### Certificates (4 endpoints)
```
GET    /api/certificates/            - List my certificates
GET    /api/certificates/{id}/       - Get certificate detail
GET    /api/certificates/{id}/download/ - Download PDF
POST   /api/certificates/            - Trigger regenerate (admin)
```

### Unions (4 endpoints)
```
GET    /api/unions/                  - List all unions
GET    /api/unions/{id}/             - Get union detail
POST   /api/unions/                  - Create union (admin)
PUT    /api/unions/{id}/             - Update union (admin)
```

### Payments (3 endpoints)
```
POST   /api/payments/create/         - Initiate payment
GET    /api/payments/                - List my payments
POST   /api/payments/webhook/        - Stripe webhook (secret)
```

### Statistics (2 endpoints)
```
GET    /api/statistics/dashboard/    - Get dashboard metrics
GET    /api/statistics/{type}/       - Get specific metric (MARKET_SHARE, TRENDS, etc)
```

### Bulletins (2 endpoints)
```
GET    /api/bulletins/               - List all bulletins
POST   /api/bulletins/               - Create bulletin (admin)
```

### Claims (Not in 5-day MVP, Phase 2)
```
GET    /api/claims/
POST   /api/claims/
```

---

## 📦 Dependencies

### Core Django
```
Django==4.2.0
djangorestframework==3.14.0
django-cors-headers==4.0.0
python-decouple==3.8
```

### Database
```
psycopg2-binary==2.9.6              # PostgreSQL
django-extensions==3.2.3
```

### Authentication
```
djangorestframework-simplejwt==5.2.2
django-filter==23.1
```

### Payments
```
stripe==5.1.1
```

### Certificate Generation
```
weasyprint==59.0
Pillow==9.5.0
```

### Background Tasks
```
celery==5.2.7
redis==4.5.4
```

### Testing
```
pytest==7.3.1
pytest-django==4.5.2
pytest-cov==4.0.1
factory-boy==3.2.1
```

### Development
```
black==23.3.0
flake8==6.0.0
isort==5.12.0
django-debug-toolbar==4.0.0
```

### Production
```
gunicorn==20.1.0
whitenoise==6.4.0
python-dotenv==1.0.0
```

---

## 🎯 5-Day Sprint Breakdown

### DAY 1: Foundation (6-8 hours)
**Goal:** Database schema complete

- [ ] Create Django project with proper settings structure
- [ ] Setup PostgreSQL (local + Docker)
- [ ] Create all 8 models with relationships
- [ ] Run migrations
- [ ] Setup Django admin customization
- [ ] Create model tests

**Deliverables:**
- ✅ `config/` with base, dev, prod settings
- ✅ All models in `apps/*/models.py`
- ✅ Database migrations
- ✅ Basic model tests (test_models.py)

**Time allocation:**
- Project setup: 1 hour
- Models + relationships: 3 hours
- Migrations + testing: 2 hours
- Documentation: 1 hour

---

### DAY 2: Authentication & Core APIs (6-8 hours)
**Goal:** Users can log in, traders can manage profiles

- [ ] Setup authentication (JWT + token)
- [ ] Create User serializers
- [ ] Implement auth endpoints (register, login, refresh)
- [ ] Create Trader serializers
- [ ] Implement Trader CRUD endpoints
- [ ] Setup permissions (IsAdmin, IsMember, IsTrader)
- [ ] Add filtering/search for traders

**Deliverables:**
- ✅ `/api/auth/*` endpoints working
- ✅ `/api/traders/*` endpoints working
- ✅ Token-based auth working
- ✅ Permission classes implemented
- ✅ API tests for auth + traders

**Time allocation:**
- Auth setup: 2 hours
- Trader endpoints: 2 hours
- Permissions: 1 hour
- Testing: 2 hours
- Documentation: 1 hour

---

### DAY 3: Business Logic - Auctions & Payments (8-10 hours)
**Goal:** Auctions work, payments trigger certificates

- [ ] Create Auction + Bid models
- [ ] Implement auction endpoints (list, detail, bid)
- [ ] Implement auction status logic (ongoing/upcoming/history)
- [ ] Create Payment + Transaction models
- [ ] Setup Stripe integration (client secret, webhook)
- [ ] Create payment endpoints
- [ ] Create Celery task: trigger certificate on payment success
- [ ] Create Certificate model + serializers
- [ ] Create certificate endpoints (list, download)
- [ ] Setup WeasyPrint certificate generation

**Deliverables:**
- ✅ `/api/auctions/*` endpoints working
- ✅ Bidding logic implemented
- ✅ `/api/payments/*` endpoints working
- ✅ Stripe webhook receiving payments
- ✅ Certificates auto-generating on payment
- ✅ Certificate download working
- ✅ Integration tests for payment flow

**Time allocation:**
- Auction logic: 2 hours
- Payment setup: 2 hours
- Certificate generation: 2 hours
- Celery tasks: 1 hour
- Testing: 2 hours
- Documentation: 1 hour

---

### DAY 4: Remaining Features & Testing (7-8 hours)
**Goal:** All endpoints working, comprehensive testing

- [ ] Create Union model + endpoints
- [ ] Create Statistics aggregation logic
- [ ] Create Bulletin model + endpoints
- [ ] Setup data pipeline: Celery task for collecting external auctions
- [ ] Setup data pipeline: Celery task for collecting bulletins
- [ ] Create comprehensive tests (60-70% coverage)
- [ ] Performance optimization
- [ ] Error handling + validation

**Deliverables:**
- ✅ `/api/unions/*` endpoints working
- ✅ `/api/statistics/*` endpoints working
- ✅ `/api/bulletins/*` endpoints working
- ✅ Celery tasks scheduled and working
- ✅ 60-70% test coverage achieved
- ✅ All tests passing

**Time allocation:**
- Union + Statistics + Bulletins: 2 hours
- Data pipeline tasks: 2 hours
- Testing: 2 hours
- Error handling: 1 hour
- Documentation: 1 hour

---

### DAY 5: Deployment & Polish (6-8 hours)
**Goal:** Production-ready deployment

- [ ] Create Dockerfile
- [ ] Create docker-compose.yml (dev environment)
- [ ] Setup environment variables (.env template)
- [ ] Configure production settings
- [ ] Setup static files + media storage
- [ ] Setup error logging
- [ ] Create deployment guide
- [ ] Security audit checklist
- [ ] Create API documentation
- [ ] Final bug fixes + optimizations

**Deliverables:**
- ✅ Docker setup complete
- ✅ Production settings configured
- ✅ Deployment guide written
- ✅ API documentation complete
- ✅ CI/CD pipeline ready
- ✅ System deployable to production

**Time allocation:**
- Docker setup: 1.5 hours
- Production config: 1.5 hours
- Documentation: 2 hours
- Testing + bug fixes: 1.5 hours
- Security audit: 1 hour

---

## 📋 Prerequisites - You Need to Provide

### Credentials & API Keys
- [ ] **Stripe Account** (test keys + webhook secret)
- [ ] **Email Service** (Gmail SMTP or SendGrid)
- [ ] **Server/Hosting** (AWS, DigitalOcean, Heroku, or on-prem)

### Design & Specifications
- [ ] **Certificate Template** (approved design from TCTA)
- [ ] **External Data Sources** (auction API, bulletin feeds)
- [ ] **Business Rules** (auction duration, bid increments, etc.)

### Infrastructure
- [ ] **PostgreSQL** (local + production)
- [ ] **Redis** (for Celery)
- [ ] **Domain** (if hosting on own server)

### Frontend Integration
- [ ] **Frontend Git Repo** (to test API integration)
- [ ] **Deployment Server** (where backend will run)

---

## 🛠️ Tools You'll Need

**Local Development:**
- Docker + Docker Compose
- Git
- Terminal/CMD
- Code editor (VS Code recommended)

**Optional but helpful:**
- Postman/Insomnia (test API endpoints)
- pgAdmin (PostgreSQL GUI)
- Redis Commander (Celery queue monitoring)

---

## 📊 Testing Strategy

### Unit Tests (30%)
- Model validation
- Serializer validation
- Service logic (payments, certificates)
- Permissions

### Integration Tests (25%)
- Auth flow (register → login)
- Payment flow (create payment → webhook → certificate)
- Auction flow (list → bid → close)
- Permission checks

### API Tests (15%)
- All endpoints respond correctly
- Correct status codes
- Response formats match frontend expectations

### Manual Testing (20%)
- Frontend integration
- Stripe test payments
- Email delivery
- Celery tasks executing

### Coverage Target: **60-70%**

---

## 🚀 Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Stripe keys setup
- [ ] Email configuration tested
- [ ] Database migrations tested

### Deployment
- [ ] Docker image built
- [ ] Database initialized on production
- [ ] Migrations run on production
- [ ] Static files collected
- [ ] Celery workers started
- [ ] Nginx/reverse proxy configured

### Post-Deployment
- [ ] Test endpoints from production
- [ ] Monitor error logs
- [ ] Test payment flow with test card
- [ ] Verify email delivery
- [ ] Check Celery tasks running

---

## 📚 Documentation to Create

1. **API.md** - All endpoints with examples
2. **SETUP.md** - Local development setup
3. **DEPLOYMENT.md** - Production deployment
4. **TESTING.md** - Running tests
5. **ARCHITECTURE.md** - System design

---

## ⚠️ Known Constraints

1. **No Claims feature** in 5-day sprint (Phase 2)
2. **Limited statistics** (MVP only, no ML-based predictions)
3. **Test coverage 60-70%** (not 80%)
4. **Basic error handling** (can be enhanced later)
5. **Single server deployment** (no Kubernetes)

---

## ✅ Success Criteria

Backend is "production-ready" when:

- ✅ All 30+ endpoints working
- ✅ Auth system secure (JWT, role-based)
- ✅ Payments processing correctly
- ✅ Certificates generating automatically
- ✅ 60-70% test coverage
- ✅ Deployable via Docker
- ✅ API documented
- ✅ Frontend integrates without issues
- ✅ Error logging configured
- ✅ Security checklist passed

---

## 🎬 Next Steps (After Plan Approval)

1. **Approve this plan** ✍️
2. **Provide credentials** (Stripe, Email, Server)
3. **Approve certificate design** (template)
4. **Start Day 1 sprint** 🚀

---

**Questions before we start?**

Once you confirm this plan, we begin tonight in shaa ALLAH.

