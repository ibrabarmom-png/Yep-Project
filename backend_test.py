#!/usr/bin/env python3
"""
YEP Niger Phase 4 Backend Testing
Tests account validation, project validation, admin role enforcement, and dashboard
"""
import requests
import json
import os
from pymongo import MongoClient

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://niger-future-leaders.preview.emergentagent.com')
API_URL = f"{BASE_URL}/api"
MONGO_URL = os.getenv('MONGO_URL', 'mongodb://localhost:27017')
DB_NAME = os.getenv('DB_NAME', 'your_database_name')

# Admin credentials
ADMIN_EMAIL = "admin@yepniger.org"
ADMIN_PASSWORD = "YepNiger2025!"

# Test data
TEST_USERS = [
    {"name": "QA V1", "email": "qa_v_1@test.com", "password": "secret123"},
    {"name": "QA V2", "email": "qa_v_2@test.com", "password": "secret123"},
    {"name": "QA V3", "email": "qa_v_3@test.com", "password": "secret123"},
]

def print_test(msg):
    print(f"\n{'='*80}")
    print(f"TEST: {msg}")
    print('='*80)

def print_pass(msg):
    print(f"✅ PASS: {msg}")

def print_fail(msg):
    print(f"❌ FAIL: {msg}")

def cleanup_test_data():
    """Delete all test users and their alumni profiles"""
    print_test("CLEANUP: Removing test data")
    try:
        client = MongoClient(MONGO_URL)
        db = client[DB_NAME]
        
        # Find all test users (role != 'admin')
        test_users = list(db.users.find({"role": {"$ne": "admin"}}))
        test_user_ids = [u['id'] for u in test_users]
        
        print(f"Found {len(test_users)} non-admin users to delete")
        
        # Delete alumni profiles owned by test users
        alumni_result = db.alumni.delete_many({"ownerId": {"$in": test_user_ids}})
        print(f"Deleted {alumni_result.deleted_count} alumni profiles")
        
        # Delete test users
        users_result = db.users.delete_many({"role": {"$ne": "admin"}})
        print(f"Deleted {users_result.deleted_count} users")
        
        # Verify final state
        final_users = db.users.count_documents({})
        final_alumni = db.alumni.count_documents({"published": True, "reviewStatus": "approved"})
        
        print(f"Final state: {final_users} user(s), {final_alumni} published alumni")
        
        if final_users == 1 and final_alumni == 8:
            print_pass("Cleanup successful: 1 admin user, 8 seeded alumni")
            return True
        else:
            print_fail(f"Cleanup incomplete: expected 1 user and 8 alumni, got {final_users} users and {final_alumni} alumni")
            return False
            
    except Exception as e:
        print_fail(f"Cleanup error: {e}")
        return False

