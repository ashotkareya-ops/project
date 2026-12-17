import unittest

from app import create_app


class HealthCheckTests(unittest.TestCase):
    def setUp(self):
        self.client = create_app().test_client()

    def test_health_endpoint_returns_ok(self):
        response = self.client.get("/api/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.get_json(),
            {
                "status": "ok",
                "service": "business-support-backend",
            },
        )


if __name__ == "__main__":
    unittest.main()
