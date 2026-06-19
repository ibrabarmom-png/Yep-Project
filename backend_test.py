#!/usr/bin/env python3
"""
YEP Niger Backend Phase 2 Test Suite
Tests: Auth (login/logout/me) + Admin CRUD + Alumni new model
"""
import requests
import json
import sys

BASE_URL = "https://niger-future-leaders.preview.emergentagent.com/api"
ADMIN_EMAIL = "admin@yepniger.org"
ADMIN_PASSWORD = "YepNiger2025!"

# Test results tracking
results = {
    "passed": [],
    "failed": [],
    "warnings": []
}

def log_pass(test_name):
    results["passed"].append(test_name)
    print(f"✅ PASS: {test_name}")

def log_fail(test_name, reason):
    results["failed"].append(f"{test_name}: {reason}")
    print(f"❌ FAIL: {test_name}")
    print(f"   Reason: {reason}")

def log_warning(test_name, reason):
    results["warnings"].append(f"{test_name}: {reason}")
    print(f"⚠️  WARNING: {test_name}: {reason}")

def check_no_sensitive_fields(data, test_name):
    """Recursively check for _id or password_hash in response"""
    if isinstance(data, dict):
        if '_id' in data:
            log_fail(test_name, "Response contains MongoDB '_id' field")
            return False
        if 'password_hash' in data:
            log_fail(test_name, "Response contains 'password_hash' field")
            return False
        for value in data.values():
            if not check_no_sensitive_fields(value, test_name):
                return False
    elif isinstance(data, list):
        for item in data:
            if not check_no_sensitive_fields(item, test_name):
                return False
    return True

print("=" * 80)
print("YEP NIGER BACKEND PHASE 2 TEST SUITE")
print("=" * 80)
print(f"Base URL: {BASE_URL}\n")

# ============================================================================
# 1. AUTH TESTS
# ============================================================================
print("\n" + "=" * 80)
print("1. AUTHENTICATION TESTS")
print("=" * 80)

# 1.1 Login with correct credentials
print("\n[1.1] POST /api/auth/login with correct credentials")
try:
    response = requests.post(
        f"{BASE_URL}/auth/login",
        json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
        timeout=10
    )
    if response.status_code == 200:
        data = response.json()
        if 'user' in data and 'token' in data:
            user = data['user']
            token = data['token']
            
            # Check user fields
            if all(k in user for k in ['id', 'email', 'name', 'role']):
                if user['role'] == 'admin':
                    if 'password_hash' not in user and '_id' not in user:
                        # Check cookie
                        if 'yep_token' in response.cookies:
                            log_pass("Login returns correct structure with cookie")
                            AUTH_TOKEN = token
                            AUTH_COOKIE = response.cookies.get('yep_token')
                        else:
                            log_fail("Login cookie", "No 'yep_token' cookie set")
                            AUTH_TOKEN = token
                            AUTH_COOKIE = None
                    else:
                        log_fail("Login response", "Contains sensitive fields (_id or password_hash)")
                else:
                    log_fail("Login user role", f"Expected 'admin', got '{user['role']}'")
            else:
                log_fail("Login user fields", f"Missing required fields. Got: {list(user.keys())}")
        else:
            log_fail("Login response structure", f"Missing 'user' or 'token'. Got: {list(data.keys())}")
    else:
        log_fail("Login with correct credentials", f"Expected 200, got {response.status_code}: {response.text}")
        AUTH_TOKEN = None
        AUTH_COOKIE = None
except Exception as e:
    log_fail("Login with correct credentials", f"Exception: {str(e)}")
    AUTH_TOKEN = None
    AUTH_COOKIE = None

# 1.2 Login with wrong password
print("\n[1.2] POST /api/auth/login with wrong password")
try:
    response = requests.post(
        f"{BASE_URL}/auth/login",
        json={"email": ADMIN_EMAIL, "password": "WrongPassword123"},
        timeout=10
    )
    if response.status_code == 401:
        log_pass("Login with wrong password returns 401")
    else:
        log_fail("Login with wrong password", f"Expected 401, got {response.status_code}")
except Exception as e:
    log_fail("Login with wrong password", f"Exception: {str(e)}")

# 1.3 GET /api/auth/me without auth
print("\n[1.3] GET /api/auth/me without authentication")
try:
    response = requests.get(f"{BASE_URL}/auth/me", timeout=10)
    if response.status_code == 401:
        log_pass("GET /auth/me without auth returns 401")
    else:
        log_fail("GET /auth/me without auth", f"Expected 401, got {response.status_code}")
