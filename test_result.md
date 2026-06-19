#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================

user_problem_statement: "Site web premium bilingue (FR/EN) pour YEP Niger (Youth Empowerment Project) - autonomisation des jeunes nigériens. Site public avec Hero, À propos+timeline, 4 Piliers, Éditions 2023/2025, Alumni avec filtres, Carte interactive du Niger, Galerie, Tableau d'impact animé, Témoignages, Actualités/Blog, Contact. Backend MongoDB avec données placeholder. Couleurs violettes YEP."

backend:
  - task: "GET /api/stats - impact statistics"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Returns 5 stats docs (participants, projects, beneficiaries, regions, activities) with fr/en labels. Seed runs once via single-flight getDb + seeded_v2 flag. Verified 5 unique docs via curl."
        -working: true
        -agent: "testing"
        -comment: "✅ VERIFIED: Exactly 5 unique stats documents returned. Keys: participants, projects, beneficiaries, regions, activities. All have correct structure (id, key, value, suffix, label_fr, label_en, icon, order). NO duplicates found. NO MongoDB ObjectId leak (_id not present). All bilingual fields present."

  - task: "GET /api/editions"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Returns 2 editions (2023, 2025) with bilingual title/description/objectives/activities/results arrays and gallery images."
        -working: true
        -agent: "testing"
        -comment: "✅ VERIFIED: Exactly 2 editions (2023, 2025) returned. All bilingual fields present (title_fr/en, description_fr/en). Arrays verified: objectives_fr/en, activities_fr/en, results_fr/en, gallery. NO duplicates. NO ObjectId leak."

  - task: "GET /api/alumni"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Returns 8 alumni projects with founder, promotion, domain, region, status, bilingual descriptions, socials."
        -working: true
        -agent: "testing"
        -comment: "✅ VERIFIED: Exactly 8 alumni projects returned (EcoSahel, MindCare Niger, Leadership Académie, Clean Niamey, AgriTech Maradi, Filles & Sciences, Espoir Diffa, Bien-être Étudiant). All have name, founder, promotion, domain, region, status (idea/in_progress/launched), description_fr/en, image, socials. NO duplicates. NO ObjectId leak."

  - task: "GET /api/testimonials"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Returns 5 testimonials with bilingual text."
        -working: true
        -agent: "testing"
        -comment: "✅ VERIFIED: Exactly 5 testimonials returned. All have name, promotion, region, photo, text_fr, text_en. NO duplicates. NO ObjectId leak."

  - task: "GET /api/gallery"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Returns 10 gallery items with category and bilingual title."
        -working: true
        -agent: "testing"
        -comment: "✅ VERIFIED: Exactly 10 gallery items returned. All have id, type, category, src, title_fr, title_en. NO duplicates. NO ObjectId leak."

  - task: "GET /api/news"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Returns 4 news articles sorted by date desc, bilingual title/excerpt/content."
        -working: true
        -agent: "testing"
        -comment: "✅ VERIFIED: Exactly 4 news articles returned, correctly sorted by date descending (2025-05-12, 2025-04-28, 2025-03-15, 2025-02-20). All have category, date, image, title_fr/en, excerpt_fr/en, content_fr/en. NO duplicates. NO ObjectId leak."

  - task: "GET /api/regions - Niger map data"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Returns 8 Niger regions with x/y coords, participants, projects, beneficiaries, photo, bilingual testimonial."
        -working: true
        -agent: "testing"
        -comment: "✅ VERIFIED: Exactly 8 Niger regions returned (Agadez, Diffa, Dosso, Maradi, Niamey, Tahoua, Tillabéri, Zinder). All have name, x, y, participants, projects, beneficiaries, photo, testimonial_fr, testimonial_en. NO duplicates. NO ObjectId leak."

  - task: "POST /api/contact"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Stores contact submission with uuid id, returns success:true. Need to verify persistence."

  - task: "Auth: POST /api/auth/login, /api/auth/logout, GET /api/auth/me"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "JWT (jsonwebtoken) + bcryptjs. Admin seeded from ADMIN_EMAIL/ADMIN_PASSWORD env (admin@yepniger.org / YepNiger2025!). Login sets httpOnly cookie 'yep_token' and returns {user, token}. /me returns user from cookie or Bearer. Logout clears cookie. Verified manually (login ok, me ok)."
        -working: true
        -agent: "testing"
        -comment: "✅ VERIFIED: All auth endpoints working correctly. (1) POST /api/auth/login with correct credentials returns 200 with {user:{id,email,name,role:'admin'}, token} and sets httpOnly 'yep_token' cookie. NO password_hash or _id in response. (2) Login with wrong password returns 401. (3) GET /api/auth/me without auth returns 401. (4) GET /api/auth/me with Bearer token returns 200 with {user}. (5) POST /api/auth/logout returns 200 and clears cookie."

  - task: "Admin CRUD: GET/POST/PUT/DELETE /api/admin/<collection>/<id> (protected)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Protected by JWT (cookie or Bearer). Collections allowlist: stats, editions, alumni, testimonials, gallery, news, regions. Returns 401 without auth, 200 with. Need full create/update/delete cycle test and ensure ObjectId/password_hash never leak."
        -working: true
        -agent: "testing"
        -comment: "✅ VERIFIED: All admin CRUD endpoints working correctly. (1) Without auth: GET/POST/PUT/DELETE /api/admin/* all return 401. (2) With Bearer token: GET /api/admin/news returns array (4 items). POST /api/admin/gallery creates item with UUID id. PUT /api/admin/gallery/<id> updates correctly (category='Updated'). DELETE /api/admin/gallery/<id> removes item (verified via GET /gallery). (3) Non-allowlisted collection POST /api/admin/users rejected with 404. (4) NO _id or password_hash in any response. Test gallery item cleaned up successfully."

  - task: "Alumni new data model (profile + project)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Re-seeded (seeded_v3) with 8 alumni: profile (name, photo, promotion, region, bio_fr/en, socials) + nested project (name, domain, status, website, video, description_fr/en, photos[], results_fr/en[])."
        -working: true
        -agent: "testing"
        -comment: "✅ VERIFIED: POST /api/contact successfully accepts JSON body (name, email, phone, subject, message) and returns {success: true, message: 'Message reçu', id: <uuid>}. Contact stored with UUID. Endpoint working correctly."
        -working: true
        -agent: "testing"
        -comment: "✅ VERIFIED: GET /api/alumni returns exactly 8 documents with correct new data model. Each alumni has: (1) Profile fields: name, photo, promotion, region, bio_fr, bio_en, socials. (2) Nested project object with: name, domain, status, website, video, description_fr, description_en, photos[] array, results_fr[] array, results_en[] array. (3) NO old model fields (image, founder, description) present. (4) NO _id or password_hash in responses. All 8 alumni validated successfully."