def test_account_validation():
    """Test (A) Account Validation Workflow"""
    results = []
    
    # A1: Register creates pending account (no cookie, no user returned)
    print_test("A1: POST /api/auth/register creates pending account")
    try:
        resp = requests.post(f"{API_URL}/auth/register", json=TEST_USERS[0])
        data = resp.json()
        
        # Check response
        if resp.status_code != 200:
            print_fail(f"Expected 200, got {resp.status_code}: {data}")
            results.append(False)
        elif 'pending' not in data or data['pending'] != True:
            print_fail(f"Expected {{pending: true}}, got: {data}")
            results.append(False)
        elif 'user' in data:
            print_fail(f"Should NOT return 'user' object for pending account: {data}")
            results.append(False)
        elif 'yep_token' in resp.cookies:
            print_fail(f"Should NOT set 'yep_token' cookie for pending account")
            results.append(False)
        else:
            print_pass(f"Registration returns {{pending: true}}, no user object, no cookie")
            results.append(True)
    except Exception as e:
        print_fail(f"A1 error: {e}")
        results.append(False)
    
    # A2: Login with pending account returns 403
    print_test("A2: POST /api/auth/login with pending account returns 403")
    try:
        resp = requests.post(f"{API_URL}/auth/login", json={"email": TEST_USERS[0]["email"], "password": TEST_USERS[0]["password"]})
        data = resp.json()
        
        if resp.status_code != 403:
            print_fail(f"Expected 403, got {resp.status_code}: {data}")
            results.append(False)
        elif 'status' not in data or data['status'] != 'pending':
            print_fail(f"Expected status 'pending' in response, got: {data}")
            results.append(False)
        else:
            print_pass(f"Login with pending account returns 403 with status 'pending'")
            results.append(True)
    except Exception as e:
        print_fail(f"A2 error: {e}")
        results.append(False)
    
    # A3: Admin login works (status approved)
    print_test("A3: Admin login returns 200 with status 'approved'")
    try:
        resp = requests.post(f"{API_URL}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        data = resp.json()
        
        if resp.status_code != 200:
            print_fail(f"Expected 200, got {resp.status_code}: {data}")
            results.append(False)
            return results, None  # Can't continue without admin token
        elif 'user' not in data or data['user'].get('status') != 'approved':
            print_fail(f"Expected user.status 'approved', got: {data}")
            results.append(False)
            return results, None
        else:
            admin_token = resp.cookies.get('yep_token')
            print_pass(f"Admin login successful, status 'approved', cookie set")
            results.append(True)
    except Exception as e:
        print_fail(f"A3 error: {e}")
        results.append(False)
        return results, None
    
    # A4: GET /api/admin/requests lists pending users (no password_hash)
    print_test("A4: GET /api/admin/requests (admin auth)")
    qa_v1_user_id = None
    try:
        resp = requests.get(f"{API_URL}/admin/requests", cookies={'yep_token': admin_token})
        data = resp.json()
        
        if resp.status_code != 200:
            print_fail(f"Expected 200, got {resp.status_code}: {data}")
            results.append(False)
        elif not isinstance(data, list):
            print_fail(f"Expected array, got: {type(data)}")
            results.append(False)
        else:
            # Find qa_v_1
            qa_v1 = next((u for u in data if u.get('email') == TEST_USERS[0]['email']), None)
            if not qa_v1:
                print_fail(f"qa_v_1@test.com not found in requests list")
                results.append(False)
            elif qa_v1.get('status') != 'pending':
                print_fail(f"qa_v_1 status should be 'pending', got: {qa_v1.get('status')}")
                results.append(False)
            elif 'password_hash' in qa_v1:
                print_fail(f"password_hash should NOT be in response")
                results.append(False)
            else:
                qa_v1_user_id = qa_v1.get('id')
                print_pass(f"GET /api/admin/requests returns qa_v_1 with status 'pending', NO password_hash. userId: {qa_v1_user_id}")
                results.append(True)
    except Exception as e:
        print_fail(f"A4 error: {e}")
        results.append(False)
    
    if not qa_v1_user_id:
        print_fail("Cannot continue without qa_v1 userId")
        return results, admin_token
    
    # A5: POST /api/admin/requests/<userId>/approve enables login
    print_test("A5: POST /api/admin/requests/<userId>/approve")
    try:
        resp = requests.post(f"{API_URL}/admin/requests/{qa_v1_user_id}/approve", cookies={'yep_token': admin_token}, json={})
        data = resp.json()
        
        if resp.status_code != 200:
            print_fail(f"Expected 200, got {resp.status_code}: {data}")
            results.append(False)
        elif not data.get('success') or data.get('status') != 'approved':
            print_fail(f"Expected {{success: true, status: 'approved'}}, got: {data}")
            results.append(False)
        else:
            print_pass(f"Approve request successful")
            
            # Now try to login with qa_v_1
            login_resp = requests.post(f"{API_URL}/auth/login", json={"email": TEST_USERS[0]["email"], "password": TEST_USERS[0]["password"]})
            login_data = login_resp.json()
            
            if login_resp.status_code != 200:
                print_fail(f"Login after approval failed: {login_resp.status_code}: {login_data}")
                results.append(False)
            elif 'user' not in login_data or login_data['user'].get('status') != 'approved':
                print_fail(f"Login should return user with status 'approved', got: {login_data}")
                results.append(False)
            elif 'yep_token' not in login_resp.cookies:
                print_fail(f"Login should set 'yep_token' cookie")
                results.append(False)
            else:
                print_pass(f"Login after approval successful: 200, cookie set, user.status 'approved'")
                results.append(True)
    except Exception as e:
        print_fail(f"A5 error: {e}")
        results.append(False)
    
    # A6: Register qa_v_2, reject, verify login fails
    print_test("A6: Register qa_v_2, admin reject, verify login returns 403")
    try:
        # Register qa_v_2
        reg_resp = requests.post(f"{API_URL}/auth/register", json=TEST_USERS[1])
        if reg_resp.status_code != 200:
            print_fail(f"qa_v_2 registration failed: {reg_resp.status_code}")
            results.append(False)
        else:
            # Get qa_v_2 userId
            requests_resp = requests.get(f"{API_URL}/admin/requests", cookies={'yep_token': admin_token})
            requests_data = requests_resp.json()
            qa_v2 = next((u for u in requests_data if u.get('email') == TEST_USERS[1]['email']), None)
            
            if not qa_v2:
                print_fail(f"qa_v_2 not found in requests")
                results.append(False)
            else:
                qa_v2_user_id = qa_v2.get('id')
                
                # Reject qa_v_2
                reject_resp = requests.post(f"{API_URL}/admin/requests/{qa_v2_user_id}/reject", cookies={'yep_token': admin_token}, json={})
                if reject_resp.status_code != 200:
                    print_fail(f"Reject failed: {reject_resp.status_code}")
                    results.append(False)
                else:
                    # Try to login
                    login_resp = requests.post(f"{API_URL}/auth/login", json={"email": TEST_USERS[1]["email"], "password": TEST_USERS[1]["password"]})
                    if login_resp.status_code != 403:
                        print_fail(f"Login with rejected account should return 403, got: {login_resp.status_code}")
                        results.append(False)
                    else:
                        print_pass(f"Rejected account login returns 403")
                        results.append(True)
    except Exception as e:
        print_fail(f"A6 error: {e}")
        results.append(False)
    
    # A7: Register qa_v_3, info_requested, verify login fails
    print_test("A7: Register qa_v_3, admin info_requested, verify login returns 403")
    try:
        # Register qa_v_3
        reg_resp = requests.post(f"{API_URL}/auth/register", json=TEST_USERS[2])
        if reg_resp.status_code != 200:
            print_fail(f"qa_v_3 registration failed: {reg_resp.status_code}")
            results.append(False)
        else:
            # Get qa_v_3 userId
            requests_resp = requests.get(f"{API_URL}/admin/requests", cookies={'yep_token': admin_token})
            requests_data = requests_resp.json()
            qa_v3 = next((u for u in requests_data if u.get('email') == TEST_USERS[2]['email']), None)
            
            if not qa_v3:
                print_fail(f"qa_v_3 not found in requests")
                results.append(False)
            else:
                qa_v3_user_id = qa_v3.get('id')
                
                # Set info_requested
                info_resp = requests.post(f"{API_URL}/admin/requests/{qa_v3_user_id}/info", cookies={'yep_token': admin_token}, json={})
                if info_resp.status_code != 200:
                    print_fail(f"Info request failed: {info_resp.status_code}")
                    results.append(False)
                else:
                    # Try to login
                    login_resp = requests.post(f"{API_URL}/auth/login", json={"email": TEST_USERS[2]["email"], "password": TEST_USERS[2]["password"]})
                    if login_resp.status_code != 403:
                        print_fail(f"Login with info_requested account should return 403, got: {login_resp.status_code}")
                        results.append(False)
                    else:
                        print_pass(f"Info_requested account login returns 403")
                        results.append(True)
    except Exception as e:
        print_fail(f"A7 error: {e}")
        results.append(False)
    
    return results, admin_token

def test_admin_role_enforcement(admin_token):
    """Test (B) Admin Role Enforcement"""
    results = []
    
    print_test("B: Admin Role Enforcement - Alumni cannot access admin endpoints")
    
    # Get qa_v_1 token (approved alumni)
    try:
        login_resp = requests.post(f"{API_URL}/auth/login", json={"email": TEST_USERS[0]["email"], "password": TEST_USERS[0]["password"]})
        if login_resp.status_code != 200:
            print_fail(f"Cannot login as qa_v_1: {login_resp.status_code}")
            return [False]
        
        qa_v1_token = login_resp.cookies.get('yep_token')
        print(f"Logged in as qa_v_1 (approved alumni)")
        
        # Test all admin endpoints with alumni token - should all return 401
        admin_endpoints = [
            ("GET", f"{API_URL}/admin/news"),
            ("GET", f"{API_URL}/admin/requests"),
            ("GET", f"{API_URL}/admin/dashboard"),
            ("GET", f"{API_URL}/admin/projects/pending"),
            ("POST", f"{API_URL}/admin/gallery"),
            ("PUT", f"{API_URL}/admin/gallery/test-id"),
            ("DELETE", f"{API_URL}/admin/gallery/test-id"),
            ("POST", f"{API_URL}/admin/requests/test-id/approve"),
            ("POST", f"{API_URL}/admin/projects/test-id/approve"),
        ]
        
        all_blocked = True
        for method, url in admin_endpoints:
            try:
                if method == "GET":
                    resp = requests.get(url, cookies={'yep_token': qa_v1_token})
                elif method == "POST":
                    resp = requests.post(url, cookies={'yep_token': qa_v1_token}, json={})
                elif method == "PUT":
                    resp = requests.put(url, cookies={'yep_token': qa_v1_token}, json={})
                elif method == "DELETE":
                    resp = requests.delete(url, cookies={'yep_token': qa_v1_token})
                
                if resp.status_code != 401:
                    print_fail(f"{method} {url} should return 401, got {resp.status_code}")
                    all_blocked = False
                else:
                    print(f"  ✓ {method} {url} correctly returns 401")
            except Exception as e:
                print_fail(f"{method} {url} error: {e}")
                all_blocked = False
        
        if all_blocked:
            print_pass("All admin endpoints correctly return 401 for alumni role")
            results.append(True)
        else:
            print_fail("Some admin endpoints accessible to alumni (security issue!)")
            results.append(False)
            
    except Exception as e:
        print_fail(f"B error: {e}")
        results.append(False)
    
    return results

def test_project_validation(admin_token):
    """Test (C) Project Validation Workflow"""
    results = []
    
    # Get qa_v_1 token
    try:
        login_resp = requests.post(f"{API_URL}/auth/login", json={"email": TEST_USERS[0]["email"], "password": TEST_USERS[0]["password"]})
        qa_v1_token = login_resp.cookies.get('yep_token')
    except Exception as e:
        print_fail(f"Cannot login as qa_v_1: {e}")
        return [False]
    
    # C1: Get initial profile
    print_test("C1: GET /api/me/alumni - check reviewStatus 'draft'")
    try:
        resp = requests.get(f"{API_URL}/me/alumni", cookies={'yep_token': qa_v1_token})
        data = resp.json()
        
        if resp.status_code != 200:
            print_fail(f"Expected 200, got {resp.status_code}: {data}")
            results.append(False)
        elif data.get('profile', {}).get('reviewStatus') != 'draft':
            print_fail(f"Expected reviewStatus 'draft', got: {data.get('profile', {}).get('reviewStatus')}")
            results.append(False)
        else:
            print_pass(f"Profile reviewStatus is 'draft'")
            results.append(True)
    except Exception as e:
        print_fail(f"C1 error: {e}")
        results.append(False)
    
    # C2: Update profile
    print_test("C2: PUT /api/me/alumni - update profile")
    try:
        update_data = {
            "name": "QA V1",
            "region": "Maradi",
            "project": {
                "name": "P1",
                "domain": "Leadership",
                "status": "launched",
                "photos": [],
                "results_fr": [],
                "results_en": []
            }
        }
        resp = requests.put(f"{API_URL}/me/alumni", cookies={'yep_token': qa_v1_token}, json=update_data)
        data = resp.json()
        
        if resp.status_code != 200:
            print_fail(f"Expected 200, got {resp.status_code}: {data}")
            results.append(False)
        elif not data.get('success'):
            print_fail(f"Expected success: true, got: {data}")
            results.append(False)
        else:
            print_pass(f"Profile updated successfully")
            results.append(True)
    except Exception as e:
        print_fail(f"C2 error: {e}")
        results.append(False)
    
    # C3: Verify alumni CANNOT set published via PUT
    print_test("C3: Verify alumni CANNOT set published via PUT")
    try:
        # Try to set published: true
        resp = requests.put(f"{API_URL}/me/alumni", cookies={'yep_token': qa_v1_token}, json={"published": True})
        data = resp.json()
        
        # Get profile to check published status
        get_resp = requests.get(f"{API_URL}/me/alumni", cookies={'yep_token': qa_v1_token})
        get_data = get_resp.json()
        
        if get_data.get('profile', {}).get('published') == True:
            print_fail(f"Alumni should NOT be able to set published: true (security issue!)")
            results.append(False)
        else:
            print_pass(f"Alumni cannot set published (published is not in whitelist)")
            results.append(True)
    except Exception as e:
        print_fail(f"C3 error: {e}")
        results.append(False)
    
    # C4: Submit profile for review
    print_test("C4: POST /api/me/alumni/submit - submit for review")
    qa_v1_alumni_id = None
    try:
        resp = requests.post(f"{API_URL}/me/alumni/submit", cookies={'yep_token': qa_v1_token}, json={})
        data = resp.json()
        
        if resp.status_code != 200:
            print_fail(f"Expected 200, got {resp.status_code}: {data}")
            results.append(False)
        elif data.get('profile', {}).get('reviewStatus') != 'submitted':
            print_fail(f"Expected reviewStatus 'submitted', got: {data.get('profile', {}).get('reviewStatus')}")
            results.append(False)
        else:
            qa_v1_alumni_id = data.get('profile', {}).get('id')
            print_pass(f"Profile submitted, reviewStatus 'submitted', alumniId: {qa_v1_alumni_id}")
            results.append(True)
    except Exception as e:
        print_fail(f"C4 error: {e}")
        results.append(False)
    
    # C5: Verify NOT in public /api/alumni yet
    print_test("C5: Verify submitted profile NOT in public GET /api/alumni")
    try:
        resp = requests.get(f"{API_URL}/alumni")
        data = resp.json()
        
        qa_v1_in_public = any(a.get('name') == 'QA V1' for a in data)
        
        if qa_v1_in_public:
            print_fail(f"Submitted profile should NOT be in public list yet")
            results.append(False)
        else:
            print_pass(f"Submitted profile correctly NOT in public list (count: {len(data)})")
            results.append(True)
    except Exception as e:
        print_fail(f"C5 error: {e}")
        results.append(False)
    
    if not qa_v1_alumni_id:
        print_fail("Cannot continue without qa_v1 alumniId")
        return results
    
    # C6: GET /api/admin/projects/pending includes qa_v_1
    print_test("C6: GET /api/admin/projects/pending (admin)")
    try:
        resp = requests.get(f"{API_URL}/admin/projects/pending", cookies={'yep_token': admin_token})
        data = resp.json()
        
        if resp.status_code != 200:
            print_fail(f"Expected 200, got {resp.status_code}: {data}")
            results.append(False)
        else:
            qa_v1_in_pending = any(a.get('id') == qa_v1_alumni_id for a in data)
            if not qa_v1_in_pending:
                print_fail(f"qa_v_1 profile not found in pending projects")
                results.append(False)
            else:
                print_pass(f"qa_v_1 profile found in pending projects list")
                results.append(True)
    except Exception as e:
        print_fail(f"C6 error: {e}")
        results.append(False)
    
    # C7: POST /api/admin/projects/<alumniId>/approve
    print_test("C7: POST /api/admin/projects/<alumniId>/approve")
    try:
        resp = requests.post(f"{API_URL}/admin/projects/{qa_v1_alumni_id}/approve", cookies={'yep_token': admin_token}, json={})
        data = resp.json()
        
        if resp.status_code != 200:
            print_fail(f"Expected 200, got {resp.status_code}: {data}")
            results.append(False)
        elif not data.get('success'):
            print_fail(f"Expected success: true, got: {data}")
            results.append(False)
        else:
            print_pass(f"Project approved successfully")
            
            # Verify now in public /api/alumni
            public_resp = requests.get(f"{API_URL}/alumni")
            public_data = public_resp.json()
            
            qa_v1_in_public = None
            for a in public_data:
                if a.get('name') == 'QA V1':
                    qa_v1_in_public = a
                    break
            
            if not qa_v1_in_public:
                print_fail(f"Approved profile should be in public list")
                results.append(False)
            elif qa_v1_in_public.get('published') != True:
                print_fail(f"Approved profile should have published: true, got: {qa_v1_in_public.get('published')}")
                results.append(False)
            elif qa_v1_in_public.get('reviewStatus') != 'approved':
                print_fail(f"Approved profile should have reviewStatus: 'approved', got: {qa_v1_in_public.get('reviewStatus')}")
                results.append(False)
            else:
                print_pass(f"Approved profile now in public list with published: true, reviewStatus: 'approved' (count: {len(public_data)})")
                results.append(True)
    except Exception as e:
        print_fail(f"C7 error: {e}")
        results.append(False)
    
    # C8: POST /api/admin/projects/<alumniId>/reject
    print_test("C8: POST /api/admin/projects/<alumniId>/reject")
    try:
        resp = requests.post(f"{API_URL}/admin/projects/{qa_v1_alumni_id}/reject", cookies={'yep_token': admin_token}, json={"note": "Test rejection"})
        data = resp.json()
        
        if resp.status_code != 200:
            print_fail(f"Expected 200, got {resp.status_code}: {data}")
            results.append(False)
        elif not data.get('success'):
            print_fail(f"Expected success: true, got: {data}")
            results.append(False)
        else:
            print_pass(f"Project rejected successfully")
            
            # Verify NOT in public /api/alumni
            public_resp = requests.get(f"{API_URL}/alumni")
            public_data = public_resp.json()
            
            qa_v1_in_public = any(a.get('name') == 'QA V1' for a in public_data)
            
            if qa_v1_in_public:
                print_fail(f"Rejected profile should NOT be in public list")
                results.append(False)
            else:
                print_pass(f"Rejected profile correctly removed from public list (count: {len(public_data)})")
                results.append(True)
    except Exception as e:
        print_fail(f"C8 error: {e}")
        results.append(False)
    
    return results

def test_dashboard(admin_token):
    """Test (D) Dashboard"""
    results = []
    
    print_test("D: GET /api/admin/dashboard")
    try:
        resp = requests.get(f"{API_URL}/admin/dashboard", cookies={'yep_token': admin_token})
        data = resp.json()
        
        if resp.status_code != 200:
            print_fail(f"Expected 200, got {resp.status_code}: {data}")
            results.append(False)
        elif 'counts' not in data:
            print_fail(f"Expected 'counts' in response, got: {data.keys()}")
            results.append(False)
        elif 'impact' not in data:
            print_fail(f"Expected 'impact' in response, got: {data.keys()}")
            results.append(False)
        elif 'regions' not in data:
            print_fail(f"Expected 'regions' in response, got: {data.keys()}")
            results.append(False)
        else:
            counts = data['counts']
            impact = data['impact']
            regions = data['regions']
            
            # Verify structure
            required_counts = ['alumniTotal', 'alumniPublic', 'pendingAccounts', 'pendingProjects', 'contacts']
            missing_counts = [c for c in required_counts if c not in counts]
            
            if missing_counts:
                print_fail(f"Missing counts: {missing_counts}")
                results.append(False)
            elif len(impact) != 5:
                print_fail(f"Expected 5 impact items, got {len(impact)}")
                results.append(False)
            elif len(regions) != 8:
                print_fail(f"Expected 8 regions, got {len(regions)}")
                results.append(False)
            else:
                print_pass(f"Dashboard structure correct: counts={counts}, impact={len(impact)} items, regions={len(regions)} items")
                results.append(True)
    except Exception as e:
        print_fail(f"D error: {e}")
        results.append(False)
    
    return results

def test_integrity():
    """Test (E) Integrity - no _id or password_hash in responses"""
    results = []
    
    print_test("E: Integrity - verify no _id or password_hash in responses")
    
    # Get admin token
    try:
        login_resp = requests.post(f"{API_URL}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        admin_token = login_resp.cookies.get('yep_token')
    except Exception as e:
        print_fail(f"Cannot login as admin: {e}")
        return [False]
    
    # Test various endpoints
    endpoints = [
        ("GET", f"{API_URL}/alumni", None),
        ("GET", f"{API_URL}/admin/requests", admin_token),
        ("GET", f"{API_URL}/admin/dashboard", admin_token),
        ("GET", f"{API_URL}/admin/projects/pending", admin_token),
    ]
    
    all_clean = True
    for method, url, token in endpoints:
        try:
            cookies = {'yep_token': token} if token else {}
            resp = requests.get(url, cookies=cookies)
            data = resp.json()
            
            # Check for _id or password_hash in response
            data_str = json.dumps(data)
            
            if '"_id"' in data_str:
                print_fail(f"{url} contains '_id' in response (MongoDB leak!)")
                all_clean = False
            elif '"password_hash"' in data_str:
                print_fail(f"{url} contains 'password_hash' in response (security leak!)")
                all_clean = False
            else:
                print(f"  ✓ {url} clean (no _id or password_hash)")
        except Exception as e:
            print_fail(f"{url} error: {e}")
            all_clean = False
    
    if all_clean:
        print_pass("All endpoints clean: no _id or password_hash leaks")
        results.append(True)
    else:
        print_fail("Some endpoints have data leaks")
        results.append(False)
    
    # Verify final public alumni count
    print_test("E: Verify final public alumni count = 8")
    try:
        resp = requests.get(f"{API_URL}/alumni")
        data = resp.json()
        
        if len(data) != 8:
            print_fail(f"Expected 8 public alumni, got {len(data)}")
            results.append(False)
        else:
            print_pass(f"Final public alumni count: 8 (correct)")
            results.append(True)
    except Exception as e:
        print_fail(f"E error: {e}")
        results.append(False)
    
    return results

def main():
    print("\n" + "="*80)
    print("YEP NIGER PHASE 4 BACKEND TESTING")
    print("Account Validation + Project Validation + Admin Role + Dashboard")
    print("="*80)
    
    all_results = []
    admin_token = None
    
    # (A) Account Validation
    print("\n" + "="*80)
    print("SECTION A: ACCOUNT VALIDATION WORKFLOW")
    print("="*80)
    account_results, admin_token = test_account_validation()
    all_results.extend(account_results)
    
    if not admin_token:
        print_fail("Cannot continue without admin token")
        return
    
    # (B) Admin Role Enforcement
    print("\n" + "="*80)
    print("SECTION B: ADMIN ROLE ENFORCEMENT")
    print("="*80)
    role_results = test_admin_role_enforcement(admin_token)
    all_results.extend(role_results)
    
    # (C) Project Validation
    print("\n" + "="*80)
    print("SECTION C: PROJECT VALIDATION WORKFLOW")
    print("="*80)
    project_results = test_project_validation(admin_token)
    all_results.extend(project_results)
    
    # (D) Dashboard
    print("\n" + "="*80)
    print("SECTION D: DASHBOARD")
    print("="*80)
    dashboard_results = test_dashboard(admin_token)
    all_results.extend(dashboard_results)
    
    # (E) Integrity
    print("\n" + "="*80)
    print("SECTION E: INTEGRITY CHECKS")
    print("="*80)
    integrity_results = test_integrity()
    all_results.extend(integrity_results)
    
    # Cleanup
    print("\n" + "="*80)
    print("CLEANUP")
    print("="*80)
    cleanup_success = cleanup_test_data()
    
    # Summary
    print("\n" + "="*80)
    print("FINAL SUMMARY")
    print("="*80)
    passed = sum(all_results)
    total = len(all_results)
    print(f"\nTests Passed: {passed}/{total}")
    
    if passed == total and cleanup_success:
        print("\n🎉 ALL TESTS PASSED! Phase 4 validation workflows working correctly.")
    else:
        print(f"\n⚠️  {total - passed} test(s) failed. See details above.")
    
    print("\n" + "="*80)

if __name__ == "__main__":
    main()
