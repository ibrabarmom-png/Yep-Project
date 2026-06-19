#!/usr/bin/env python3
"""
Backend API Test Suite for YEP Niger Alumni Self-Service
Tests registration, profile management, and published filter
"""

import requests
import json
from pymongo import MongoClient
import os

# Configuration
BASE_URL = "https://niger-future-leaders.preview.emergentagent.com/api"
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "your_database_name")

# Test accounts
TEST_ALUMNI_1 = {
    "name": "QA One",
    "email": "qa_alumni_1@test.com",
    "password": "secret123"
}

TEST_ALUMNI_2 = {
    "name": "QA Two",
    "email": "qa_alumni_2@test.com",
    "password": "secret123"
}

# Global variables to store tokens and IDs
qa1_token = None
qa1_user_id = None
qa1_profile_id = None
qa2_token = None
qa2_user_id = None
qa2_profile_id = None

def print_test(test_name):
    print(f"\n{'='*80}")
    print(f"TEST: {test_name}")
    print('='*80)

def print_pass(message):
    print(f"✅ PASS: {message}")

def print_fail(message):
    print(f"❌ FAIL: {message}")

def check_no_sensitive_fields(data, test_name):
    """Check that _id and password_hash are not in response"""
    data_str = json.dumps(data)
    if '_id' in data_str:
        print_fail(f"{test_name}: Response contains '_id' field")
        return False
    if 'password_hash' in data_str:
        print_fail(f"{test_name}: Response contains 'password_hash' field")
        return False
    print_pass(f"{test_name}: No sensitive fields (_id, password_hash) in response")
    return True