frontend:
  - task: "Public premium website (all sections)"
    implemented: true
    working: "NA"
    file: "app/page.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Hero, Pillars, Editions, Map verified visually via screenshots. Bilingual FR/EN toggle. Not yet formally tested - awaiting user permission."

metadata:
  created_by: "main_agent"
  version: "1.0"
  test_sequence: 2
  run_ui: false

test_plan:
  current_focus: []
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

agent_communication:
    -agent: "main"
    -message: "Phase 2: Added JWT auth + protected admin CRUD + new alumni model + real Niger map. Please test: (1) Auth - POST /api/auth/login with admin@yepniger.org / YepNiger2025! returns {user,token} + sets yep_token cookie; GET /api/auth/me with cookie returns user; wrong password returns 401; logout clears cookie. (2) Admin CRUD protection - all /api/admin/* return 401 without auth. With auth: GET /api/admin/news lists; POST /api/admin/gallery creates (returns item w/ uuid id); PUT /api/admin/gallery/<id> updates; DELETE /api/admin/gallery/<id> removes. Clean up test docs you create. (3) password_hash and _id must NEVER appear in any response. (4) Alumni shape: GET /api/alumni -> 8 docs each with profile fields + nested project object (name, domain, status, website, video, description_fr/en, photos[], results_fr/en[])."

agent_communication:
    -agent: "testing"
    -message: "🎉 PHASE 2 BACKEND TESTS - ALL PASSED (16/16)! Comprehensive testing completed: (1) AUTH: Login with correct credentials returns {user,token} + httpOnly cookie, wrong password returns 401, /auth/me works with Bearer token and rejects without auth, logout clears cookie. NO password_hash or _id in responses. (2) ADMIN CRUD: All endpoints protected (401 without auth). With auth: GET lists items, POST creates with UUID, PUT updates, DELETE removes (verified). Non-allowlisted collections rejected. Test data cleaned up. (3) ALUMNI MODEL: All 8 alumni have correct new structure (profile + nested project object with arrays). NO old fields (image, founder, description). All data integrity checks passed. Backend Phase 2 is production-ready!"


agent_communication:
    -agent: "main"
    -message: "Phase 1 complete: public bilingual website + MongoDB backend with seeded placeholder data. Please test all GET endpoints (stats, editions, alumni, testimonials, gallery, news, regions) for correct data shapes & counts (stats=5, editions=2, alumni=8, testimonials=5, gallery=10, news=4, regions=8) and ensure NO duplicate documents (had a prior race-condition duplicate bug now fixed with single-flight seeding). Also test POST /api/contact stores and returns success. Base URL uses /api prefix."
    -agent: "testing"
    -message: "🎉 ALL BACKEND TESTS PASSED (9/9)! Verified all GET endpoints return exact document counts with NO duplicates and NO MongoDB ObjectId leaks. The seeded_v2 flag successfully prevents race-condition duplicates. POST /api/contact works correctly. All bilingual fields (fr/en) present. News sorted correctly by date descending. Backend is production-ready. Ready for main agent to summarize and finish."
