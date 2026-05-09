from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import uuid
import logging
import asyncio
import secrets
from datetime import datetime, timezone, timedelta
from typing import List, Optional

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from fastapi.responses import JSONResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field

# -------- Config --------
JWT_ALGO = "HS256"
ACCESS_EXPIRE_MIN = 60 * 24  # 1 day for convenience
REFRESH_EXPIRE_DAYS = 7

mongo_url = os.environ["MONGO_URL"]
db_name = os.environ["DB_NAME"]
client = AsyncIOMotorClient(mongo_url)
db = client[db_name]

logger = logging.getLogger("cybervishal")
logging.basicConfig(level=logging.INFO)

# -------- App --------
app = FastAPI(title="Cyber Vishal Academy API")
api = APIRouter(prefix="/api")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------- Helpers --------
def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()

def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False

def jwt_secret() -> str:
    return os.environ["JWT_SECRET"]

def create_access_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id, "email": email, "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=ACCESS_EXPIRE_MIN),
        "type": "access",
    }
    return jwt.encode(payload, jwt_secret(), algorithm=JWT_ALGO)

def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=REFRESH_EXPIRE_DAYS),
        "type": "refresh",
    }
    return jwt.encode(payload, jwt_secret(), algorithm=JWT_ALGO)

def set_auth_cookies(response: Response, access: str, refresh: str):
    response.set_cookie("access_token", access, httponly=True, secure=True, samesite="none", max_age=ACCESS_EXPIRE_MIN * 60, path="/")
    response.set_cookie("refresh_token", refresh, httponly=True, secure=True, samesite="none", max_age=REFRESH_EXPIRE_DAYS * 86400, path="/")

