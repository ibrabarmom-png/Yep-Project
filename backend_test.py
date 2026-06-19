#!/usr/bin/env python3
"""
Backend API Test Suite for YEP Niger
Tests all GET and POST endpoints with exact document count verification
and duplicate detection.
"""

import requests
import json
from typing import Dict, List, Any

BASE_URL = "https://niger-future-leaders.preview.emergentagent.com/api"

def test_health():
    """Test GET /api/health"""
    print("\n" + "="*60)
    print("TEST: GET /api/health")
    print("="*60)
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=10)
        print(f"Status Code: {response.status_code}")
        data = response.json()
        print(f"Response: {json.dumps(data, indent=2)}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert data.get('status') == 'ok', f"Expected status='ok', got {data.get('status')}"
        print("✅ PASS: Health endpoint working")
        return True
    except Exception as e:
        print(f"❌ FAIL: {str(e)}")
        return False

def check_duplicates(docs: List[Dict], id_field: str = 'id') -> tuple[bool, List]:
    """Check for duplicate documents based on id field"""
    ids = [doc.get(id_field) for doc in docs if doc.get(id_field)]
    duplicates = [x for x in ids if ids.count(x) > 1]
    return len(duplicates) == 0, list(set(duplicates))

def check_objectid_leak(docs: List[Dict]) -> tuple[bool, List]:
    """Check if MongoDB _id is leaked in response"""
    leaked = [i for i, doc in enumerate(docs) if '_id' in doc]
    return len(leaked) == 0, leaked

def test_stats():
    """Test GET /api/stats - expect exactly 5 unique stats"""
    print("\n" + "="*60)
    print("TEST: GET /api/stats")
    print("="*60)
    try:
        response = requests.get(f"{BASE_URL}/stats", timeout=10)
        print(f"Status Code: {response.status_code}")
        data = response.json()
        print(f"Document Count: {len(data)}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert len(data) == 5, f"Expected exactly 5 stats, got {len(data)}"
        
        # Check for duplicates
        no_dups, dups = check_duplicates(data, 'key')
        if not no_dups:
            print(f"❌ DUPLICATE KEYS FOUND: {dups}")
            return False
        
        # Check for ObjectId leak
        no_leak, leaked = check_objectid_leak(data)
        if not no_leak:
            print(f"❌ MONGODB _id LEAKED in documents at indices: {leaked}")
            return False
        
        # Verify expected keys
        expected_keys = {'participants', 'projects', 'beneficiaries', 'regions', 'activities'}
        actual_keys = {doc['key'] for doc in data}
        assert actual_keys == expected_keys, f"Expected keys {expected_keys}, got {actual_keys}"
        
        # Verify structure
        for doc in data:
            assert 'id' in doc, "Missing 'id' field"
            assert 'key' in doc, "Missing 'key' field"
            assert 'value' in doc, "Missing 'value' field"
            assert 'label_fr' in doc, "Missing 'label_fr' field"
            assert 'label_en' in doc, "Missing 'label_en' field"
            assert 'icon' in doc, "Missing 'icon' field"
            assert 'order' in doc, "Missing 'order' field"
        
        print(f"Keys: {sorted(actual_keys)}")
        print("✅ PASS: Stats endpoint - 5 unique documents, no duplicates, no ObjectId leak")
        return True
    except Exception as e:
        print(f"❌ FAIL: {str(e)}")
        return False

def test_editions():
    """Test GET /api/editions - expect exactly 2 editions"""
    print("\n" + "="*60)
    print("TEST: GET /api/editions")
    print("="*60)
    try:
        response = requests.get(f"{BASE_URL}/editions", timeout=10)
        print(f"Status Code: {response.status_code}")
        data = response.json()
        print(f"Document Count: {len(data)}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert len(data) == 2, f"Expected exactly 2 editions, got {len(data)}"
        
        # Check for duplicates
        no_dups, dups = check_duplicates(data, 'id')
        if not no_dups:
            print(f"❌ DUPLICATE IDs FOUND: {dups}")
            return False
        
        # Check for ObjectId leak
        no_leak, leaked = check_objectid_leak(data)
        if not no_leak:
            print(f"❌ MONGODB _id LEAKED in documents at indices: {leaked}")
            return False
        
        # Verify years
        years = {doc['year'] for doc in data}
        expected_years = {'2023', '2025'}
        assert years == expected_years, f"Expected years {expected_years}, got {years}"
        
        # Verify structure
        for doc in data:
            assert 'id' in doc, "Missing 'id' field"
            assert 'year' in doc, "Missing 'year' field"
            assert 'title_fr' in doc, "Missing 'title_fr' field"
            assert 'title_en' in doc, "Missing 'title_en' field"
            assert 'description_fr' in doc, "Missing 'description_fr' field"
            assert 'description_en' in doc, "Missing 'description_en' field"
            assert 'objectives_fr' in doc and isinstance(doc['objectives_fr'], list), "objectives_fr must be array"
            assert 'objectives_en' in doc and isinstance(doc['objectives_en'], list), "objectives_en must be array"
            assert 'activities_fr' in doc and isinstance(doc['activities_fr'], list), "activities_fr must be array"
            assert 'activities_en' in doc and isinstance(doc['activities_en'], list), "activities_en must be array"
            assert 'results_fr' in doc and isinstance(doc['results_fr'], list), "results_fr must be array"
            assert 'results_en' in doc and isinstance(doc['results_en'], list), "results_en must be array"
            assert 'gallery' in doc and isinstance(doc['gallery'], list), "gallery must be array"
            assert 'cover' in doc, "Missing 'cover' field"
        
        print(f"Years: {sorted(years)}")
        print("✅ PASS: Editions endpoint - 2 unique documents, no duplicates, no ObjectId leak")
        return True
    except Exception as e:
        print(f"❌ FAIL: {str(e)}")
        return False

def test_alumni():
    """Test GET /api/alumni - expect exactly 8 alumni projects"""
    print("\n" + "="*60)
    print("TEST: GET /api/alumni")
    print("="*60)
    try:
        response = requests.get(f"{BASE_URL}/alumni", timeout=10)
        print(f"Status Code: {response.status_code}")
        data = response.json()
        print(f"Document Count: {len(data)}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert len(data) == 8, f"Expected exactly 8 alumni, got {len(data)}"
        
        # Check for duplicates
        no_dups, dups = check_duplicates(data, 'id')
        if not no_dups:
            print(f"❌ DUPLICATE IDs FOUND: {dups}")
            return False
        
        # Check for ObjectId leak
        no_leak, leaked = check_objectid_leak(data)
        if not no_leak:
            print(f"❌ MONGODB _id LEAKED in documents at indices: {leaked}")
            return False
        
        # Verify structure
        for doc in data:
            assert 'id' in doc, "Missing 'id' field"
            assert 'name' in doc, "Missing 'name' field"
            assert 'founder' in doc, "Missing 'founder' field"
            assert 'promotion' in doc, "Missing 'promotion' field"
            assert 'domain' in doc, "Missing 'domain' field"
            assert 'region' in doc, "Missing 'region' field"
            assert 'status' in doc, "Missing 'status' field"
            assert doc['status'] in ['idea', 'in_progress', 'launched'], f"Invalid status: {doc['status']}"
            assert 'description_fr' in doc, "Missing 'description_fr' field"
            assert 'description_en' in doc, "Missing 'description_en' field"
            assert 'image' in doc, "Missing 'image' field"
            assert 'socials' in doc, "Missing 'socials' field"
        
        print(f"Alumni projects: {[doc['name'] for doc in data]}")
        print("✅ PASS: Alumni endpoint - 8 unique documents, no duplicates, no ObjectId leak")
        return True
    except Exception as e:
        print(f"❌ FAIL: {str(e)}")
        return False

def test_testimonials():
    """Test GET /api/testimonials - expect exactly 5 testimonials"""
    print("\n" + "="*60)
    print("TEST: GET /api/testimonials")
    print("="*60)
    try:
        response = requests.get(f"{BASE_URL}/testimonials", timeout=10)
        print(f"Status Code: {response.status_code}")
        data = response.json()
        print(f"Document Count: {len(data)}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert len(data) == 5, f"Expected exactly 5 testimonials, got {len(data)}"
        
        # Check for duplicates
        no_dups, dups = check_duplicates(data, 'id')
        if not no_dups:
            print(f"❌ DUPLICATE IDs FOUND: {dups}")
            return False
        
        # Check for ObjectId leak
        no_leak, leaked = check_objectid_leak(data)
        if not no_leak:
            print(f"❌ MONGODB _id LEAKED in documents at indices: {leaked}")
            return False
        
        # Verify structure
        for doc in data:
            assert 'id' in doc, "Missing 'id' field"
            assert 'name' in doc, "Missing 'name' field"
            assert 'promotion' in doc, "Missing 'promotion' field"
            assert 'region' in doc, "Missing 'region' field"
            assert 'photo' in doc, "Missing 'photo' field"
            assert 'text_fr' in doc, "Missing 'text_fr' field"
            assert 'text_en' in doc, "Missing 'text_en' field"
        
        print("✅ PASS: Testimonials endpoint - 5 unique documents, no duplicates, no ObjectId leak")
        return True
    except Exception as e:
        print(f"❌ FAIL: {str(e)}")
        return False

def test_gallery():
    """Test GET /api/gallery - expect exactly 10 gallery items"""
    print("\n" + "="*60)
    print("TEST: GET /api/gallery")
    print("="*60)
    try:
        response = requests.get(f"{BASE_URL}/gallery", timeout=10)
        print(f"Status Code: {response.status_code}")
        data = response.json()
        print(f"Document Count: {len(data)}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert len(data) == 10, f"Expected exactly 10 gallery items, got {len(data)}"
        
        # Check for duplicates
        no_dups, dups = check_duplicates(data, 'id')
        if not no_dups:
            print(f"❌ DUPLICATE IDs FOUND: {dups}")
            return False
        
        # Check for ObjectId leak
        no_leak, leaked = check_objectid_leak(data)
        if not no_leak:
            print(f"❌ MONGODB _id LEAKED in documents at indices: {leaked}")
            return False
        
        # Verify structure
        for doc in data:
            assert 'id' in doc, "Missing 'id' field"
            assert 'type' in doc, "Missing 'type' field"
            assert 'category' in doc, "Missing 'category' field"
            assert 'src' in doc, "Missing 'src' field"
            assert 'title_fr' in doc, "Missing 'title_fr' field"
            assert 'title_en' in doc, "Missing 'title_en' field"
        
        print("✅ PASS: Gallery endpoint - 10 unique documents, no duplicates, no ObjectId leak")
        return True
    except Exception as e:
        print(f"❌ FAIL: {str(e)}")
        return False

def test_news():
    """Test GET /api/news - expect exactly 4 news articles sorted by date desc"""
    print("\n" + "="*60)
    print("TEST: GET /api/news")
    print("="*60)
    try:
        response = requests.get(f"{BASE_URL}/news", timeout=10)
        print(f"Status Code: {response.status_code}")
        data = response.json()
        print(f"Document Count: {len(data)}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert len(data) == 4, f"Expected exactly 4 news articles, got {len(data)}"
        
        # Check for duplicates
        no_dups, dups = check_duplicates(data, 'id')
        if not no_dups:
            print(f"❌ DUPLICATE IDs FOUND: {dups}")
            return False
        
        # Check for ObjectId leak
        no_leak, leaked = check_objectid_leak(data)
        if not no_leak:
            print(f"❌ MONGODB _id LEAKED in documents at indices: {leaked}")
            return False
        
        # Verify sorting (descending by date)
        dates = [doc['date'] for doc in data]
        assert dates == sorted(dates, reverse=True), f"News not sorted by date descending: {dates}"
        
        # Verify structure
        for doc in data:
            assert 'id' in doc, "Missing 'id' field"
            assert 'category' in doc, "Missing 'category' field"
            assert 'date' in doc, "Missing 'date' field"
            assert 'image' in doc, "Missing 'image' field"
            assert 'title_fr' in doc, "Missing 'title_fr' field"
            assert 'title_en' in doc, "Missing 'title_en' field"
            assert 'excerpt_fr' in doc, "Missing 'excerpt_fr' field"
            assert 'excerpt_en' in doc, "Missing 'excerpt_en' field"
            assert 'content_fr' in doc, "Missing 'content_fr' field"
            assert 'content_en' in doc, "Missing 'content_en' field"
        
        print(f"Dates (desc): {dates}")
        print("✅ PASS: News endpoint - 4 unique documents, sorted correctly, no duplicates, no ObjectId leak")
        return True
    except Exception as e:
        print(f"❌ FAIL: {str(e)}")
        return False

def test_regions():
    """Test GET /api/regions - expect exactly 8 Niger regions"""
    print("\n" + "="*60)
    print("TEST: GET /api/regions")
    print("="*60)
    try:
        response = requests.get(f"{BASE_URL}/regions", timeout=10)
        print(f"Status Code: {response.status_code}")
        data = response.json()
        print(f"Document Count: {len(data)}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert len(data) == 8, f"Expected exactly 8 regions, got {len(data)}"
        
        # Check for duplicates
        no_dups, dups = check_duplicates(data, 'id')
        if not no_dups:
            print(f"❌ DUPLICATE IDs FOUND: {dups}")
            return False
        
        # Check for ObjectId leak
        no_leak, leaked = check_objectid_leak(data)
        if not no_leak:
            print(f"❌ MONGODB _id LEAKED in documents at indices: {leaked}")
            return False
        
        # Verify structure
        for doc in data:
            assert 'id' in doc, "Missing 'id' field"
            assert 'name' in doc, "Missing 'name' field"
            assert 'x' in doc, "Missing 'x' field"
            assert 'y' in doc, "Missing 'y' field"
            assert 'participants' in doc, "Missing 'participants' field"
            assert 'projects' in doc, "Missing 'projects' field"
            assert 'beneficiaries' in doc, "Missing 'beneficiaries' field"
            assert 'photo' in doc, "Missing 'photo' field"
            assert 'testimonial_fr' in doc, "Missing 'testimonial_fr' field"
            assert 'testimonial_en' in doc, "Missing 'testimonial_en' field"
        
        region_names = [doc['name'] for doc in data]
        print(f"Regions: {sorted(region_names)}")
        print("✅ PASS: Regions endpoint - 8 unique documents, no duplicates, no ObjectId leak")
        return True
    except Exception as e:
        print(f"❌ FAIL: {str(e)}")
        return False

def test_contact_post():
    """Test POST /api/contact - verify it persists and returns success"""
    print("\n" + "="*60)
    print("TEST: POST /api/contact")
    print("="*60)
    try:
        # Test data
        contact_data = {
            "name": "Amina Diallo",
            "email": "amina.diallo@example.com",
            "phone": "+227 90 12 34 56",
            "subject": "Candidature YEP 2026",
            "message": "Je souhaite participer à la prochaine édition du Youth Empowerment Project."
        }
        
        response = requests.post(f"{BASE_URL}/contact", json=contact_data, timeout=10)
        print(f"Status Code: {response.status_code}")
        data = response.json()
        print(f"Response: {json.dumps(data, indent=2)}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert data.get('success') == True, f"Expected success=true, got {data.get('success')}"
        assert 'id' in data, "Missing 'id' in response"
        
        contact_id = data['id']
        print(f"Contact created with ID: {contact_id}")
        print("✅ PASS: Contact POST endpoint - submission successful")
        return True
    except Exception as e:
        print(f"❌ FAIL: {str(e)}")
        return False

def run_all_tests():
    """Run all backend tests and report results"""
    print("\n" + "="*60)
    print("YEP NIGER BACKEND API TEST SUITE")
    print("="*60)
    print(f"Base URL: {BASE_URL}")
    
    results = {
        "GET /api/health": test_health(),
        "GET /api/stats": test_stats(),
        "GET /api/editions": test_editions(),
        "GET /api/alumni": test_alumni(),
        "GET /api/testimonials": test_testimonials(),
        "GET /api/gallery": test_gallery(),
        "GET /api/news": test_news(),
        "GET /api/regions": test_regions(),
        "POST /api/contact": test_contact_post(),
    }
    
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test_name, result in results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status}: {test_name}")
    
    print(f"\nTotal: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 ALL TESTS PASSED!")
        return True
    else:
        print(f"\n⚠️  {total - passed} test(s) failed")
        return False

if __name__ == "__main__":
    success = run_all_tests()
    exit(0 if success else 1)
