# EstatePro REST API Documentation

Interactive OpenAPI / Swagger UI is served directly by Django via `drf-spectacular`:
- Swagger UI: `/api/docs/`
- ReDoc: `/api/redoc/`
- OpenAPI Schema JSON: `/api/schema/`

## Authentication (`/api/auth/`)
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register/` | Public | Register a new `CUSTOMER` account (returns JWT access + refresh) |
| POST | `/api/auth/login/` | Public | Authenticate with email + password |
| POST | `/api/auth/token/refresh/` | Public | Rotate JWT access token |
| GET / PATCH | `/api/auth/me/` | Authenticated | View or update own profile |
| POST | `/api/auth/logout/` | Authenticated | Blacklist refresh token |

## Properties & Favourites (`/api/`)
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/properties/` | Public (`is_published=True`) / Admin (all) | Paginated listing with filters (`listing_type`, `category`, `property_type`, `city`, `sector_locality`, `min_price`, `max_price`, `bedrooms`, `furnishing_status`, `search`, `ordering`) |
| GET | `/api/properties/featured/` | Public | Featured available properties |
| GET | `/api/properties/{id}/` | Public | Detailed property view + amenities + agent summary |
| POST | `/api/properties/` | Admin | Create property |
| PATCH / DELETE | `/api/properties/{id}/` | Admin | Update or delete property |
| POST | `/api/properties/{id}/images/` | Admin | Upload validated images (JPG/PNG/WEBP, <=5MB) or image URL |
| DELETE | `/api/properties/{id}/images/{image_id}/` | Admin | Remove property image |
| GET | `/api/amenities/` | Public | List available amenities |
| GET | `/api/favourites/` | Authenticated | List current user's saved properties |
| POST | `/api/favourites/toggle/` | Authenticated | Toggle favourite for `{property_id}` |

## Enquiries & Leads (`/api/`)
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/enquiries/` | Public (rate-limited `15/hour`) | Submit property/contact enquiry; auto-creates `Lead` |
| GET | `/api/enquiries/` | Role-scoped | Customer sees own; Agent sees assigned; Admin sees all |
| GET | `/api/leads/` | Admin / Agent | Admin sees all with filters; Agent sees only assigned leads |
| GET / PATCH | `/api/leads/{id}/` | Admin / Assigned Agent | View or update status, priority, notes, follow-up date |
| POST | `/api/leads/{id}/assign/` | Admin | Assign lead to active agent (`{agent_id}`) |
| GET / POST | `/api/leads/{id}/followups/` | Admin / Assigned Agent | View or add follow-up reminder |
| GET | `/api/leads/export/` | Admin | Export leads as CSV |

## Dashboards & Administration (`/api/`)
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/admin/dashboard/` | Admin | KPIs, monthly enquiry chart data, lead funnel, recent enquiries & activity |
| GET / POST | `/api/admin/users/` | Admin | List or create user / agent accounts |
| PATCH | `/api/admin/users/{id}/` | Admin | Activate, deactivate, or update user role/profile |
| GET | `/api/admin/agents/` | Admin | Agent roster with assigned/active/converted lead counts |
| GET | `/api/admin/reports/` | Admin | Breakdown by city, property type, lead source, agent performance |
| GET | `/api/admin/activities/` | Admin | Paginated audit trail |
| GET | `/api/agent/dashboard/` | Agent / Admin | Agent KPIs, recent assigned leads, upcoming follow-ups |
| GET | `/api/public/agents/` | Public | Active advisory team profiles |