def clear_auth_cookies(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        raise HTTPException(401, "Not authenticated")
    try:
        payload = jwt.decode(token, jwt_secret(), algorithms=[JWT_ALGO])
        if payload.get("type") != "access":
            raise HTTPException(401, "Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(401, "User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid token")

async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(403, "Admin access required")
    return user

def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()

# -------- Models --------
class RegisterIn(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = ""

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class CourseIn(BaseModel):
    title: str
    slug: str
    description: str
    long_description: str = ""
    price_inr: float
    price_usd: float
    duration: str = ""
    level: str = "Beginner"
    image_url: str = ""
    topics: List[str] = []
    published: bool = True

class BlogIn(BaseModel):
    title: str
    slug: str
    excerpt: str
    content: str
    cover_image: str = ""
    author: str = "Cyber Vishal"
    published: bool = True

class ContactIn(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = ""
    subject: str
    message: str

class AttendanceIn(BaseModel):
    student_id: str
    course_id: str
    date: str  # YYYY-MM-DD
    status: str = "present"  # present | absent | late
    note: Optional[str] = ""

class CheckoutIn(BaseModel):
    course_id: str
    origin_url: str
    use_crypto: bool = False

class RazorpayOrderIn(BaseModel):
    course_id: str

class RazorpayVerifyIn(BaseModel):
    course_id: str
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str

# -------- Email helper --------
async def send_email_safe(to: str, subject: str, html: str) -> bool:
    key = os.environ.get("RESEND_API_KEY", "").strip()
    if not key:
        logger.info(f"[EMAIL-MOCK] to={to} subject={subject}")
        return False
    try:
        import resend
        resend.api_key = key
        params = {
            "from": os.environ.get("SENDER_EMAIL", "onboarding@resend.dev"),
            "to": [to],
            "subject": subject,
            "html": html,
        }
        await asyncio.to_thread(resend.Emails.send, params)
        return True
    except Exception as e:
        logger.error(f"Resend failed: {e}")
        return False

# -------- Public --------
@api.get("/")
async def root():
    return {"app": "Cyber Vishal Academy", "status": "online"}

@api.get("/config")
async def public_config():
    return {
        "whatsapp": os.environ.get("WHATSAPP_NUMBER", ""),
        "razorpay_key_id": os.environ.get("RAZORPAY_KEY_ID", ""),
    }

# -------- Auth Routes --------
@api.post("/auth/register")
async def register(body: RegisterIn, response: Response):
    email = body.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(400, "Email already registered")
    uid = str(uuid.uuid4())
    doc = {
        "id": uid,
        "email": email,
        "name": body.name,
        "phone": body.phone or "",
        "role": "student",
        "password_hash": hash_password(body.password),
        "created_at": now_iso(),
    }
    await db.users.insert_one(doc)
    access = create_access_token(uid, email, "student")
    refresh = create_refresh_token(uid)
    set_auth_cookies(response, access, refresh)
    # welcome email (non-blocking mock if no key)
    asyncio.create_task(send_email_safe(
        email,
        "Welcome to Cyber Vishal Academy",
        f"<h2>Welcome, {body.name}!</h2><p>Your account has been created at Cyber Vishal Academy. Happy learning!</p>"
    ))
    return {"id": uid, "email": email, "name": body.name, "role": "student", "access_token": access}

@api.post("/auth/login")
async def login(body: LoginIn, response: Response):
    email = body.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user.get("password_hash", "")):
        raise HTTPException(401, "Invalid credentials")
    access = create_access_token(user["id"], email, user["role"])
    refresh = create_refresh_token(user["id"])
    set_auth_cookies(response, access, refresh)
    return {
        "id": user["id"],
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
        "access_token": access,
    }

@api.post("/auth/logout")
async def logout(response: Response):
    clear_auth_cookies(response)
    return {"ok": True}

@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return user

# -------- Courses --------
@api.get("/courses")
async def list_courses():
    items = await db.courses.find({"published": True}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return items

@api.get("/courses/{slug}")
async def get_course(slug: str):
    c = await db.courses.find_one({"slug": slug}, {"_id": 0})
    if not c:
        raise HTTPException(404, "Course not found")
    return c

@api.post("/admin/courses")
async def create_course(body: CourseIn, _: dict = Depends(require_admin)):
    if await db.courses.find_one({"slug": body.slug}):
        raise HTTPException(400, "Slug already exists")
    doc = body.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["created_at"] = now_iso()
    await db.courses.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api.put("/admin/courses/{course_id}")
async def update_course(course_id: str, body: CourseIn, _: dict = Depends(require_admin)):
    upd = body.model_dump()
    r = await db.courses.update_one({"id": course_id}, {"$set": upd})
    if r.matched_count == 0:
        raise HTTPException(404, "Not found")
    return {"ok": True}

@api.delete("/admin/courses/{course_id}")
async def delete_course(course_id: str, _: dict = Depends(require_admin)):
    await db.courses.delete_one({"id": course_id})
    return {"ok": True}

@api.get("/admin/courses")
async def admin_list_courses(_: dict = Depends(require_admin)):
    return await db.courses.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)

# -------- Blog --------
@api.get("/blog")
async def list_blog():
    return await db.blog.find({"published": True}, {"_id": 0}).sort("created_at", -1).to_list(200)

@api.get("/blog/{slug}")
async def get_blog(slug: str):
    b = await db.blog.find_one({"slug": slug}, {"_id": 0})
    if not b:
        raise HTTPException(404, "Not found")
    return b

@api.post("/admin/blog")
async def create_blog(body: BlogIn, _: dict = Depends(require_admin)):
    if await db.blog.find_one({"slug": body.slug}):
        raise HTTPException(400, "Slug exists")
    doc = body.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["created_at"] = now_iso()
    await db.blog.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api.delete("/admin/blog/{blog_id}")
async def delete_blog(blog_id: str, _: dict = Depends(require_admin)):
    await db.blog.delete_one({"id": blog_id})
    return {"ok": True}

@api.get("/admin/blog")
async def admin_list_blog(_: dict = Depends(require_admin)):
    return await db.blog.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)

# -------- Contact --------
@api.post("/contact")
async def contact(body: ContactIn):
    doc = body.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["created_at"] = now_iso()
    doc["read"] = False
    await db.contacts.insert_one(doc)
    # email notifications
    admin_email = os.environ.get("CONTACT_EMAIL", "")
    html = f"""
    <h3>New Contact Submission</h3>
    <p><b>Name:</b> {body.name}</p>
    <p><b>Email:</b> {body.email}</p>
    <p><b>Phone:</b> {body.phone or '-'}</p>
    <p><b>Subject:</b> {body.subject}</p>
    <p><b>Message:</b></p><p>{body.message}</p>
    """
    if admin_email:
        asyncio.create_task(send_email_safe(admin_email, f"[Cyber Vishal] {body.subject}", html))
    asyncio.create_task(send_email_safe(body.email, "We received your message", f"<p>Hi {body.name}, thanks for contacting Cyber Vishal Academy. We will get back shortly.</p>"))
    return {"ok": True, "id": doc["id"]}

@api.get("/admin/contacts")
async def list_contacts(_: dict = Depends(require_admin)):
    return await db.contacts.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)

@api.delete("/admin/contacts/{cid}")
async def delete_contact(cid: str, _: dict = Depends(require_admin)):
    await db.contacts.delete_one({"id": cid})
    return {"ok": True}

# -------- Students (admin) --------
@api.get("/admin/students")
async def list_students(_: dict = Depends(require_admin)):
    return await db.users.find({"role": "student"}, {"_id": 0, "password_hash": 0}).sort("created_at", -1).to_list(500)

# -------- Enrollments --------
@api.get("/enrollments/me")
async def my_enrollments(user: dict = Depends(get_current_user)):
    rows = await db.enrollments.find({"user_id": user["id"]}, {"_id": 0}).to_list(200)
    # join course
    out = []
    for r in rows:
        c = await db.courses.find_one({"id": r["course_id"]}, {"_id": 0})
        if c:
            out.append({**r, "course": c})
    return out

async def ensure_enrollment(user_id: str, course_id: str, payment_id: str, method: str):
    existing = await db.enrollments.find_one({"user_id": user_id, "course_id": course_id})
    if existing:
        return
    await db.enrollments.insert_one({
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "course_id": course_id,
        "payment_id": payment_id,
        "method": method,
        "created_at": now_iso(),
    })

# -------- Attendance --------
@api.post("/admin/attendance")
async def mark_attendance(body: AttendanceIn, _: dict = Depends(require_admin)):
    doc = body.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["created_at"] = now_iso()
    await db.attendance.insert_one(doc)
    return {"ok": True, "id": doc["id"]}

@api.get("/admin/attendance")
async def admin_list_attendance(_: dict = Depends(require_admin)):
    rows = await db.attendance.find({}, {"_id": 0}).sort("date", -1).to_list(1000)
    # enrich with student + course names
    for r in rows:
        u = await db.users.find_one({"id": r["student_id"]}, {"_id": 0, "name": 1, "email": 1})
        c = await db.courses.find_one({"id": r["course_id"]}, {"_id": 0, "title": 1})
        r["student_name"] = u.get("name") if u else "Unknown"
        r["student_email"] = u.get("email") if u else ""
        r["course_title"] = c.get("title") if c else ""
    return rows

@api.get("/attendance/me")
async def my_attendance(user: dict = Depends(get_current_user)):
    rows = await db.attendance.find({"student_id": user["id"]}, {"_id": 0}).sort("date", -1).to_list(500)
    for r in rows:
        c = await db.courses.find_one({"id": r["course_id"]}, {"_id": 0, "title": 1})
        r["course_title"] = c.get("title") if c else ""
    return rows

# -------- Stripe Payments --------
@api.post("/payments/stripe/checkout")
async def stripe_checkout(body: CheckoutIn, request: Request, user: dict = Depends(get_current_user)):
    course = await db.courses.find_one({"id": body.course_id}, {"_id": 0})
    if not course:
        raise HTTPException(404, "Course not found")
    try:
        from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionRequest
    except Exception as e:
        raise HTTPException(500, f"Stripe lib missing: {e}")
    api_key = os.environ.get("STRIPE_API_KEY", "")
    host_url = str(request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)

    success_url = f"{body.origin_url}/payment/status?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{body.origin_url}/courses/{course['slug']}"

    amount = float(course["price_usd"]) if body.use_crypto else float(course["price_inr"])
    currency = "usd" if body.use_crypto else "inr"
    payment_methods = ["card", "crypto"] if body.use_crypto else ["card"]

    req = CheckoutSessionRequest(
        amount=amount,
        currency=currency,
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "user_id": user["id"],
            "course_id": course["id"],
            "course_title": course["title"],
        },
        payment_methods=payment_methods,
    )
    session = await checkout.create_checkout_session(req)
    await db.payment_transactions.insert_one({
        "id": str(uuid.uuid4()),
        "session_id": session.session_id,
        "user_id": user["id"],
        "course_id": course["id"],
        "amount": amount,
        "currency": currency,
        "method": "stripe_crypto" if body.use_crypto else "stripe",
        "payment_status": "initiated",
        "status": "open",
        "created_at": now_iso(),
    })
    return {"url": session.url, "session_id": session.session_id}

