from datetime import timedelta
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.utils import timezone

from accounts.models import AgentProfile, User
from common.models import ActivityLog
from enquiries.models import Enquiry
from leads.models import FollowUp, Lead
from properties.models import Amenity, Favourite, Property, PropertyAmenity, PropertyImage


class Command(BaseCommand):
    help = "Seeds fictional demo data for EstatePro (Faridabad & Delhi NCR)."

    def handle(self, *args, **options):
        self.stdout.write("Seeding EstatePro Faridabad & Delhi NCR demo data...")

        # 1. Users (Fictional Demo Accounts)
        admin, _ = User.objects.get_or_create(
            email="admin@estatepro.in",
            defaults={
                "name": "Vikramaditya Sharma",
                "phone": "+91 98110 04500",
                "role": User.Role.ADMIN,
                "is_staff": True,
                "is_superuser": True,
                "avatar_url": "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=240&q=80",
            },
        )
        admin.set_password("DemoAdmin@123")
        admin.save()

        agent1, _ = User.objects.get_or_create(
            email="rahul.agent@estatepro.in",
            defaults={
                "name": "Rahul Verma",
                "phone": "+91 98112 34001",
                "role": User.Role.AGENT,
                "avatar_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&q=80",
            },
        )
        agent1.set_password("DemoAgent@123")
        agent1.save()
        AgentProfile.objects.get_or_create(
            user=agent1,
            defaults={
                "phone": "+91 98112 34001",
                "designation": "Senior Luxury Property Advisor",
                "specialization": "Sector 15, Sector 21C & Surajkund Villas",
                "experience_years": 7,
                "city": "Faridabad",
                "bio": "Specializes in luxury builder floors, independent kothis, and gated societies across Faridabad & South Delhi.",
            },
        )

        agent2, _ = User.objects.get_or_create(
            email="priya.agent@estatepro.in",
            defaults={
                "name": "Priya Malhotra",
                "phone": "+91 98112 34002",
                "role": User.Role.AGENT,
                "avatar_url": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=240&q=80",
            },
        )
        agent2.set_password("DemoAgent@123")
        agent2.save()
        AgentProfile.objects.get_or_create(
            user=agent2,
            defaults={
                "phone": "+91 98112 34002",
                "designation": "Commercial & Neharpar Specialist",
                "specialization": "Greater Faridabad High-Rises & Commercial Spaces",
                "experience_years": 5,
                "city": "Faridabad",
                "bio": "Helps families and investors find high-growth apartments and retail offices in Greater Faridabad and Gurugram.",
            },
        )

        customer1, _ = User.objects.get_or_create(
            email="amit.customer@estatepro.in",
            defaults={
                "name": "Amit Khanna",
                "phone": "+91 98730 11223",
                "role": User.Role.CUSTOMER,
            },
        )
        customer1.set_password("DemoUser@123")
        customer1.save()

        customer2, _ = User.objects.get_or_create(
            email="neha.customer@estatepro.in",
            defaults={
                "name": "Neha Gupta",
                "phone": "+91 98730 44556",
                "role": User.Role.CUSTOMER,
            },
        )
        customer2.set_password("DemoUser@123")
        customer2.save()

        # 2. Amenities
        amenities_spec = [
            ("Covered Parking", "car"),
            ("24x7 Security & CCTV", "shield"),
            ("Power Backup", "zap"),
            ("High-Speed Wi-Fi", "wifi"),
            ("Clubhouse & Gym", "dumbbell"),
            ("Landscaped Park", "trees"),
            ("Modular Kitchen", "utensils"),
            ("Private Balcony", "sun"),
            ("Lift / Elevator", "arrow-up-down"),
            ("Swimming Pool", "waves"),
        ]
        amenities_map = {}
        for name, icon in amenities_spec:
            obj, _ = Amenity.objects.get_or_create(name=name, defaults={"icon": icon})
            amenities_map[name] = obj

        # 3. Properties (8 rich Faridabad & NCR listings)
        properties_data = [
            {
                "title": "Emerald Crown Luxury Builder Floor",
                "description": "Newly constructed 4 BHK ultra-luxury stilt + 4 builder floor in prime Sector 15 Faridabad. Features Italian marble flooring, modular kitchen, private lift lobby, two covered car parkings, and proximity to Crown Interiorz Mall & Metro.",
                "listing_type": "BUY",
                "category": "RESIDENTIAL",
                "property_type": "BUILDER_FLOOR",
                "price": Decimal("24500000"),
                "city": "Faridabad",
                "sector_locality": "Sector 15",
                "address": "Plot 42, Sector 15A, Faridabad, Haryana 121007",
                "bedrooms": 4,
                "bathrooms": 4,
                "area": Decimal("2700"),
                "area_unit": "SQ_FT",
                "furnishing_status": "SEMI_FURNISHED",
                "status": "AVAILABLE",
                "is_featured": True,
                "rating": Decimal("4.9"),
                "agent": agent1,
                "images": [
                    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80",
                    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000&q=80",
                    "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=1000&q=80",
                ],
                "amenities": ["Covered Parking", "24x7 Security & CCTV", "Power Backup", "Modular Kitchen", "Lift / Elevator", "Private Balcony"],
            },
            {
                "title": "Aravalli Crest Panoramic Villa",
                "description": "Gated community designer villa nestled near Surajkund & Aravalli green belt. Offers double-height living room, private landscaped lawn, rooftop terrace lounge, and serene natural views just 15 mins from South Delhi.",
                "listing_type": "BUY",
                "category": "RESIDENTIAL",
                "property_type": "VILLA",
                "price": Decimal("42000000"),
                "city": "Faridabad",
                "sector_locality": "Surajkund",
                "address": "Villa 14, Eros Lakewood Enclave, Surajkund Road, Faridabad",
                "bedrooms": 5,
                "bathrooms": 5,
                "area": Decimal("4500"),
                "area_unit": "SQ_FT",
                "furnishing_status": "FURNISHED",
                "status": "AVAILABLE",
                "is_featured": True,
                "rating": Decimal("5.0"),
                "agent": agent1,
                "images": [
                    "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&q=80",
                    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1000&q=80",
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1000&q=80",
                ],
                "amenities": ["Covered Parking", "24x7 Security & CCTV", "Swimming Pool", "Landscaped Park", "Modular Kitchen", "Clubhouse & Gym"],
            },
            {
                "title": "Neharpar Skyline 3 BHK Residence",
                "description": "Sunlit corner 3 BHK high-rise apartment in Sector 88 Greater Faridabad with club membership, swimming pool, and quick access to Delhi-Mumbai Expressway & Amrita Hospital.",
                "listing_type": "BUY",
                "category": "RESIDENTIAL",
                "property_type": "APARTMENT",
                "price": Decimal("11500000"),
                "city": "Faridabad",
                "sector_locality": "Greater Faridabad (Sector 88)",
                "address": "Tower B-1104, RPS Savana, Sector 88, Faridabad",
                "bedrooms": 3,
                "bathrooms": 3,
                "area": Decimal("1850"),
                "area_unit": "SQ_FT",
                "furnishing_status": "SEMI_FURNISHED",
                "status": "AVAILABLE",
                "is_featured": True,
                "rating": Decimal("4.8"),
                "agent": agent2,
                "images": [
                    "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
                    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1000&q=80",
                    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1000&q=80",
                ],
                "amenities": ["Covered Parking", "24x7 Security & CCTV", "Clubhouse & Gym", "Swimming Pool", "Lift / Elevator", "Power Backup"],
            },
            {
                "title": "Sector 21C Executive Furnished Suite",
                "description": "Ready-to-move fully furnished 3 BHK apartment for corporate executives and families. Walking distance to Asian Hospital and Badkhal Mor Metro station.",
                "listing_type": "RENT",
                "category": "RESIDENTIAL",
                "property_type": "APARTMENT",
                "price": Decimal("42000"),
                "city": "Faridabad",
                "sector_locality": "Sector 21C",
                "address": "H-302, Green Valley Residency, Sector 21C, Faridabad",
                "bedrooms": 3,
                "bathrooms": 2,
                "area": Decimal("1620"),
                "area_unit": "SQ_FT",
                "furnishing_status": "FURNISHED",
                "status": "AVAILABLE",
                "is_featured": True,
                "rating": Decimal("4.7"),
                "agent": agent1,
                "images": [
                    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80",
                    "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1000&q=80",
                    "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1000&q=80",
                ],
                "amenities": ["High-Speed Wi-Fi", "Modular Kitchen", "Power Backup", "24x7 Security & CCTV", "Lift / Elevator"],
            },
            {
                "title": "Mathura Road Grade-A Corporate Office",
                "description": "Plug-and-play Grade-A commercial office space on NH-19 Mathura Road, right opposite Metro connectivity. Includes conference room, 24 workstations, reception, and central HVAC.",
                "listing_type": "RENT",
                "category": "COMMERCIAL",
                "property_type": "OFFICE",
                "price": Decimal("135000"),
                "city": "Faridabad",
                "sector_locality": "Sector 27C (Mathura Road)",
                "address": "Suite 504, Crown Business Tower, NH-19, Faridabad",
                "bedrooms": 0,
                "bathrooms": 2,
                "area": Decimal("2400"),
                "area_unit": "SQ_FT",
                "furnishing_status": "FURNISHED",
                "status": "AVAILABLE",
                "is_featured": False,
                "rating": Decimal("4.8"),
                "agent": agent2,
                "images": [
                    "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80",
                    "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1000&q=80",
                ],
                "amenities": ["High-Speed Wi-Fi", "Power Backup", "24x7 Security & CCTV", "Covered Parking", "Lift / Elevator"],
            },
            {
                "title": "DLF Phase 4 Golf Course Courtyard Villa",
                "description": "Elegant 4 BHK independent residence in DLF Phase 4 Gurugram, minutes from Galleria Market & CyberHub. Spacious verandas, staff quarters, and bespoke interiors.",
                "listing_type": "BUY",
                "category": "RESIDENTIAL",
                "property_type": "VILLA",
                "price": Decimal("58000000"),
                "city": "Gurugram",
                "sector_locality": "DLF Phase 4",
                "address": "C-19, DLF Phase 4, Gurugram, Haryana",
                "bedrooms": 4,
                "bathrooms": 5,
                "area": Decimal("3600"),
                "area_unit": "SQ_FT",
                "furnishing_status": "FURNISHED",
                "status": "AVAILABLE",
                "is_featured": True,
                "rating": Decimal("4.9"),
                "agent": agent1,
                "images": [
                    "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1200&q=80",
                    "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1000&q=80",
                ],
                "amenities": ["Covered Parking", "24x7 Security & CCTV", "Landscaped Park", "Modular Kitchen", "Private Balcony"],
            },
            {
                "title": "Greenfields Corner Residential Plot",
                "description": "Freehold HUDA-approved corner residential plot in Greenfields Colony near NHPC Chowk Metro. Ideal for custom villa or 4-floor builder development.",
                "listing_type": "BUY",
                "category": "RESIDENTIAL",
                "property_type": "PLOT",
                "price": Decimal("31000000"),
                "city": "Faridabad",
                "sector_locality": "Greenfields Colony",
                "address": "Plot B-112, Greenfields Colony, Faridabad",
                "bedrooms": 0,
                "bathrooms": 0,
                "area": Decimal("350"),
                "area_unit": "SQ_YD",
                "furnishing_status": "UNFURNISHED",
                "status": "AVAILABLE",
                "is_featured": False,
                "rating": Decimal("4.6"),
                "agent": agent2,
                "images": [
                    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&q=80",
                ],
                "amenities": ["24x7 Security & CCTV", "Landscaped Park"],
            },
            {
                "title": "Noida Sector 150 Parkview Penthouse",
                "description": "Ultra-spacious 4 BHK penthouse overlooking Shaheed Bhagat Singh Park with wrap-around deck, private plunge pool, and expressway access.",
                "listing_type": "RENT",
                "category": "RESIDENTIAL",
                "property_type": "APARTMENT",
                "price": Decimal("85000"),
                "city": "Noida",
                "sector_locality": "Sector 150",
                "address": "PH-2101, Ace Parkway, Sector 150, Noida",
                "bedrooms": 4,
                "bathrooms": 4,
                "area": Decimal("3100"),
                "area_unit": "SQ_FT",
                "furnishing_status": "SEMI_FURNISHED",
                "status": "AVAILABLE",
                "is_featured": False,
                "rating": Decimal("4.9"),
                "agent": agent2,
                "images": [
                    "https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?w=1200&q=80",
                    "https://images.unsplash.com/photo-1600210492493-0946911123ea?w=1000&q=80",
                ],
                "amenities": ["Clubhouse & Gym", "Swimming Pool", "Covered Parking", "Private Balcony", "Lift / Elevator"],
            },
        ]

        created_properties = []
        for spec in properties_data:
            prop, created = Property.objects.get_or_create(
                title=spec["title"],
                defaults={
                    "description": spec["description"],
                    "listing_type": spec["listing_type"],
                    "category": spec["category"],
                    "property_type": spec["property_type"],
                    "price": spec["price"],
                    "city": spec["city"],
                    "sector_locality": spec["sector_locality"],
                    "address": spec["address"],
                    "bedrooms": spec["bedrooms"],
                    "bathrooms": spec["bathrooms"],
                    "area": spec["area"],
                    "area_unit": spec["area_unit"],
                    "furnishing_status": spec["furnishing_status"],
                    "status": spec["status"],
                    "is_featured": spec["is_featured"],
                    "is_published": True,
                    "rating": spec["rating"],
                    "created_by": admin,
                    "assigned_agent": spec["agent"],
                },
            )
            if created:
                for idx, img_url in enumerate(spec["images"]):
                    PropertyImage.objects.create(
                        property=prop,
                        image_url=img_url,
                        is_primary=(idx == 0),
                        display_order=idx,
                    )
                for am_name in spec["amenities"]:
                    if am_name in amenities_map:
                        PropertyAmenity.objects.get_or_create(
                            property=prop, amenity=amenities_map[am_name]
                        )
            created_properties.append(prop)

        # 4. Favourite sample
        Favourite.objects.get_or_create(user=customer1, property=created_properties[0])
        Favourite.objects.get_or_create(user=customer1, property=created_properties[1])

        # 5. Enquiries, Leads & Follow-ups (skip if already seeded)
        if not Enquiry.objects.exists():
            now = timezone.now()
            demo_enquiries = [
                {
                    "property": created_properties[0],
                    "customer": customer1,
                    "name": customer1.name,
                    "email": customer1.email,
                    "phone": customer1.phone,
                    "message": "Interested in visiting the Sector 15A builder floor this Saturday morning with family.",
                    "source": "WEBSITE",
                    "agent": agent1,
                    "lead_status": Lead.Status.INTERESTED,
                    "priority": Lead.Priority.HIGH,
                    "notes": "Buyer pre-approved for loan; prefers top floor with roof rights.",
                    "days_ago": 2,
                    "followup_days": 2,
                },
                {
                    "property": created_properties[2],
                    "customer": customer2,
                    "name": customer2.name,
                    "email": customer2.email,
                    "phone": customer2.phone,
                    "message": "Please share floor plan and possession timeline for RPS Savana 3 BHK.",
                    "source": "WHATSAPP",
                    "agent": agent2,
                    "lead_status": Lead.Status.CONTACTED,
                    "priority": Lead.Priority.MEDIUM,
                    "notes": "Sent brochure on WhatsApp; wants weekend site visit.",
                    "days_ago": 5,
                    "followup_days": 1,
                },
                {
                    "property": created_properties[1],
                    "customer": None,
                    "name": "Rajeshwar Singh",
                    "email": "rajeshwar.demo@example.com",
                    "phone": "+91 98101 77889",
                    "message": "Looking for independent villa in Surajkund under 4.5 Cr. Can we schedule a call?",
                    "source": "WEBSITE",
                    "agent": agent1,
                    "lead_status": Lead.Status.CONVERTED,
                    "priority": Lead.Priority.HIGH,
                    "notes": "Token advance received! Documentation scheduled.",
                    "days_ago": 18,
                    "followup_days": -2,
                },
                {
                    "property": created_properties[4],
                    "customer": None,
                    "name": "Karan Mehta (FinTech Co.)",
                    "email": "karan.mehta@example.com",
                    "phone": "+91 99100 33441",
                    "message": "Need 2400 sq.ft furnished office on Mathura Road for a 30-member team.",
                    "source": "PHONE",
                    "agent": agent2,
                    "lead_status": Lead.Status.NEW,
                    "priority": Lead.Priority.HIGH,
                    "notes": "New corporate enquiry.",
                    "days_ago": 1,
                    "followup_days": 1,
                },
                {
                    "property": created_properties[3],
                    "customer": customer1,
                    "name": customer1.name,
                    "email": customer1.email,
                    "phone": customer1.phone,
                    "message": "Is parking included in the Sector 21C rental suite?",
                    "source": "WEBSITE",
                    "agent": None,
                    "lead_status": Lead.Status.NEW,
                    "priority": Lead.Priority.LOW,
                    "notes": "Awaiting agent assignment.",
                    "days_ago": 0,
                    "followup_days": None,
                },
                {
                    "property": created_properties[5],
                    "customer": None,
                    "name": "Siddharth Kapoor",
                    "email": "siddharth.k@example.com",
                    "phone": "+91 98118 99001",
                    "message": "Interested in DLF Phase 4 villa.",
                    "source": "DIRECT",
                    "agent": agent1,
                    "lead_status": Lead.Status.LOST,
                    "priority": Lead.Priority.MEDIUM,
                    "notes": "Client chose a plot in Golf Course Extension instead.",
                    "days_ago": 35,
                    "followup_days": None,
                },
            ]

            for item in demo_enquiries:
                enq = Enquiry.objects.create(
                    property=item["property"],
                    customer=item["customer"],
                    name=item["name"],
                    email=item["email"],
                    phone=item["phone"],
                    message=item["message"],
                    source=item["source"],
                    status=Enquiry.Status.CLOSED
                    if item["lead_status"] in (Lead.Status.CONVERTED, Lead.Status.LOST)
                    else Enquiry.Status.IN_PROGRESS
                    if item["lead_status"] != Lead.Status.NEW
                    else Enquiry.Status.NEW,
                )
                created_time = now - timedelta(days=item["days_ago"])
                Enquiry.objects.filter(pk=enq.pk).update(created_at=created_time)

                follow_date = (
                    (now + timedelta(days=item["followup_days"])).date()
                    if item["followup_days"] is not None
                    else None
                )
                lead = Lead.objects.create(
                    enquiry=enq,
                    property=item["property"],
                    customer=item["customer"],
                    customer_name=item["name"],
                    customer_email=item["email"],
                    customer_phone=item["phone"],
                    assigned_agent=item["agent"],
                    lead_source=item["source"],
                    priority=item["priority"],
                    status=item["lead_status"],
                    notes=item["notes"],
                    next_follow_up_date=follow_date,
                )
                Lead.objects.filter(pk=lead.pk).update(created_at=created_time)

                if follow_date and item["agent"]:
                    FollowUp.objects.create(
                        lead=lead,
                        agent=item["agent"],
                        follow_up_date=follow_date,
                        notes=item["notes"],
                        status=FollowUp.Status.COMPLETED
                        if item["followup_days"] < 0
                        else FollowUp.Status.SCHEDULED,
                    )

            ActivityLog.objects.create(
                user=admin,
                action="Initialized EstatePro Faridabad & Delhi NCR demo inventory",
                target_type="System",
            )

        self.stdout.write(self.style.SUCCESS("EstatePro demo data seeded successfully!"))
