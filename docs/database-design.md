# EstatePro Database Design

EstatePro organizes its data layer across six modular Django applications:
`accounts`, `properties`, `enquiries`, `leads`, `dashboard`, and `common`.

## Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o| AgentProfile : has
    User ||--o{ Favourite : saves
    User ||--o{ Enquiry : submits
    User ||--o{ Lead : assigned_to
    User ||--o{ FollowUp : schedules
    User ||--o{ ActivityLog : triggers
    Property ||--o{ PropertyImage : contains
    Property ||--o{ PropertyAmenity : features
    Amenity ||--o{ PropertyAmenity : linked_to
    Property ||--o{ Favourite : saved_in
    Property ||--o{ Enquiry : receives
    Enquiry ||--|| Lead : creates
    Lead ||--o{ FollowUp : tracks
```

## Core Entities & Rules

1. **`accounts.User`**: Email-authenticated custom user with strict `role` choices (`ADMIN`, `AGENT`, `CUSTOMER`).
2. **`accounts.AgentProfile`**: One-to-one extension storing designation, specialization, experience years, city, and bio.
3. **`properties.Property`**: Indexed on `(listing_type, is_published)`, `(city, sector_locality)`, and `(is_featured, is_published)`. Supports Buy/Rent, Residential/Commercial, Apartment/Builder Floor/Villa/Plot/Office/Shop, and Available/Sold/Rented statuses.
4. **`properties.PropertyImage`**: Supports both uploaded image files (Cloudinary in production, local `/media/` in dev) and curated external URLs.
5. **`enquiries.Enquiry` & `leads.Lead`**: Submitting an enquiry automatically provisions a `Lead` inside an atomic database transaction, copying customer contact info and assigning the property's default agent if configured. Duplicate enquiries from the same email for the same property within 5 minutes are rejected.
6. **`leads.FollowUp`**: Tracks scheduled, completed, and missed follow-ups with dates and notes.
7. **`common.ActivityLog`**: Captures audit events across properties, enquiries, leads, follow-ups, and user administration.