except Exception as e:
    log_fail("GET /auth/me without auth", f"Exception: {str(e)}")

# 1.4 GET /api/auth/me with Bearer token
if AUTH_TOKEN:
    print("\n[1.4] GET /api/auth/me with Bearer token")
    try:
        response = requests.get(
            f"{BASE_URL}/auth/me",
            headers={"Authorization": f"Bearer {AUTH_TOKEN}"},
            timeout=10
        )
        if response.status_code == 200:
            data = response.json()
            if 'user' in data:
                user = data['user']
                if all(k in user for k in ['id', 'email', 'name', 'role']):
                    if 'password_hash' not in user and '_id' not in user:
                        log_pass("GET /auth/me with Bearer token returns user")
                    else:
                        log_fail("GET /auth/me response", "Contains sensitive fields")
                else:
                    log_fail("GET /auth/me user fields", f"Missing fields. Got: {list(user.keys())}")
            else:
                log_fail("GET /auth/me response", f"Missing 'user' key. Got: {list(data.keys())}")
        else:
            log_fail("GET /auth/me with token", f"Expected 200, got {response.status_code}: {response.text}")
    except Exception as e:
        log_fail("GET /auth/me with token", f"Exception: {str(e)}")
else:
    log_fail("GET /auth/me with token", "Skipped - no auth token available")

# 1.5 POST /api/auth/logout
print("\n[1.5] POST /api/auth/logout")
try:
    response = requests.post(f"{BASE_URL}/auth/logout", timeout=10)
    if response.status_code == 200:
        data = response.json()
        if data.get('success'):
            # Check if cookie is cleared (maxAge=0 or empty value)
            cookie_val = response.cookies.get('yep_token', None)
            if cookie_val == '' or cookie_val is None:
                log_pass("Logout clears cookie")
            else:
                log_warning("Logout cookie", f"Cookie not properly cleared: {cookie_val}")
                log_pass("Logout returns success")
        else:
            log_fail("Logout response", f"Expected success:true, got: {data}")
    else:
        log_fail("Logout", f"Expected 200, got {response.status_code}")
except Exception as e:
    log_fail("Logout", f"Exception: {str(e)}")

# ============================================================================
# 2. ADMIN CRUD PROTECTION TESTS
# ============================================================================
print("\n" + "=" * 80)
print("2. ADMIN CRUD PROTECTION TESTS")
print("=" * 80)

# 2.1 Test endpoints without auth (should all return 401)
print("\n[2.1] Admin endpoints without authentication")
endpoints_to_test = [
    ("GET", f"{BASE_URL}/admin/news"),
    ("POST", f"{BASE_URL}/admin/gallery"),
    ("PUT", f"{BASE_URL}/admin/gallery/test-id"),
    ("DELETE", f"{BASE_URL}/admin/gallery/test-id"),
]

for method, url in endpoints_to_test:
    try:
        if method == "GET":
            response = requests.get(url, timeout=10)
        elif method == "POST":
            response = requests.post(url, json={}, timeout=10)
        elif method == "PUT":
            response = requests.put(url, json={}, timeout=10)
        elif method == "DELETE":
            response = requests.delete(url, timeout=10)
        
        if response.status_code == 401:
            log_pass(f"{method} {url.split('/api')[1]} without auth returns 401")
        else:
            log_fail(f"{method} {url.split('/api')[1]} without auth", f"Expected 401, got {response.status_code}")
    except Exception as e:
        log_fail(f"{method} {url.split('/api')[1]} without auth", f"Exception: {str(e)}")

