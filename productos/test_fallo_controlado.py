from django.test import SimpleTestCase


class TestFalloControlado(SimpleTestCase):
    def test_fallo_intencional_para_evidencia(self):
        self.fail("Fallo intencional para comprobar que CI detecta errores.")
