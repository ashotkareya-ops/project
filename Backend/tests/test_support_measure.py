import unittest
from datetime import date

from models import SupportMeasure


class SupportMeasureTests(unittest.TestCase):
    def make_measure(self):
        return SupportMeasure(
            name="Грант для малого бизнеса",
            description="Финансовая поддержка для развития проекта.",
            region="Челябинская область",
            business_categories=["малое предприятие", "ИП"],
            conditions="Заявитель зарегистрирован в регионе.",
            application_deadline=date(2027, 3, 31),
        )

    def test_required_fields_are_stored(self):
        measure = self.make_measure()

        self.assertEqual(measure.name, "Грант для малого бизнеса")
        self.assertEqual(measure.region, "Челябинская область")
        self.assertEqual(measure.business_categories, ["малое предприятие", "ИП"])

    def test_name_cannot_be_empty(self):
        with self.assertRaises(ValueError):
            SupportMeasure(
                name=" ",
                description="Описание",
                region="Регион",
                business_categories=["ИП"],
                conditions="Условия",
            )

    def test_application_deadline_is_optional(self):
        measure = SupportMeasure(
            name="Субсидия",
            description="Описание",
            region="Вся Россия",
            business_categories=["самозанятый"],
            conditions="Условия программы",
        )

        self.assertIsNone(measure.application_deadline)

    def test_to_dict_serializes_deadline(self):
        result = self.make_measure().to_dict()

        self.assertEqual(result["application_deadline"], "2027-03-31")
        self.assertEqual(result["source_url"], None)


if __name__ == "__main__":
    unittest.main()