@api.get("/payments/stripe/status/{session_id}")
async def stripe_status(session_id: str, request: Request):
    txn = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not txn:
        raise HTTPException(404, "Session not found")
    try:
        from emergentintegrations.payments.stripe.checkout import StripeCheckout
    except Exception:
        return txn
    api_key = os.environ.get("STRIPE_API_KEY", "")
    host_url = str(request.base_url).rstrip("/")
    checkout = StripeCheckout(api_key=api_key, webhook_url=f"{host_url}/api/webhook/stripe")
    try:
        status = await checkout.get_checkout_status(session_id)
    except Exception as e:
        logger.error(f"stripe status error: {e}")
        return txn
    await db.payment_transactions.update_one(
        {"session_id": session_id},
        {"$set": {"payment_status": status.payment_status, "status": status.status, "updated_at": now_iso()}},
    )
    # idempotent enroll
    if status.payment_status == "paid" and txn.get("payment_status") != "paid":
        await ensure_enrollment(txn["user_id"], txn["course_id"], session_id, txn["method"])
    txn["payment_status"] = status.payment_status
    txn["status"] = status.status
    return txn

@api.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    try:
        from emergentintegrations.payments.stripe.checkout import StripeCheckout
    except Exception:
        return {"ok": False}
    api_key = os.environ.get("STRIPE_API_KEY", "")
    host_url = str(request.base_url).rstrip("/")
    checkout = StripeCheckout(api_key=api_key, webhook_url=f"{host_url}/api/webhook/stripe")
    body = await request.body()
    sig = request.headers.get("Stripe-Signature", "")
    try:
        evt = await checkout.handle_webhook(body, sig)
    except Exception as e:
        logger.error(f"webhook err: {e}")
        return {"ok": False}
    if evt and evt.payment_status == "paid":
        txn = await db.payment_transactions.find_one({"session_id": evt.session_id})
        if txn and txn.get("payment_status") != "paid":
            await db.payment_transactions.update_one({"session_id": evt.session_id}, {"$set": {"payment_status": "paid", "status": "complete"}})
            await ensure_enrollment(txn["user_id"], txn["course_id"], evt.session_id, txn.get("method", "stripe"))
    return {"ok": True}

