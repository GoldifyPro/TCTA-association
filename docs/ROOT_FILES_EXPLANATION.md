# Root Directory Files - What to Keep and Why

**Status:** Needs Cleanup
**Last Updated:** October 3, 2026

---

## 📋 Files at Root Level - Classification

### ✅ **KEEP - Essential Project Files**

| File | Reason | Location |
|------|--------|----------|
| `.mise.toml` | Toolchain version management (Node 22, pnpm 10.34.3) - affects both frontend & backend development | Keep at root |
| `.gitignore` | Git configuration - applies to entire project | Keep at root |
| `.gitattributes` | Git file handling - applies to entire project | Keep at root |
| `AGENTS.md` | Project metadata and description | Keep at root |
| `CLAUDE.md` | User instructions for Claude Code | Keep at root |
| `.figma/` | Figma integration for design system | Keep at root |

### ⚠️ **MOVE to /frontend/ - Duplicate Frontend Files**

| File | Current | Should Be | Reason |
|------|---------|-----------|--------|
| `index.html` | Root | `frontend/index.html` | Vite HTML shell for React |
| `package.json` | Root | `frontend/package.json` | Frontend dependencies |
| `package-lock.json` | Root | `frontend/package-lock.json` | Frontend lock file |
| `pnpm-lock.yaml` | Root | `frontend/pnpm-lock.yaml` | Frontend lock file |
| `tsconfig.json` | Root | `frontend/tsconfig.json` | TypeScript config for React |
| `vite.config.ts` | Root | `frontend/vite.config.ts` | Vite build config for React |
| `vitest.config.ts` | Root | `frontend/vitest.config.ts` | Test runner config |
| `TESTING.md` | Root | `frontend/TESTING.md` | Frontend testing guide |

### 🗑️ **DELETE - Old/Outdated Documentation**

| File | Reason |
|------|--------|
| `PHASE_3_SHARED_COMPONENTS.md` | Old planning docs from Phase 1 work - now in `PHASE_1_SUMMARY.md` |
| `PHASE_4_SECTION_COMPONENTS.md` | Old planning docs from Phase 1 work |
| `PHASE_5_COMPLETE_REFACTORING.md` | Old planning docs from Phase 1 work |
| `ARCHITECTURE_MASTER_PLAN.md` | Old/superseded by current backend architecture |
| `ARCHITECTURE_REFACTOR.md` | Old/superseded by current backend architecture |

### 📁 **MOVE to /backend/media/ - Asset Images**

| File | Current | Should Be | Reason |
|------|---------|-----------|--------|
| `cahsnuts_image1.webp` | Root | `backend/media/` | Backend asset - uploaded for use |
| `cahsnuts_image3.jpg` | Root | `backend/media/` | Backend asset |
| `cashenuts_image4.webp` | Root | `backend/media/` | Backend asset |

---

## 📚 Current Documentation - What to Keep

### ✅ **KEEP These Documentation Files**

1. **BACKEND_PLAN.md** → Current 5-day sprint planning
2. **BACKEND_PREREQUISITES.md** → Current setup requirements
3. **PROJECT_STRUCTURE.md** → Current project overview (NEW)
4. **AGENTS.md** → Project metadata
5. **CLAUDE.md** → User instructions

---

## 🎯 Final Root Structure (After Cleanup)

```
korosho/
│
├── 📁 frontend/                    # React application
│   ├── src/
│   ├── index.html                  ⬅️ MOVE HERE
│   ├── package.json                ⬅️ MOVE HERE
│   ├── package-lock.json           ⬅️ MOVE HERE
│   ├── pnpm-lock.yaml              ⬅️ MOVE HERE
│   ├── tsconfig.json               ⬅️ MOVE HERE
│   ├── vite.config.ts              ⬅️ MOVE HERE
│   ├── vitest.config.ts            ⬅️ MOVE HERE
│   └── TESTING.md                  ⬅️ MOVE HERE
│
├── 📁 backend/                     # Django application
│   ├── apps/
│   ├── config/
│   ├── media/
│   │   ├── cahsnuts_image1.webp    ⬅️ MOVE HERE
│   │   ├── cahsnuts_image3.jpg     ⬅️ MOVE HERE
│   │   └── cashenuts_image4.webp   ⬅️ MOVE HERE
│   ├── manage.py
│   ├── requirements.txt
│   ├── docker-compose.yml
│   ├── Dockerfile
│   └── .env.example
│
├── 📁 .figma/                      # Keep - Figma integration
│
├── 📄 .gitignore                   # Keep - Git config
├── 📄 .gitattributes               # Keep - Git config
├── 📄 .mise.toml                   # Keep - Toolchain versions
│
├── 📄 AGENTS.md                    # Keep - Project metadata
├── 📄 CLAUDE.md                    # Keep - User instructions
├── 📄 BACKEND_PLAN.md              # Keep - Current sprint
├── 📄 BACKEND_PREREQUISITES.md     # Keep - Current setup
├── 📄 PROJECT_STRUCTURE.md         # Keep - New overview
│
└── ❌ DELETE OLD FILES:
    ├── PHASE_3_SHARED_COMPONENTS.md
    ├── PHASE_4_SECTION_COMPONENTS.md
    ├── PHASE_5_COMPLETE_REFACTORING.md
    ├── ARCHITECTURE_MASTER_PLAN.md
    └── ARCHITECTURE_REFACTOR.md
```

---

## 📊 Summary

### Files to Move (8 files → frontend/)
```bash
index.html
package.json
package-lock.json
pnpm-lock.yaml
tsconfig.json
vite.config.ts
vitest.config.ts
TESTING.md
```

### Files to Move (3 files → backend/media/)
```bash
cahsnuts_image1.webp
cahsnuts_image3.jpg
cashenuts_image4.webp
```

### Files to Delete (5 files)
```bash
PHASE_3_SHARED_COMPONENTS.md
PHASE_4_SECTION_COMPONENTS.md
PHASE_5_COMPLETE_REFACTORING.md
ARCHITECTURE_MASTER_PLAN.md
ARCHITECTURE_REFACTOR.md
```

### Files to Keep at Root (11 files/folders)
```bash
.figma/
.gitignore
.gitattributes
.mise.toml
AGENTS.md
CLAUDE.md
BACKEND_PLAN.md
BACKEND_PREREQUISITES.md
PROJECT_STRUCTURE.md
backend/
frontend/
```

---

## ✅ Cleanup Checklist

- [ ] Move 8 files to `frontend/`
- [ ] Move 3 image files to `backend/media/`
- [ ] Delete 5 old documentation files
- [ ] Verify root directory is clean
- [ ] Verify frontend folder has all needed files
- [ ] Verify backend folder has all needed files

---

## 🎯 Result After Cleanup

**Root directory:** Clean, only essential files
**Frontend folder:** Self-contained, ready for development
**Backend folder:** Self-contained, ready for development
**Total files at root:** Reduced from 21 to 10 ✅

---

**Next: Execute cleanup, then proceed to Phase 2**
