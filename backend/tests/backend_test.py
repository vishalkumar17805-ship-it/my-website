import os, uuid, time
import pytest, requests

BASE = os.environ.get("REACT_APP_BACKEND_URL", "https://vishal-academy-3d.preview.emergentagent.com").rstrip("/")
API = f"{BASE}/api"
ADMIN = {"email": "admin@cybervishal.com", "password": "Admin@123"}
STUDENT = {"email": "student@cybervishal.com", "password": "Student@123"}

@pytest.fixture(scope="session")
def s(): return requests.Session()

@pytest.fixture(scope="session")
def admin_token(s):
    r = s.post(f"{API}/auth/login", json=ADMIN, timeout=30)
    assert r.status_code == 200, r.text
    return r.json()["access_token"]

@pytest.fixture(scope="session")
def student_token():
    r = requests.post(f"{API}/auth/login", json=STUDENT, timeout=30)
    assert r.status_code == 200, r.text
    return r.json()["access_token"]

def h(tok): return {"Authorization": f"Bearer {tok}"}

# -------- Public --------
def test_root():
    r = requests.get(f"{API}/", timeout=30)
    assert r.status_code == 200 and r.json().get("status") == "online"

def test_config():
    r = requests.get(f"{API}/config", timeout=30)
    assert r.status_code == 200
    assert r.json().get("whatsapp") == "919241736863"

# -------- Auth --------
def test_register_student(s):
    email = f"TEST_{uuid.uuid4().hex[:8]}@example.com"
    r = s.post(f"{API}/auth/register", json={"name":"T","email":email,"password":"Pass@123"}, timeout=30)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["email"] == email and data["role"] == "student" and data.get("access_token")
    # me via bearer
    me = requests.get(f"{API}/auth/me", headers=h(data["access_token"]), timeout=30)
    assert me.status_code == 200 and me.json()["email"] == email
    # duplicate
    d = requests.post(f"{API}/auth/register", json={"name":"T","email":email,"password":"Pass@123"}, timeout=30)
    assert d.status_code == 400

def test_login_admin_and_me(admin_token):
    me = requests.get(f"{API}/auth/me", headers=h(admin_token), timeout=30)
    assert me.status_code == 200 and me.json()["role"] == "admin"

def test_login_student_cookie():
    sess = requests.Session()
    r = sess.post(f"{API}/auth/login", json=STUDENT, timeout=30)
    assert r.status_code == 200
    # cookie-based me
    me = sess.get(f"{API}/auth/me", timeout=30)
    assert me.status_code == 200 and me.json()["role"] == "student"
    lo = sess.post(f"{API}/auth/logout", timeout=30)
    assert lo.status_code == 200

def test_login_invalid():
    r = requests.post(f"{API}/auth/login", json={"email":"nope@x.com","password":"x"}, timeout=30)
    assert r.status_code == 401

def test_me_no_auth():
    r = requests.get(f"{API}/auth/me", timeout=30)
    assert r.status_code == 401

# -------- Admin protection --------
def test_admin_forbidden_for_student(student_token):
    r = requests.get(f"{API}/admin/courses", headers=h(student_token), timeout=30)
    assert r.status_code == 403

def test_admin_requires_auth():
    r = requests.get(f"{API}/admin/courses", timeout=30)
    assert r.status_code == 401

# -------- Courses --------
def test_list_courses_public():
    r = requests.get(f"{API}/courses", timeout=30)
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list) and len(data) >= 4
    slugs = [c["slug"] for c in data]
    assert "ethical-hacking" in slugs

def test_get_course_by_slug():
    r = requests.get(f"{API}/courses/ethical-hacking", timeout=30)
    assert r.status_code == 200 and r.json()["slug"] == "ethical-hacking"

def test_course_not_found():
    r = requests.get(f"{API}/courses/does-not-exist", timeout=30)
    assert r.status_code == 404

def test_admin_course_crud(admin_token):
    slug = f"test-course-{uuid.uuid4().hex[:6]}"
    payload = {"title":"TEST Course","slug":slug,"description":"d","price_inr":100,"price_usd":2,"topics":["a"]}
    r = requests.post(f"{API}/admin/courses", json=payload, headers=h(admin_token), timeout=30)
    assert r.status_code == 200, r.text
    cid = r.json()["id"]
    # verify GET by slug
    g = requests.get(f"{API}/courses/{slug}", timeout=30)
    assert g.status_code == 200 and g.json()["title"] == "TEST Course"
    # update
    payload["title"] = "TEST Updated"
    u = requests.put(f"{API}/admin/courses/{cid}", json=payload, headers=h(admin_token), timeout=30)
    assert u.status_code == 200
    g2 = requests.get(f"{API}/courses/{slug}", timeout=30)
    assert g2.json()["title"] == "TEST Updated"
    # admin list
    al = requests.get(f"{API}/admin/courses", headers=h(admin_token), timeout=30)
    assert al.status_code == 200 and any(c["id"] == cid for c in al.json())
    # delete
    d = requests.delete(f"{API}/admin/courses/{cid}", headers=h(admin_token), timeout=30)
    assert d.status_code == 200

# -------- Blog --------
def test_blog_public():
    r = requests.get(f"{API}/blog", timeout=30)
    assert r.status_code == 200 and len(r.json()) >= 2