def test_1_register_qa_alumni_1():
    """Test 1: POST /api/auth/register with qa_alumni_1@test.com"""
    global qa1_token, qa1_user_id
    print_test("1. Register QA Alumni 1")
    
    try:
        response = requests.post(
            f"{BASE_URL}/auth/register",
            json=TEST_ALUMNI_1,
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text[:500]}")
        
        if response.status_code != 200:
            print_fail(f"Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        
        # Check response structure
        if 'user' not in data:
            print_fail("Response missing 'user' field")
            return False
        
        user = data['user']
        required_fields = ['id', 'email', 'name', 'role']
        for field in required_fields:
            if field not in user:
                print_fail(f"User object missing '{field}' field")
                return False
        
        # Check role is 'alumni'
        if user['role'] != 'alumni':
            print_fail(f"Expected role='alumni', got role='{user['role']}'")
            return False
        
        print_pass(f"User registered with role='alumni': {user['email']}")
        
        # Check cookie is set
        if 'yep_token' not in response.cookies:
            print_fail("httpOnly 'yep_token' cookie not set")
            return False
        
        qa1_token = response.cookies['yep_token']
        qa1_user_id = user['id']
        print_pass(f"httpOnly 'yep_token' cookie set")
        
        # Check no sensitive fields
        if not check_no_sensitive_fields(data, "Register"):
            return False
        
        print_pass("Registration successful for qa_alumni_1@test.com")
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_2_register_duplicate_email():
    """Test 2: Register duplicate email should return 409"""
    print_test("2. Register Duplicate Email (409)")
    
    try:
        response = requests.post(
            f"{BASE_URL}/auth/register",
            json=TEST_ALUMNI_1,
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code != 409:
            print_fail(f"Expected 409 Conflict, got {response.status_code}")
            return False
        
        print_pass("Duplicate email correctly rejected with 409")
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_3_register_short_password():
    """Test 3: Register with short password should return 400"""
    print_test("3. Register with Short Password (400)")
    
    try:
        response = requests.post(
            f"{BASE_URL}/auth/register",
            json={
                "name": "Test Short",
                "email": "short_password@test.com",
                "password": "123"
            },
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code != 400:
            print_fail(f"Expected 400 Bad Request, got {response.status_code}")
            return False
        
        print_pass("Short password correctly rejected with 400")
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_4_get_me_alumni_first_call():
    """Test 4: GET /api/me/alumni with qa_alumni_1 cookie (first call)"""
    global qa1_profile_id
    print_test("4. GET /api/me/alumni - First Call")
    
    try:
        cookies = {'yep_token': qa1_token}
        response = requests.get(
            f"{BASE_URL}/me/alumni",
            cookies=cookies,
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text[:500]}")
        
        if response.status_code != 200:
            print_fail(f"Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        
        if 'profile' not in data:
            print_fail("Response missing 'profile' field")
            return False
        
        profile = data['profile']
        
        # Check published is false
        if profile.get('published') != False:
            print_fail(f"Expected published=false, got published={profile.get('published')}")
            return False
        
        print_pass("Profile has published=false")
        
        # Check project object is present
        if 'project' not in profile:
            print_fail("Profile missing 'project' object")
            return False
        
        print_pass("Profile has 'project' object")
        
        # Store profile ID
        qa1_profile_id = profile.get('id')
        print_pass(f"Profile created with id: {qa1_profile_id}")
        
        # Check no sensitive fields
        if not check_no_sensitive_fields(data, "GET /me/alumni"):
            return False
        
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_5_get_me_alumni_second_call():
    """Test 5: GET /api/me/alumni second call - should return SAME profile (no duplicate)"""
    print_test("5. GET /api/me/alumni - Second Call (No Duplicate)")
    
    try:
        cookies = {'yep_token': qa1_token}
        response = requests.get(
            f"{BASE_URL}/me/alumni",
            cookies=cookies,
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code != 200:
            print_fail(f"Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        profile = data.get('profile', {})
        profile_id = profile.get('id')
        
        if profile_id != qa1_profile_id:
            print_fail(f"Profile ID changed! First: {qa1_profile_id}, Second: {profile_id}")
            return False
        
        print_pass(f"Same profile returned (id: {profile_id})")
        
        # Verify in DB that exactly ONE alumni doc has ownerId == qa1_user_id
        client = MongoClient(MONGO_URL)
        db = client[DB_NAME]
        count = db.alumni.count_documents({'ownerId': qa1_user_id})
        client.close()
        
        if count != 1:
            print_fail(f"Expected exactly 1 alumni doc for ownerId={qa1_user_id}, found {count}")
            return False
        
        print_pass(f"Verified in DB: exactly 1 alumni doc for ownerId={qa1_user_id}")
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_6_get_me_alumni_without_auth():
    """Test 6: GET /api/me/alumni WITHOUT auth should return 401"""
    print_test("6. GET /api/me/alumni Without Auth (401)")
    
    try:
        response = requests.get(
            f"{BASE_URL}/me/alumni",
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code != 401:
            print_fail(f"Expected 401 Unauthorized, got {response.status_code}")
            return False
        
        print_pass("Correctly rejected with 401 without auth")
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_7_put_me_alumni_update_and_publish():
    """Test 7: PUT /api/me/alumni to update profile and set published=true"""
    print_test("7. PUT /api/me/alumni - Update and Publish")
    
    try:
        cookies = {'yep_token': qa1_token}
        update_data = {
            "name": "QA One",
            "region": "Maradi",
            "promotion": "2025",
            "bio_fr": "bio",
            "project": {
                "name": "QA Project",
                "domain": "Leadership",
                "status": "launched",
                "photos": [],
                "results_fr": ["r1"],
                "results_en": ["r1"]
            },
            "published": True
        }
        
        response = requests.put(
            f"{BASE_URL}/me/alumni",
            json=update_data,
            cookies=cookies,
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text[:500]}")
        
        if response.status_code != 200:
            print_fail(f"Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        profile = data.get('profile', {})
        
        # Verify updates
        if profile.get('region') != 'Maradi':
            print_fail(f"Expected region='Maradi', got '{profile.get('region')}'")
            return False
        
        if profile.get('published') != True:
            print_fail(f"Expected published=true, got {profile.get('published')}")
            return False
        
        project = profile.get('project', {})
        if project.get('name') != 'QA Project':
            print_fail(f"Expected project.name='QA Project', got '{project.get('name')}'")
            return False
        
        print_pass("Profile updated: region=Maradi, published=true, project.name=QA Project")
        
        # Check no sensitive fields
        if not check_no_sensitive_fields(data, "PUT /me/alumni"):
            return False
        
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_8_public_alumni_includes_published():
    """Test 8: Public GET /api/alumni should now INCLUDE 'QA One' (published)"""
    print_test("8. Public GET /api/alumni - Includes Published QA One")
    
    try:
        response = requests.get(
            f"{BASE_URL}/alumni",
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code != 200:
            print_fail(f"Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        
        if not isinstance(data, list):
            print_fail("Expected array response")
            return False
        
        # Should be 9 (8 seed + 1 QA One)
        if len(data) != 9:
            print_fail(f"Expected 9 alumni (8 seed + 1 QA), got {len(data)}")
            return False
        
        print_pass(f"Alumni count is 9 (8 seed + 1 QA)")
        
        # Check if QA One is in the list
        qa_one_found = False
        for alumni in data:
            if alumni.get('name') == 'QA One':
                qa_one_found = True
                break
        
        if not qa_one_found:
            print_fail("'QA One' not found in public alumni list")
            return False
        
        print_pass("'QA One' found in public alumni list")
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_9_unpublish_and_verify_removed():
    """Test 9: PUT published=false, then verify removed from public list"""
    print_test("9. Unpublish QA One - Verify Removed from Public")
    
    try:
        cookies = {'yep_token': qa1_token}
        
        # Unpublish
        response = requests.put(
            f"{BASE_URL}/me/alumni",
            json={"published": False},
            cookies=cookies,
            timeout=10
        )
        
        print(f"Unpublish Status Code: {response.status_code}")
        
        if response.status_code != 200:
            print_fail(f"Expected 200, got {response.status_code}")
            return False
        
        # Check public list
        response = requests.get(
            f"{BASE_URL}/alumni",
            timeout=10
        )
        
        data = response.json()
        
        # Should be back to 8 (only seed alumni)
        if len(data) != 8:
            print_fail(f"Expected 8 alumni (seed only), got {len(data)}")
            return False
        
        print_pass(f"Alumni count back to 8 (seed only)")
        
        # Check QA One is NOT in the list
        for alumni in data:
            if alumni.get('name') == 'QA One':
                print_fail("'QA One' still in public list after unpublishing")
                return False
        
        print_pass("'QA One' correctly removed from public alumni list")
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_10_register_qa_alumni_2():
    """Test 10: Register second test account qa_alumni_2@test.com"""
    global qa2_token, qa2_user_id
    print_test("10. Register QA Alumni 2")
    
    try:
        response = requests.post(
            f"{BASE_URL}/auth/register",
            json=TEST_ALUMNI_2,
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code != 200:
            print_fail(f"Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        user = data.get('user', {})
        
        if user.get('role') != 'alumni':
            print_fail(f"Expected role='alumni', got '{user.get('role')}'")
            return False
        
        qa2_token = response.cookies.get('yep_token')
        qa2_user_id = user.get('id')
        
        print_pass(f"QA Alumni 2 registered: {user.get('email')}")
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_11_isolation_qa2_update():
    """Test 11: Update QA Alumni 2 profile with name 'QA Two'"""
    global qa2_profile_id
    print_test("11. Isolation Test - Update QA Alumni 2")
    
    try:
        cookies = {'yep_token': qa2_token}
        
        # First get to create profile
        response = requests.get(
            f"{BASE_URL}/me/alumni",
            cookies=cookies,
            timeout=10
        )
        
        if response.status_code == 200:
            profile = response.json().get('profile', {})
            qa2_profile_id = profile.get('id')
        
        # Update with name "QA Two"
        response = requests.put(
            f"{BASE_URL}/me/alumni",
            json={"name": "QA Two", "region": "Niamey"},
            cookies=cookies,
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code != 200:
            print_fail(f"Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        profile = data.get('profile', {})
        
        if profile.get('name') != 'QA Two':
            print_fail(f"Expected name='QA Two', got '{profile.get('name')}'")
            return False
        
        print_pass("QA Alumni 2 profile updated with name='QA Two'")
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_12_isolation_qa1_unchanged():
    """Test 12: Verify QA Alumni 1 profile still shows 'QA One' (not overwritten)"""
    print_test("12. Isolation Test - QA Alumni 1 Unchanged")
    
    try:
        cookies = {'yep_token': qa1_token}
        response = requests.get(
            f"{BASE_URL}/me/alumni",
            cookies=cookies,
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code != 200:
            print_fail(f"Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        profile = data.get('profile', {})
        
        if profile.get('name') != 'QA One':
            print_fail(f"QA Alumni 1 profile overwritten! Expected 'QA One', got '{profile.get('name')}'")
            return False
        
        print_pass("QA Alumni 1 profile unchanged (name='QA One')")
        
        # Verify ownerId scoping in DB
        client = MongoClient(MONGO_URL)
        db = client[DB_NAME]
        
        qa1_profile = db.alumni.find_one({'ownerId': qa1_user_id})
        qa2_profile = db.alumni.find_one({'ownerId': qa2_user_id})
        
        client.close()
        
        if not qa1_profile or not qa2_profile:
            print_fail("Could not find both profiles in DB")
            return False
        
        if qa1_profile.get('name') != 'QA One':
            print_fail(f"DB: QA1 profile name incorrect: {qa1_profile.get('name')}")
            return False
        
        if qa2_profile.get('name') != 'QA Two':
            print_fail(f"DB: QA2 profile name incorrect: {qa2_profile.get('name')}")
            return False
        
        print_pass("DB verification: Both profiles correctly scoped by ownerId")
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def cleanup_test_data():
    """Cleanup: Delete test users and their alumni docs from MongoDB"""
    print_test("CLEANUP - Delete Test Data")
    
    try:
        client = MongoClient(MONGO_URL)
        db = client[DB_NAME]
        
        # Delete test users
        result_users = db.users.delete_many({
            'email': {'$in': ['qa_alumni_1@test.com', 'qa_alumni_2@test.com']}
        })
        print(f"Deleted {result_users.deleted_count} test users")
        
        # Delete their alumni profiles
        result_alumni = db.alumni.delete_many({
            'ownerId': {'$in': [qa1_user_id, qa2_user_id]}
        })
        print(f"Deleted {result_alumni.deleted_count} test alumni profiles")
        
        # Verify final state
        total_users = db.users.count_documents({})
        total_alumni = db.alumni.count_documents({})
        published_alumni = db.alumni.count_documents({'published': True})
        
        print(f"\nFinal State:")
        print(f"  Total users: {total_users}")
        print(f"  Total alumni docs: {total_alumni}")
        print(f"  Published alumni: {published_alumni}")
        
        # Should have 1 user (admin) and 8 published alumni
        if total_users != 1:
            print_fail(f"Expected 1 user (admin), found {total_users}")
            client.close()
            return False
        
        if published_alumni != 8:
            print_fail(f"Expected 8 published alumni, found {published_alumni}")
            client.close()
            return False
        
        # Verify admin user exists
        admin = db.users.find_one({'email': 'admin@yepniger.org'})
        if not admin:
            print_fail("Admin user not found!")
            client.close()
            return False
        
        print_pass("Final state verified: 1 user (admin), 8 published alumni")
        
        client.close()
        return True
        
    except Exception as e:
        print_fail(f"Cleanup exception: {str(e)}")
        return False

def main():
    print("\n" + "="*80)
    print("YEP NIGER ALUMNI SELF-SERVICE BACKEND TEST SUITE")
    print("="*80)
    
    results = []
    
    # Run all tests
    results.append(("1. Register QA Alumni 1", test_1_register_qa_alumni_1()))
    results.append(("2. Duplicate Email (409)", test_2_register_duplicate_email()))
    results.append(("3. Short Password (400)", test_3_register_short_password()))
    results.append(("4. GET /me/alumni First Call", test_4_get_me_alumni_first_call()))
    results.append(("5. GET /me/alumni Second Call (No Duplicate)", test_5_get_me_alumni_second_call()))
    results.append(("6. GET /me/alumni Without Auth (401)", test_6_get_me_alumni_without_auth()))
    results.append(("7. PUT /me/alumni Update and Publish", test_7_put_me_alumni_update_and_publish()))
    results.append(("8. Public Alumni Includes Published", test_8_public_alumni_includes_published()))
    results.append(("9. Unpublish and Verify Removed", test_9_unpublish_and_verify_removed()))
    results.append(("10. Register QA Alumni 2", test_10_register_qa_alumni_2()))
    results.append(("11. Isolation - Update QA Alumni 2", test_11_isolation_qa2_update()))
    results.append(("12. Isolation - QA Alumni 1 Unchanged", test_12_isolation_qa1_unchanged()))
    results.append(("CLEANUP", cleanup_test_data()))
    
    # Summary
    print("\n" + "="*80)
    print("TEST SUMMARY")
    print("="*80)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status}: {test_name}")
    
    print("\n" + "="*80)
    print(f"TOTAL: {passed}/{total} tests passed")
    print("="*80)
    
    if passed == total:
        print("\n🎉 ALL TESTS PASSED!")
        return 0
    else:
        print(f"\n⚠️  {total - passed} test(s) failed")
        return 1

if __name__ == "__main__":
    exit(main())