# -------- Razorpay --------
@api.post("/payments/razorpay/order")
async def razorpay_order(body: RazorpayOrderIn, user: dict = Depends(get_current_user)):
    course = await db.courses.find_one({"id": body.course_id}, {"_id": 0})
    if not course:
        raise HTTPException(404, "Course not found")
    key_id = os.environ.get("RAZORPAY_KEY_ID", "")
    key_secret = os.environ.get("RAZORPAY_KEY_SECRET", "")
    if not key_id or "placeholder" in key_id:
        # test-mode placeholder: return a mock order
        mock_id = f"order_mock_{uuid.uuid4().hex[:12]}"
        await db.payment_transactions.insert_one({
            "id": str(uuid.uuid4()),
            "session_id": mock_id,
            "user_id": user["id"],
            "course_id": course["id"],
            "amount": float(course["price_inr"]),
            "currency": "inr",
            "method": "razorpay_mock",
            "payment_status": "initiated",
            "status": "open",
            "created_at": now_iso(),
        })
        return {"order_id": mock_id, "amount": int(course["price_inr"] * 100), "currency": "INR", "key_id": key_id, "mock": True}
    try:
        import razorpay
        rclient = razorpay.Client(auth=(key_id, key_secret))
        order = rclient.order.create({
            "amount": int(course["price_inr"] * 100),
            "currency": "INR",
            "receipt": f"course_{course['id'][:8]}_{user['id'][:8]}",
            "notes": {"course_id": course["id"], "user_id": user["id"]},
        })
        await db.payment_transactions.insert_one({
            "id": str(uuid.uuid4()),
            "session_id": order["id"],
            "user_id": user["id"],
            "course_id": course["id"],
            "amount": float(course["price_inr"]),
            "currency": "inr",
            "method": "razorpay",
            "payment_status": "initiated",
            "status": "open",
            "created_at": now_iso(),
        })
        return {"order_id": order["id"], "amount": order["amount"], "currency": order["currency"], "key_id": key_id, "mock": False}
    except Exception as e:
        raise HTTPException(500, f"Razorpay error: {e}")

