from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import io
import csv
import uuid
import logging
import secrets
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, UploadFile, File, status
from fastapi.responses import RedirectResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr

from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout,
    CheckoutSessionRequest,
    CheckoutSessionResponse,
    CheckoutStatusResponse,
)

# ---------- Setup ----------
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALGORITHM = "HS256"
STRIPE_API_KEY = os.environ.get("STRIPE_API_KEY", "sk_test_emergent")

app = FastAPI(title="Newsletter OS")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# ---------- Helpers ----------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def user_public(u: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": u["id"],
        "email": u["email"],
        "name": u.get("name"),
        "newsletter_name": u.get("newsletter_name", ""),
        "newsletter_slug": u.get("newsletter_slug", ""),
        "newsletter_description": u.get("newsletter_description", ""),
        "paid_enabled": u.get("paid_enabled", False),
        "paid_price": u.get("paid_price", 5.0),
        "created_at": u.get("created_at"),
    }


async def get_current_user(request: Request) -> Dict[str, Any]:
    token = request.cookies.get("access_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


def set_auth_cookie(response: Response, token: str):
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=7 * 24 * 3600,
        path="/",
    )


def slugify(text: str) -> str:
    out = "".join(c if c.isalnum() else "-" for c in text.lower()).strip("-")
    while "--" in out:
        out = out.replace("--", "-")
    return out or "newsletter"


# ---------- Models ----------
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str
    newsletter_name: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class SubscriberCreate(BaseModel):
    email: EmailStr
    name: Optional[str] = None
    tags: List[str] = []


class SubscriberUpdate(BaseModel):
    name: Optional[str] = None
    tags: Optional[List[str]] = None
    status: Optional[str] = None


class CampaignCreate(BaseModel):
    subject: str
    content: str
    segment_tag: Optional[str] = None  # None = all


class CampaignUpdate(BaseModel):
    subject: Optional[str] = None
    content: Optional[str] = None
    segment_tag: Optional[str] = None


class SettingsUpdate(BaseModel):
    newsletter_name: Optional[str] = None
    newsletter_slug: Optional[str] = None
    newsletter_description: Optional[str] = None
    paid_enabled: Optional[bool] = None
    paid_price: Optional[float] = None


class CheckoutStartRequest(BaseModel):
    creator_slug: str
    subscriber_email: EmailStr
    subscriber_name: Optional[str] = None
    origin_url: str


# ---------- Auth Endpoints ----------
@api.post("/auth/register")
async def register(req: RegisterRequest, response: Response):
    email = req.email.lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    nl_name = req.newsletter_name or f"{req.name}'s Newsletter"
    base_slug = slugify(nl_name)
    slug = base_slug
    i = 1
    while await db.users.find_one({"newsletter_slug": slug}):
        i += 1
        slug = f"{base_slug}-{i}"

    user = {
        "id": str(uuid.uuid4()),
        "email": email,
        "password_hash": hash_password(req.password),
        "name": req.name,
        "role": "creator",
        "newsletter_name": nl_name,
        "newsletter_slug": slug,
        "newsletter_description": "",
        "paid_enabled": False,
        "paid_price": 5.0,
        "created_at": now_iso(),
    }
    await db.users.insert_one(user)
    token = create_access_token(user["id"], user["email"])
    set_auth_cookie(response, token)
    return {"user": user_public(user), "token": token}


@api.post("/auth/login")
async def login(req: LoginRequest, response: Response):
    email = req.email.lower()
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user or not verify_password(req.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user["id"], user["email"])
    set_auth_cookie(response, token)
    return {"user": user_public(user), "token": token}


@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}


@api.get("/auth/me")
async def me(user=Depends(get_current_user)):
    return user_public(user)


# ---------- Subscribers ----------
@api.get("/subscribers")
async def list_subscribers(user=Depends(get_current_user), tag: Optional[str] = None):
    q = {"creator_id": user["id"]}
    if tag:
        q["tags"] = tag
    subs = await db.subscribers.find(q, {"_id": 0}).sort("created_at", -1).to_list(2000)
    return subs