# 2.2 Admin CRUD with authentication
if AUTH_TOKEN:
    print("\n[2.2] Admin CRUD operations with authentication")
    headers = {"Authorization": f"Bearer {AUTH_TOKEN}"}
    
    # 2.2.1 GET /api/admin/news
    print("\n[2.2.1] GET /api/admin/news")
    try:
        response = requests.get(f"{BASE_URL}/admin/news", headers=headers, timeout=10)
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                if check_no_sensitive_fields(data, "GET /admin/news"):
                    log_pass(f"GET /admin/news returns array ({len(data)} items)")
            else:
                log_fail("GET /admin/news", f"Expected array, got {type(data)}")
        else:
            log_fail("GET /admin/news", f"Expected 200, got {response.status_code}: {response.text}")
    except Exception as e:
        log_fail("GET /admin/news", f"Exception: {str(e)}")
    
    # 2.2.2 POST /api/admin/gallery (create)
    print("\n[2.2.2] POST /api/admin/gallery (create)")
    test_gallery_id = None
    try:
        test_item = {
            "type": "photo",
            "category": "Test",
            "src": "https://example.com/test.jpg",
            "title_fr": "Test FR",
            "title_en": "Test EN"
        }
        response = requests.post(f"{BASE_URL}/admin/gallery", headers=headers, json=test_item, timeout=10)
        if response.status_code == 200:
            data = response.json()
            if data.get('success') and 'item' in data:
                item = data['item']
                if 'id' in item:
                    test_gallery_id = item['id']
                    # Check it's a UUID (has dashes)
                    if '-' in test_gallery_id:
                        if check_no_sensitive_fields(item, "POST /admin/gallery"):
                            log_pass(f"POST /admin/gallery creates item with UUID: {test_gallery_id}")
                    else:
                        log_fail("POST /admin/gallery ID format", f"Expected UUID, got: {test_gallery_id}")
                else:
                    log_fail("POST /admin/gallery", "Response item missing 'id' field")
            else:
                log_fail("POST /admin/gallery", f"Expected success:true and item. Got: {data}")
        else:
            log_fail("POST /admin/gallery", f"Expected 200, got {response.status_code}: {response.text}")
    except Exception as e:
        log_fail("POST /admin/gallery", f"Exception: {str(e)}")
    
    # 2.2.3 PUT /api/admin/gallery/<id> (update)
    if test_gallery_id:
        print(f"\n[2.2.3] PUT /api/admin/gallery/{test_gallery_id} (update)")
        try:
            update_data = {"category": "Updated"}
            response = requests.put(
                f"{BASE_URL}/admin/gallery/{test_gallery_id}",
                headers=headers,
                json=update_data,
                timeout=10
            )
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'item' in data:
                    item = data['item']
                    if item.get('category') == 'Updated':
                        if check_no_sensitive_fields(item, "PUT /admin/gallery"):
                            log_pass("PUT /admin/gallery updates item correctly")
                    else:
                        log_fail("PUT /admin/gallery", f"Category not updated. Got: {item.get('category')}")
                else:
                    log_fail("PUT /admin/gallery", f"Expected success and item. Got: {data}")
            else:
                log_fail("PUT /admin/gallery", f"Expected 200, got {response.status_code}: {response.text}")
        except Exception as e:
            log_fail("PUT /admin/gallery", f"Exception: {str(e)}")
    else:
        log_fail("PUT /admin/gallery", "Skipped - no test item created")
    
    # 2.2.4 DELETE /api/admin/gallery/<id>
    if test_gallery_id:
        print(f"\n[2.2.4] DELETE /api/admin/gallery/{test_gallery_id}")
        try:
            response = requests.delete(
                f"{BASE_URL}/admin/gallery/{test_gallery_id}",
                headers=headers,
                timeout=10
            )
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    # Verify it's actually deleted
                    verify_response = requests.get(f"{BASE_URL}/gallery", timeout=10)
                    if verify_response.status_code == 200:
                        gallery_items = verify_response.json()
                        if not any(item.get('id') == test_gallery_id for item in gallery_items):
                            log_pass("DELETE /admin/gallery removes item (verified via GET /gallery)")
                        else:
                            log_fail("DELETE /admin/gallery", "Item still exists in gallery")
                    else:
                        log_warning("DELETE verification", "Could not verify deletion via GET /gallery")
                        log_pass("DELETE /admin/gallery returns success")
                else:
                    log_fail("DELETE /admin/gallery", f"Expected success:true. Got: {data}")
            else:
                log_fail("DELETE /admin/gallery", f"Expected 200, got {response.status_code}: {response.text}")
        except Exception as e:
            log_fail("DELETE /admin/gallery", f"Exception: {str(e)}")
    else:
        log_fail("DELETE /admin/gallery", "Skipped - no test item created")
    
    # 2.2.5 Test non-allowlisted collection (should be rejected)
    print("\n[2.2.5] POST /api/admin/users (non-allowlisted collection)")
    try:
        response = requests.post(
            f"{BASE_URL}/admin/users",
            headers=headers,
            json={"test": "data"},
            timeout=10
        )
        if response.status_code in [401, 404]:
            log_pass(f"POST /admin/users rejected with {response.status_code}")
        else:
            log_fail("POST /admin/users", f"Expected 401 or 404, got {response.status_code}")
    except Exception as e:
        log_fail("POST /admin/users", f"Exception: {str(e)}")
