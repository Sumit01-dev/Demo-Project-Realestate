from io import BytesIO
from PIL import Image
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import AgentProfile, User
from enquiries.models import Enquiry
from leads.models import Lead
from properties.models import Amenity, Property


def make_test_image(name="sample.png", size=(100, 100), color="navy"):
    buf = BytesIO()
    img = Image.new("RGB", size, color=color)
    img.save(buf, format="PNG")
    buf.seek(0)
    return SimpleUploadedFile(name, buf.read(), content_type="image/png")


class EstateProAPITests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            email="admin@test.in",
            name="Admin User",
            password="Password@123",
            role=User.Role.ADMIN,
        )
        self.agent1 = User.objects.create_user(
            email="agent1@test.in",
            name="Agent One",
            password="Password@123",
            role=User.Role.AGENT,
        )
        AgentProfile.objects.create(user=self.agent1, city="Faridabad")

        self.agent2 = User.objects.create_user(
            email="agent2@test.in",
            name="Agent Two",
            password="Password@123",
            role=User.Role.AGENT,
        )
        AgentProfile.objects.create(user=self.agent2, city="Gurugram")

        self.customer1 = User.objects.create_user(
            email="cust1@test.in",
            name="Customer One",
            password="Password@123",
            role=User.Role.CUSTOMER,
        )
        self.customer2 = User.objects.create_user(
            email="cust2@test.in",
            name="Customer Two",
            password="Password@123",
            role=User.Role.CUSTOMER,
        )

        self.amenity = Amenity.objects.create(name="Parking", icon="car")
        self.prop = Property.objects.create(
            title="Sector 15 Luxury Home",
            description="Spacious 3 BHK home in Faridabad.",
            listing_type="BUY",
            category="RESIDENTIAL",
            property_type="BUILDER_FLOOR",
            price="18500000",
            city="Faridabad",
            sector_locality="Sector 15",
            address="Plot 12, Sector 15, Faridabad",
            bedrooms=3,
            bathrooms=3,
            area="2100",
            area_unit="SQ_FT",
            furnishing_status="SEMI_FURNISHED",
            is_featured=True,
            is_published=True,
            created_by=self.admin,
            assigned_agent=self.agent1,
        )

    def _auth_as(self, email, password="Password@123"):
        resp = self.client.post(
            reverse("auth-login"), {"email": email, "password": password}, format="json"
        )
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {resp.data['access']}")
        return resp.data

    def test_customer_registration_forces_customer_role_and_rejects_bad_login(self):
        # Attempt mass assignment role=ADMIN -> must still become CUSTOMER
        reg = self.client.post(
            reverse("auth-register"),
            {
                "name": "New Buyer",
                "email": "newbuyer@test.in",
                "phone": "9811001122",
                "password": "StrongPassword@1",
                "role": "ADMIN",
            },
            format="json",
        )
        self.assertEqual(reg.status_code, status.HTTP_201_CREATED)
        self.assertEqual(reg.data["user"]["role"], "CUSTOMER")

        bad_login = self.client.post(
            reverse("auth-login"),
            {"email": "newbuyer@test.in", "password": "WrongPassword"},
            format="json",
        )
        self.assertEqual(bad_login.status_code, status.HTTP_400_BAD_REQUEST)

        # Wrong portal login (customer trying to log into ADMIN portal) must fail
        wrong_portal = self.client.post(
            reverse("auth-login"),
            {
                "email": "newbuyer@test.in",
                "password": "StrongPassword@1",
                "expected_role": "ADMIN",
            },
            format="json",
        )
        self.assertEqual(wrong_portal.status_code, status.HTTP_400_BAD_REQUEST)

    def test_property_crud_admin_only_and_image_upload_validation(self):
        # Customer cannot create property
        self._auth_as("cust1@test.in")
        res = self.client.post(
            reverse("property-list"),
            {"title": "Blocked", "description": "No perm", "price": 100000, "city": "Faridabad", "sector_locality": "Sec 15", "address": "Addr", "area": 1000},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

        # Admin creates, updates, uploads valid image, rejects invalid file
        self._auth_as("admin@test.in")
        create_res = self.client.post(
            reverse("property-list"),
            {
                "title": "Neharpar Apartment",
                "description": "Nice 3 BHK apartment",
                "listing_type": "BUY",
                "category": "RESIDENTIAL",
                "property_type": "APARTMENT",
                "price": "9500000",
                "city": "Faridabad",
                "sector_locality": "Sector 88",
                "address": "RPS Savana, Sector 88",
                "bedrooms": 3,
                "bathrooms": 2,
                "area": "1550",
                "amenity_ids": [self.amenity.id],
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        prop_id = create_res.data["id"]

        # Valid image upload
        valid_img = make_test_image()
        upload_res = self.client.post(
            f"/api/properties/{prop_id}/images/",
            {"images": valid_img, "is_primary": "true"},
            format="multipart",
        )
        self.assertEqual(upload_res.status_code, status.HTTP_201_CREATED)

        # Invalid non-image extension
        bad_file = SimpleUploadedFile("script.txt", b"hello", content_type="text/plain")
        bad_res = self.client.post(
            f"/api/properties/{prop_id}/images/",
            {"images": bad_file},
            format="multipart",
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Search & filter works publicly
        self.client.credentials()
        filter_res = self.client.get("/api/properties/?city=Faridabad&min_price=9000000&max_price=10000000")
        self.assertEqual(filter_res.status_code, status.HTTP_200_OK)
        self.assertEqual(filter_res.data["count"], 1)

    def test_enquiry_creates_lead_and_prevents_duplicate_spam(self):
        self._auth_as("cust1@test.in")
        payload = {
            "property": self.prop.id,
            "name": "Customer One",
            "email": "cust1@test.in",
            "phone": "+91 9876543210",
            "message": "Want to schedule a site visit tomorrow.",
        }
        res = self.client.post(reverse("enquiry-list-create"), payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Enquiry.objects.count(), 1)
        self.assertEqual(Lead.objects.count(), 1)

        # Duplicate spam within 5 minutes rejected
        dup = self.client.post(reverse("enquiry-list-create"), payload, format="json")
        self.assertEqual(dup.status_code, status.HTTP_400_BAD_REQUEST)

    def test_customer_and_agent_data_isolation_and_lead_assignment(self):
        # Customer 1 submits enquiry
        self._auth_as("cust1@test.in")
        self.client.post(
            reverse("enquiry-list-create"),
            {
                "property": self.prop.id,
                "name": "Customer One",
                "email": "cust1@test.in",
                "phone": "+91 9811111111",
                "message": "Interested in Sector 15 property.",
            },
            format="json",
        )
        lead = Lead.objects.first()

        # Customer 2 cannot see Customer 1's enquiry
        self._auth_as("cust2@test.in")
        c2_enq = self.client.get(reverse("enquiry-list-create"))
        self.assertEqual(c2_enq.status_code, status.HTTP_200_OK)
        self.assertEqual(c2_enq.data["count"], 0)
        # Customer cannot access leads
        c2_leads = self.client.get(reverse("lead-list"))
        self.assertEqual(c2_leads.status_code, status.HTTP_403_FORBIDDEN)

        # Admin reassigns lead to Agent 2
        self._auth_as("admin@test.in")
        assign_res = self.client.post(
            reverse("lead-assign", kwargs={"pk": lead.id}),
            {"agent_id": self.agent2.id},
            format="json",
        )
        self.assertEqual(assign_res.status_code, status.HTTP_200_OK)
        self.assertEqual(assign_res.data["assigned_agent"], self.agent2.id)

        # Agent 1 cannot access Agent 2's lead
        self._auth_as("agent1@test.in")
        a1_list = self.client.get(reverse("lead-list"))
        self.assertEqual(a1_list.data["count"], 0)
        a1_detail = self.client.get(reverse("lead-detail", kwargs={"pk": lead.id}))
        self.assertEqual(a1_detail.status_code, status.HTTP_403_FORBIDDEN)

        # Agent 2 can update lead status and add follow-up
        self._auth_as("agent2@test.in")
        patch_res = self.client.patch(
            reverse("lead-detail", kwargs={"pk": lead.id}),
            {"status": "INTERESTED", "notes": "Visit confirmed for Sunday."},
            format="json",
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data["status"], "INTERESTED")

        fu_res = self.client.post(
            reverse("lead-followups", kwargs={"pk": lead.id}),
            {"follow_up_date": "2026-12-10", "notes": "Call before site visit", "status": "SCHEDULED"},
            format="json",
        )
        self.assertEqual(fu_res.status_code, status.HTTP_201_CREATED)

        # Admin dashboard analytics reflect exact DB counts
        self._auth_as("admin@test.in")
        dash = self.client.get(reverse("admin-dashboard"))
        self.assertEqual(dash.status_code, status.HTTP_200_OK)
        self.assertEqual(dash.data["kpis"]["total_properties"], 1)
        self.assertEqual(dash.data["kpis"]["total_enquiries"], 1)
        self.assertEqual(dash.data["kpis"]["interested_leads"], 1)

    def test_favourites_agent_dashboard_and_csv_export(self):
        self._auth_as("cust1@test.in")
        fav_on = self.client.post(
            reverse("favourite-toggle"),
            {"property_id": self.prop.id},
            format="json",
        )
        self.assertEqual(fav_on.status_code, status.HTTP_201_CREATED)
        self.assertTrue(fav_on.data["is_favourited"])

        fav_list = self.client.get(reverse("favourite-list"))
        self.assertEqual(fav_list.data["count"], 1)

        # Agent dashboard accessible to agent1, blocked for customer
        self._auth_as("cust1@test.in")
        self.assertEqual(
            self.client.get(reverse("agent-dashboard")).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self._auth_as("agent1@test.in")
        agent_dash = self.client.get(reverse("agent-dashboard"))
        self.assertEqual(agent_dash.status_code, status.HTTP_200_OK)
        self.assertIn("kpis", agent_dash.data)

        # Admin CSV export and Swagger schema check
        self._auth_as("admin@test.in")
        csv_res = self.client.get(reverse("lead-export"))
        self.assertEqual(csv_res.status_code, status.HTTP_200_OK)
        self.assertIn("text/csv", csv_res["Content-Type"])

        schema_res = self.client.get(reverse("schema"))
        self.assertEqual(schema_res.status_code, status.HTTP_200_OK)