@api.post("/payments/razorpay/verify")
async def razorpay_verify(body: RazorpayVerifyIn, user: dict = Depends(get_current_user)):
    key_id = os.environ.get("RAZORPAY_KEY_ID", "")
    key_secret = os.environ.get("RAZORPAY_KEY_SECRET", "")
    if not key_id or "placeholder" in key_id:
        # mock verify - accept
        await db.payment_transactions.update_one(
            {"session_id": body.razorpay_order_id},
            {"$set": {"payment_status": "paid", "status": "complete", "payment_id": body.razorpay_payment_id}},
        )
        await ensure_enrollment(user["id"], body.course_id, body.razorpay_payment_id, "razorpay_mock")
        return {"ok": True, "mock": True}
    try:
        import razorpay
        rclient = razorpay.Client(auth=(key_id, key_secret))
        rclient.utility.verify_payment_signature({
            "razorpay_order_id": body.razorpay_order_id,
            "razorpay_payment_id": body.razorpay_payment_id,
            "razorpay_signature": body.razorpay_signature,
        })
    except Exception as e:
        raise HTTPException(400, f"Signature verification failed: {e}")
    await db.payment_transactions.update_one(
        {"session_id": body.razorpay_order_id},
        {"$set": {"payment_status": "paid", "status": "complete", "payment_id": body.razorpay_payment_id}},
    )
    await ensure_enrollment(user["id"], body.course_id, body.razorpay_payment_id, "razorpay")
    return {"ok": True}