else:
    log_fail("Admin CRUD tests", "Skipped - no auth token available")

# ============================================================================
# 3. DATA INTEGRITY TESTS
# ============================================================================
print("\n" + "=" * 80)
print("3. DATA INTEGRITY TESTS")
print("=" * 80)

# 3.1 GET /api/alumni - verify new model
print("\n[3.1] GET /api/alumni - verify new data model")
try:
    response = requests.get(f"{BASE_URL}/alumni", timeout=10)
    if response.status_code == 200:
        alumni = response.json()
        if isinstance(alumni, list):
            if len(alumni) == 8:
                log_pass(f"GET /alumni returns exactly 8 documents")
                
                # Check structure of each alumni
                required_profile_fields = ['name', 'photo', 'promotion', 'region', 'bio_fr', 'bio_en', 'socials']
                required_project_fields = ['name', 'domain', 'status', 'website', 'video', 'description_fr', 'description_en', 'photos', 'results_fr', 'results_en']
                old_fields = ['image', 'founder', 'description']
                
                all_valid = True
                for i, alum in enumerate(alumni):
                    # Check no sensitive fields
                    if not check_no_sensitive_fields(alum, f"Alumni #{i+1}"):
                        all_valid = False
                        continue
                    
                    # Check profile fields
                    missing_profile = [f for f in required_profile_fields if f not in alum]
                    if missing_profile:
                        log_fail(f"Alumni #{i+1} ({alum.get('name', 'unknown')})", f"Missing profile fields: {missing_profile}")
                        all_valid = False
                        continue
                    
                    # Check project nested object
                    if 'project' not in alum:
                        log_fail(f"Alumni #{i+1} ({alum.get('name', 'unknown')})", "Missing 'project' object")
                        all_valid = False
                        continue
                    
                    project = alum['project']
                    if not isinstance(project, dict):
                        log_fail(f"Alumni #{i+1} ({alum.get('name', 'unknown')})", f"'project' is not an object, got {type(project)}")
                        all_valid = False
                        continue
                    
                    missing_project = [f for f in required_project_fields if f not in project]
                    if missing_project:
                        log_fail(f"Alumni #{i+1} ({alum.get('name', 'unknown')})", f"Missing project fields: {missing_project}")
                        all_valid = False
                        continue
                    
                    # Check arrays
                    if not isinstance(project.get('photos'), list):
                        log_fail(f"Alumni #{i+1} ({alum.get('name', 'unknown')})", "'project.photos' is not an array")
                        all_valid = False
                    if not isinstance(project.get('results_fr'), list):
                        log_fail(f"Alumni #{i+1} ({alum.get('name', 'unknown')})", "'project.results_fr' is not an array")
                        all_valid = False
                    if not isinstance(project.get('results_en'), list):
                        log_fail(f"Alumni #{i+1} ({alum.get('name', 'unknown')})", "'project.results_en' is not an array")
                        all_valid = False
                    
                    # Check NO old fields
                    found_old = [f for f in old_fields if f in alum]
                    if found_old:
                        log_fail(f"Alumni #{i+1} ({alum.get('name', 'unknown')})", f"Contains old model fields: {found_old}")
                        all_valid = False
                
                if all_valid:
                    log_pass("All 8 alumni have correct new model structure (profile + nested project)")
            else:
                log_fail("GET /alumni count", f"Expected 8 documents, got {len(alumni)}")
        else:
            log_fail("GET /alumni", f"Expected array, got {type(alumni)}")
    else:
        log_fail("GET /alumni", f"Expected 200, got {response.status_code}: {response.text}")
except Exception as e:
    log_fail("GET /alumni", f"Exception: {str(e)}")

# ============================================================================
# SUMMARY
# ============================================================================
print("\n" + "=" * 80)
print("TEST SUMMARY")
print("=" * 80)
print(f"✅ PASSED: {len(results['passed'])}")
print(f"❌ FAILED: {len(results['failed'])}")
print(f"⚠️  WARNINGS: {len(results['warnings'])}")

if results['failed']:
    print("\n❌ FAILED TESTS:")
    for fail in results['failed']:
        print(f"   - {fail}")

if results['warnings']:
    print("\n⚠️  WARNINGS:")
    for warn in results['warnings']:
        print(f"   - {warn}")

print("\n" + "=" * 80)
if len(results['failed']) == 0:
    print("🎉 ALL CRITICAL TESTS PASSED!")
    sys.exit(0)
else:
    print("❌ SOME TESTS FAILED - SEE DETAILS ABOVE")
    sys.exit(1)