@api.post("/subscribers")
async def add_subscriber(body: SubscriberCreate, user=Depends(get_current_user)):
    email = body.email.lower()
    existing = await db.subscribers.find_one({"creator_id": user["id"], "email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Subscriber already exists")
    sub = {
        "id": str(uuid.uuid4()),
        "creator_id": user["id"],
        "email": email,
        "name": body.name or "",
        "tags": body.tags,
        "status": "active",
        "tier": "free",
        "created_at": now_iso(),
    }
    await db.subscribers.insert_one(sub)
    return {k: v for k, v in sub.items() if k != "_id"}


@api.patch("/subscribers/{sub_id}")
async def update_subscriber(sub_id: str, body: SubscriberUpdate, user=Depends(get_current_user)):
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    result = await db.subscribers.update_one(
        {"id": sub_id, "creator_id": user["id"]}, {"$set": updates}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Subscriber not found")
    sub = await db.subscribers.find_one({"id": sub_id}, {"_id": 0})
    return sub


@api.delete("/subscribers/{sub_id}")
async def delete_subscriber(sub_id: str, user=Depends(get_current_user)):
    result = await db.subscribers.delete_one({"id": sub_id, "creator_id": user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Subscriber not found")
    return {"ok": True}


@api.post("/subscribers/import")
async def import_subscribers(file: UploadFile = File(...), user=Depends(get_current_user)):
    content = await file.read()
    text = content.decode("utf-8", errors="ignore")
    reader = csv.DictReader(io.StringIO(text))
    added = 0
    skipped = 0
    for row in reader:
        email = (row.get("email") or row.get("Email") or "").strip().lower()
        if not email or "@" not in email:
            skipped += 1
            continue
        existing = await db.subscribers.find_one({"creator_id": user["id"], "email": email})
        if existing:
            skipped += 1
            continue
        tags_raw = row.get("tags") or row.get("Tags") or ""
        tags = [t.strip() for t in tags_raw.split(",") if t.strip()]
        await db.subscribers.insert_one({
            "id": str(uuid.uuid4()),
            "creator_id": user["id"],
            "email": email,
            "name": (row.get("name") or row.get("Name") or "").strip(),
            "tags": tags,
            "status": "active",
            "tier": "free",
            "created_at": now_iso(),
        })
        added += 1
    return {"added": added, "skipped": skipped}


# ---------- Campaigns ----------
@api.get("/campaigns")
async def list_campaigns(user=Depends(get_current_user)):
    campaigns = await db.campaigns.find(
        {"creator_id": user["id"]}, {"_id": 0}
    ).sort("created_at", -1).to_list(500)
    return campaigns


@api.post("/campaigns")
async def create_campaign(body: CampaignCreate, user=Depends(get_current_user)):
    c = {
        "id": str(uuid.uuid4()),
        "creator_id": user["id"],
        "subject": body.subject,
        "content": body.content,
        "segment_tag": body.segment_tag,
        "status": "draft",
        "recipients": 0,
        "opens": 0,
        "clicks": 0,
        "unsubscribes": 0,
        "created_at": now_iso(),
        "sent_at": None,
    }
    await db.campaigns.insert_one(c)
    return {k: v for k, v in c.items() if k != "_id"}


@api.get("/campaigns/{cid}")
async def get_campaign(cid: str, user=Depends(get_current_user)):
    c = await db.campaigns.find_one({"id": cid, "creator_id": user["id"]}, {"_id": 0})
    if not c:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return c


@api.patch("/campaigns/{cid}")
async def update_campaign(cid: str, body: CampaignUpdate, user=Depends(get_current_user)):
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    result = await db.campaigns.update_one(
        {"id": cid, "creator_id": user["id"], "status": "draft"}, {"$set": updates}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Draft campaign not found")
    return await db.campaigns.find_one({"id": cid}, {"_id": 0})


@api.delete("/campaigns/{cid}")
async def delete_campaign(cid: str, user=Depends(get_current_user)):
    res = await db.campaigns.delete_one({"id": cid, "creator_id": user["id"]})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return {"ok": True}


@api.post("/campaigns/{cid}/send")
async def send_campaign(cid: str, user=Depends(get_current_user)):
    c = await db.campaigns.find_one({"id": cid, "creator_id": user["id"]})
    if not c:
        raise HTTPException(status_code=404, detail="Campaign not found")
    if c.get("status") == "sent":
        raise HTTPException(status_code=400, detail="Already sent")

    # Filter subscribers
    q = {"creator_id": user["id"], "status": "active"}
    if c.get("segment_tag"):
        q["tags"] = c["segment_tag"]
    subs = await db.subscribers.find(q).to_list(10000)
    recipients = len(subs)

    # MOCKED: simulate email sending + opens/clicks based on realistic rates
    # In production, integrate Resend API here.
    import random
    open_rate = random.uniform(0.30, 0.55)
    click_rate = random.uniform(0.05, 0.18)
    unsub_rate = random.uniform(0.00, 0.02)
    opens = int(recipients * open_rate)
    clicks = int(recipients * click_rate)
    unsubs = int(recipients * unsub_rate)

    await db.campaigns.update_one(
        {"id": cid},
        {"$set": {
            "status": "sent",
            "recipients": recipients,
            "opens": opens,
            "clicks": clicks,
            "unsubscribes": unsubs,
            "sent_at": now_iso(),
        }}
    )
    logger.info(f"[MOCK SEND] Campaign {cid} sent to {recipients} recipients")
    return {"ok": True, "recipients": recipients, "mock": True}


# ---------- Analytics ----------
@api.get("/analytics/overview")
async def analytics_overview(user=Depends(get_current_user)):
    total_subs = await db.subscribers.count_documents({"creator_id": user["id"], "status": "active"})
    paid_subs = await db.subscribers.count_documents({"creator_id": user["id"], "tier": "paid"})
    campaigns = await db.campaigns.find(
        {"creator_id": user["id"], "status": "sent"}, {"_id": 0}
    ).to_list(500)

    total_sent = sum(c.get("recipients", 0) for c in campaigns)
    total_opens = sum(c.get("opens", 0) for c in campaigns)
    total_clicks = sum(c.get("clicks", 0) for c in campaigns)
    total_unsubs = sum(c.get("unsubscribes", 0) for c in campaigns)

    open_rate = (total_opens / total_sent * 100) if total_sent else 0
    click_rate = (total_clicks / total_sent * 100) if total_sent else 0

    return {
        "total_subscribers": total_subs,
        "paid_subscribers": paid_subs,
        "campaigns_sent": len(campaigns),
        "open_rate": round(open_rate, 1),
        "click_rate": round(click_rate, 1),
        "total_unsubscribes": total_unsubs,
        "monthly_revenue": round(paid_subs * user.get("paid_price", 0), 2),
    }


# ---------- Settings ----------
@api.patch("/settings")
async def update_settings(body: SettingsUpdate, user=Depends(get_current_user)):
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    if "newsletter_slug" in updates:
        updates["newsletter_slug"] = slugify(updates["newsletter_slug"])
        clash = await db.users.find_one({
            "newsletter_slug": updates["newsletter_slug"],
            "id": {"$ne": user["id"]},
        })
        if clash:
            raise HTTPException(status_code=400, detail="Slug already taken")
    if updates:
        await db.users.update_one({"id": user["id"]}, {"$set": updates})
    fresh = await db.users.find_one({"id": user["id"]}, {"_id": 0})
    return user_public(fresh)


# ---------- Public Subscription ----------
@api.get("/public/creator/{slug}")
async def public_creator(slug: str):
    u = await db.users.find_one({"newsletter_slug": slug}, {"_id": 0})
    if not u:
        raise HTTPException(status_code=404, detail="Newsletter not found")
    sub_count = await db.subscribers.count_documents({"creator_id": u["id"], "status": "active"})
    return {
        "name": u.get("name"),
        "newsletter_name": u.get("newsletter_name"),
        "newsletter_description": u.get("newsletter_description"),
        "slug": u.get("newsletter_slug"),
        "paid_enabled": u.get("paid_enabled", False),
        "paid_price": u.get("paid_price", 0),
        "subscriber_count": sub_count,
    }


class PublicSubscribeRequest(BaseModel):
    email: EmailStr
    name: Optional[str] = None


@api.post("/public/creator/{slug}/subscribe")
async def public_subscribe(slug: str, body: PublicSubscribeRequest):
    u = await db.users.find_one({"newsletter_slug": slug})
    if not u:
        raise HTTPException(status_code=404, detail="Newsletter not found")
    email = body.email.lower()
    existing = await db.subscribers.find_one({"creator_id": u["id"], "email": email})
    if existing:
        return {"ok": True, "already": True}
    await db.subscribers.insert_one({
        "id": str(uuid.uuid4()),
        "creator_id": u["id"],
        "email": email,
        "name": body.name or "",
        "tags": [],
        "status": "active",
        "tier": "free",
        "created_at": now_iso(),
    })
    return {"ok": True}


# ---------- Stripe ----------
@api.post("/public/checkout/start")
async def checkout_start(body: CheckoutStartRequest, request: Request):
    creator = await db.users.find_one({"newsletter_slug": body.creator_slug})
    if not creator:
        raise HTTPException(status_code=404, detail="Creator not found")
    if not creator.get("paid_enabled"):
        raise HTTPException(status_code=400, detail="Paid subscriptions not enabled")

    amount = float(creator.get("paid_price", 5.0))  # server-defined amount
    origin = body.origin_url.rstrip("/")
    success_url = f"{origin}/n/{body.creator_slug}?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin}/n/{body.creator_slug}"

    host_url = str(request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)

    metadata = {
        "creator_id": creator["id"],
        "creator_slug": body.creator_slug,
        "subscriber_email": body.subscriber_email.lower(),
        "subscriber_name": body.subscriber_name or "",
    }
    req = CheckoutSessionRequest(
        amount=amount,
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata=metadata,
    )
    session: CheckoutSessionResponse = await stripe.create_checkout_session(req)

    await db.payment_transactions.insert_one({
        "id": str(uuid.uuid4()),
        "session_id": session.session_id,
        "creator_id": creator["id"],
        "subscriber_email": body.subscriber_email.lower(),
        "amount": amount,
        "currency": "usd",
        "metadata": metadata,
        "payment_status": "initiated",
        "status": "pending",
        "created_at": now_iso(),
    })
    return {"url": session.url, "session_id": session.session_id}


@api.get("/public/checkout/status/{session_id}")
async def checkout_status(session_id: str, request: Request):
    txn = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")

    # Already finalized
    if txn["payment_status"] == "paid":
        return {"payment_status": "paid", "status": "complete"}

    host_url = str(request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    s: CheckoutStatusResponse = await stripe.get_checkout_status(session_id)

    await db.payment_transactions.update_one(
        {"session_id": session_id},
        {"$set": {"payment_status": s.payment_status, "status": s.status}}
    )

    if s.payment_status == "paid" and txn["payment_status"] != "paid":
        meta = txn["metadata"]
        creator_id = meta["creator_id"]
        sub_email = meta["subscriber_email"]
        existing = await db.subscribers.find_one({"creator_id": creator_id, "email": sub_email})
        if existing:
            await db.subscribers.update_one(
                {"id": existing["id"]},
                {"$set": {"tier": "paid", "status": "active"}}
            )
        else:
            await db.subscribers.insert_one({
                "id": str(uuid.uuid4()),
                "creator_id": creator_id,
                "email": sub_email,
                "name": meta.get("subscriber_name", ""),
                "tags": ["paid"],
                "status": "active",
                "tier": "paid",
                "created_at": now_iso(),
            })

    return {"payment_status": s.payment_status, "status": s.status}


@api.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    sig = request.headers.get("Stripe-Signature", "")
    host_url = str(request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    try:
        evt = await stripe.handle_webhook(body, sig)
        await db.payment_transactions.update_one(
            {"session_id": evt.session_id},
            {"$set": {"payment_status": evt.payment_status, "webhook_event": evt.event_type}}
        )
    except Exception as e:
        logger.error(f"webhook error: {e}")
    return {"ok": True}


@api.get("/")
async def root():
    return {"name": "Newsletter OS API", "version": "1.0"}


# ---------- Startup ----------
@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("newsletter_slug", unique=True)
    await db.subscribers.create_index([("creator_id", 1), ("email", 1)], unique=True)
    await db.campaigns.create_index("creator_id")
    await db.payment_transactions.create_index("session_id", unique=True)

    admin_email = os.environ.get("ADMIN_EMAIL", "admin@newsletteros.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "name": "Admin",
            "role": "admin",
            "newsletter_name": "Admin Newsletter",
            "newsletter_slug": "admin",
            "newsletter_description": "Welcome to the demo newsletter.",
            "paid_enabled": True,
            "paid_price": 5.0,
            "created_at": now_iso(),
        })
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}}
        )


@app.on_event("shutdown")
async def shutdown():
    client.close()


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_origin_regex=".*",
    allow_methods=["*"],
    allow_headers=["*"],
)