# -------- Startup seed --------
@app.on_event("startup")
async def on_startup():
    # indexes
    try:
        await db.users.create_index("email", unique=True)
        await db.users.create_index("id", unique=True)
        await db.courses.create_index("slug", unique=True)
        await db.blog.create_index("slug", unique=True)
    except Exception as e:
        logger.warning(f"index err: {e}")

    admin_email = os.environ.get("ADMIN_EMAIL", "admin@cybervishal.com").lower()
    admin_pw = os.environ.get("ADMIN_PASSWORD", "Admin@123")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "name": "Admin",
            "phone": "",
            "role": "admin",
            "password_hash": hash_password(admin_pw),
            "created_at": now_iso(),
        })
        logger.info(f"Seeded admin: {admin_email}")
    elif not verify_password(admin_pw, existing.get("password_hash", "")):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_pw), "role": "admin"}})

    # seed demo student
    demo_email = "student@cybervishal.com"
    if not await db.users.find_one({"email": demo_email}):
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": demo_email,
            "name": "Demo Student",
            "phone": "",
            "role": "student",
            "password_hash": hash_password("Student@123"),
            "created_at": now_iso(),
        })

    # seed demo courses
    if await db.courses.count_documents({}) == 0:
        demo_courses = [
            {
                "id": str(uuid.uuid4()),
                "title": "Certified Ethical Hacking (CEH)",
                "slug": "ethical-hacking",
                "description": "Master the art of ethical hacking from reconnaissance to exploitation.",
                "long_description": "A hands-on program covering footprinting, scanning, enumeration, system hacking, malware, sniffing, social engineering, DoS, session hijacking, web server hacking, web app hacking, SQL injection, wireless attacks, mobile and cloud security.",
                "price_inr": 19999.0,
                "price_usd": 249.0,
                "duration": "12 weeks",
                "level": "Intermediate",
                "image_url": "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80",
                "topics": ["Recon", "Exploitation", "Post-Exploitation", "Reporting"],
                "published": True,
                "created_at": now_iso(),
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Penetration Testing Bootcamp",
                "slug": "pentest-bootcamp",
                "description": "Real-world pentesting labs with offensive tools and methodologies.",
                "long_description": "Build production-grade pentesting skills using Kali Linux, Metasploit, Burp Suite, Nmap, and custom exploits. Includes capstone red-team engagement.",
                "price_inr": 24999.0,
                "price_usd": 299.0,
                "duration": "10 weeks",
                "level": "Advanced",
                "image_url": "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
                "topics": ["Kali", "Metasploit", "Burp Suite", "Red Team"],
                "published": True,
                "created_at": now_iso(),
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Bug Bounty Hunter",
                "slug": "bug-bounty",
                "description": "Learn how to find and report vulnerabilities on HackerOne and Bugcrowd.",
                "long_description": "Covers web recon, OWASP Top 10, advanced XSS, SSRF, IDOR, API hacking, and bounty report writing.",
                "price_inr": 14999.0,
                "price_usd": 189.0,
                "duration": "8 weeks",
                "level": "Intermediate",
                "image_url": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
                "topics": ["OWASP", "Recon", "XSS", "SSRF", "IDOR"],
                "published": True,
                "created_at": now_iso(),
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Network Security Fundamentals",
                "slug": "network-security",
                "description": "From OSI layers to firewalls, VPNs and IDS/IPS hands-on.",
                "long_description": "Perfect starting point for cybersecurity careers. Covers TCP/IP deep-dive, Wireshark, firewalls, IDS/IPS, VPNs and zero-trust architecture.",
                "price_inr": 9999.0,
                "price_usd": 129.0,
                "duration": "6 weeks",
                "level": "Beginner",
                "image_url": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
                "topics": ["TCP/IP", "Wireshark", "Firewalls", "VPN"],
                "published": True,
                "created_at": now_iso(),
            },
        ]
        await db.courses.insert_many(demo_courses)

    if await db.blog.count_documents({}) == 0:
        await db.blog.insert_many([
            {
                "id": str(uuid.uuid4()),
                "title": "Top 10 Cybersecurity Trends in 2026",
                "slug": "top-10-cybersecurity-trends-2026",
                "excerpt": "From AI-driven threats to zero-trust adoption, here is what you need to know.",
                "content": "<p>Cybersecurity continues to evolve. Here is our take on the top trends shaping 2026...</p><p>1. AI-powered phishing. 2. Supply-chain attacks. 3. Zero trust architecture. 4. Quantum-safe crypto. 5. Cloud-native security...</p>",
                "cover_image": "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80",
                "author": "Cyber Vishal",
                "published": True,
                "created_at": now_iso(),
            },
            {
                "id": str(uuid.uuid4()),
                "title": "How to Start a Career in Ethical Hacking",
                "slug": "start-career-ethical-hacking",
                "excerpt": "A complete roadmap for aspiring ethical hackers in India.",
                "content": "<p>Step 1: Learn networking fundamentals. Step 2: Get comfortable with Linux. Step 3: Pick a scripting language. Step 4: Set up your home lab. Step 5: Join a bug bounty platform...</p>",
                "cover_image": "https://images.unsplash.com/photo-1510511459019-5dda7724fd87?auto=format&fit=crop&w=1200&q=80",
                "author": "Cyber Vishal",
                "published": True,
                "created_at": now_iso(),
            },
        ])

app.include_router(api)

@app.on_event("shutdown")
async def shutdown():
    client.close()