def test_blog_by_slug():
    r = requests.get(f"{API}/blog/top-10-cybersecurity-trends-2026", timeout=30)
    assert r.status_code == 200

def test_admin_blog_crud(admin_token):
    slug = f"test-blog-{uuid.uuid4().hex[:6]}"
    p = {"title":"TEST Post","slug":slug,"excerpt":"e","content":"<p>c</p>"}
    r = requests.post(f"{API}/admin/blog", json=p, headers=h(admin_token), timeout=30)
    assert r.status_code == 200
    bid = r.json()["id"]
    g = requests.get(f"{API}/blog/{slug}", timeout=30)
    assert g.status_code == 200
    d = requests.delete(f"{API}/admin/blog/{bid}", headers=h(admin_token), timeout=30)
    assert d.status_code == 200

# -------- Contact --------
def test_contact_public_and_admin(admin_token):
    payload = {"name":"TEST User","email":"test@example.com","subject":"Hi","message":"msg"}
    r = requests.post(f"{API}/contact", json=payload, timeout=30)
    assert r.status_code == 200 and r.json().get("ok")
    cid = r.json()["id"]
    al = requests.get(f"{API}/admin/contacts", headers=h(admin_token), timeout=30)
    assert al.status_code == 200 and any(c["id"] == cid for c in al.json())
    requests.delete(f"{API}/admin/contacts/{cid}", headers=h(admin_token), timeout=30)

# -------- Students --------
def test_admin_students(admin_token):
    r = requests.get(f"{API}/admin/students", headers=h(admin_token), timeout=30)
    assert r.status_code == 200
    assert any(u["email"] == "student@cybervishal.com" for u in r.json())

# -------- Attendance --------
def test_attendance_flow(admin_token, student_token):
    # get student id
    me = requests.get(f"{API}/auth/me", headers=h(student_token), timeout=30).json()
    sid = me["id"]
    courses = requests.get(f"{API}/courses", timeout=30).json()
    cid = courses[0]["id"]
    body = {"student_id": sid, "course_id": cid, "date":"2026-01-15", "status":"present", "note":"TEST"}
    r = requests.post(f"{API}/admin/attendance", json=body, headers=h(admin_token), timeout=30)
    assert r.status_code == 200
    al = requests.get(f"{API}/admin/attendance", headers=h(admin_token), timeout=30)
    assert al.status_code == 200
    rows = al.json()
    matches = [x for x in rows if x["student_id"] == sid and x.get("note") == "TEST"]
    assert matches and matches[0].get("student_name") == "Demo Student"
    assert matches[0].get("course_title")
    mine = requests.get(f"{API}/attendance/me", headers=h(student_token), timeout=30)
    assert mine.status_code == 200 and any(x.get("note") == "TEST" for x in mine.json())

# -------- Enrollments --------
def test_enrollments_me(student_token):
    r = requests.get(f"{API}/enrollments/me", headers=h(student_token), timeout=30)
    assert r.status_code == 200 and isinstance(r.json(), list)

# -------- Stripe --------
def test_stripe_checkout(student_token):
    courses = requests.get(f"{API}/courses", timeout=30).json()
    cid = courses[0]["id"]
    body = {"course_id": cid, "origin_url": "https://example.com", "use_crypto": False}
    r = requests.post(f"{API}/payments/stripe/checkout", json=body, headers=h(student_token), timeout=60)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data.get("session_id") and data.get("url")
    # status
    st = requests.get(f"{API}/payments/stripe/status/{data['session_id']}", timeout=30)
    assert st.status_code == 200 and st.json().get("session_id") == data["session_id"]

def test_stripe_checkout_crypto(student_token):
    courses = requests.get(f"{API}/courses", timeout=30).json()
    cid = courses[0]["id"]
    body = {"course_id": cid, "origin_url": "https://example.com", "use_crypto": True}
    r = requests.post(f"{API}/payments/stripe/checkout", json=body, headers=h(student_token), timeout=60)
    assert r.status_code == 200, r.text
    # verify currency stored as usd
    st = requests.get(f"{API}/payments/stripe/status/{r.json()['session_id']}", timeout=30)
    assert st.json().get("currency") == "usd"

def test_stripe_requires_auth():
    r = requests.post(f"{API}/payments/stripe/checkout", json={"course_id":"x","origin_url":"https://x.com"}, timeout=30)
    assert r.status_code == 401

# -------- Razorpay (mock mode) --------
def test_razorpay_order_and_verify(student_token):
    courses = requests.get(f"{API}/courses", timeout=30).json()
    cid = courses[0]["id"]
    r = requests.post(f"{API}/payments/razorpay/order", json={"course_id": cid}, headers=h(student_token), timeout=30)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data.get("mock") is True and data.get("order_id", "").startswith("order_mock_")
    v = requests.post(f"{API}/payments/razorpay/verify", json={
        "course_id": cid,
        "razorpay_order_id": data["order_id"],
        "razorpay_payment_id": f"pay_mock_{uuid.uuid4().hex[:10]}",
        "razorpay_signature": "sig_mock",
    }, headers=h(student_token), timeout=30)
    assert v.status_code == 200 and v.json().get("ok")
    # enrollment created
    en = requests.get(f"{API}/enrollments/me", headers=h(student_token), timeout=30).json()
    assert any(e["course_id"] == cid for e in en)
