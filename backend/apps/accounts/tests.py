from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import User, UserSkill


class AccountsTests(APITestCase):
    def test_register_enforces_max_5_skills(self):
        payload = {
            'email': 'sixskills@crewx.app',
            'password': 'StrongPassword!123',
            'name': 'Max Tester',
            'skills': ['React', 'Django', 'Python', 'Docker', 'Redis', 'Go'],
        }
        res = self.client.post(reverse('auth-register'), payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('skills', res.data['fields'])

    def test_register_login_me_and_skills_flow(self):
        payload = {
            'email': 'dev@crewx.app',
            'password': 'StrongPassword!123',
            'name': 'Dev Tester',
            'university': 'IIT Bombay',
            'skills': [{'name': 'React', 'proficiency': 'Expert'}],
        }
        reg = self.client.post(reverse('auth-register'), payload, format='json')
        self.assertEqual(reg.status_code, status.HTTP_201_CREATED)
        self.assertIn('access', reg.data)

        login = self.client.post(
            reverse('auth-login'),
            {'email': 'dev@crewx.app', 'password': 'StrongPassword!123'},
            format='json',
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")

        me = self.client.get(reverse('auth-me'))
        self.assertEqual(me.status_code, status.HTTP_200_OK)
        self.assertEqual(me.data['name'], 'Dev Tester')
        self.assertEqual(UserSkill.objects.filter(user__email='dev@crewx.app').count(), 1)

    def test_register_frontend_payload_with_alias_fields_succeeds(self):
        payload = {
            'email': 'frontend_form@university.edu',
            'password': 'StrongPassword!2026',
            'full_name': 'Tejal Student',
            'name': 'Tejal Student',
            'role_title': 'Frontend Engineer',
            'role': 'Frontend Engineer',
            'university': 'JECRC University',
            'university_id': '',
            'github_username': '',
            'gender': 'female',
            'bio': '',
            'location': 'India',
            'experience_level': '',
            'experience_years': 2,
            'skills': [
                {'name': 'React', 'proficiency': 'Advanced'},
                {'name': 'Tailwind CSS', 'proficiency': 'Advanced'},
            ],
        }
        res = self.client.post(reverse('auth-register'), payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn('access', res.data)
        self.assertIn('refresh', res.data)
        self.assertEqual(res.data['user']['full_name'], 'Tejal Student')
        self.assertEqual(res.data['user']['role_title'], 'Frontend Engineer')
        self.assertEqual(
            UserSkill.objects.filter(user__email='frontend_form@university.edu').count(),
            2,
        )

    def test_register_invalid_data_returns_400_field_errors_never_500(self):
        # Short / numeric password -> 400 with field-level password error
        short_pw = self.client.post(
            reverse('auth-register'),
            {
                'email': 'shortpw@university.edu',
                'password': 'pass12',
                'full_name': 'Short Password',
                'role_title': 'Frontend Engineer',
                'university': 'JECRC University',
                'gender': 'female',
                'skills': [{'name': 'React', 'proficiency': 'Advanced'}],
            },
            format='json',
        )
        self.assertEqual(short_pw.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(short_pw.data['error'], 'validation_error')
        self.assertIn('password', short_pw.data['fields'])

        # Missing name -> 400 with field-level name error
        missing_name = self.client.post(
            reverse('auth-register'),
            {
                'email': 'noname@university.edu',
                'password': 'StrongPassword!2026',
                'full_name': '',
            },
            format='json',
        )
        self.assertEqual(missing_name.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('name', missing_name.data['fields'])

        # Invalid gender & bad skill item -> 400 with matching field keys
        bad_fields = self.client.post(
            reverse('auth-register'),
            {
                'email': 'badfields@university.edu',
                'password': 'StrongPassword!2026',
                'full_name': 'Bad Fields',
                'gender': 'non-binary',
                'skills': [{'name': ''}],
            },
            format='json',
        )
        self.assertEqual(bad_fields.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('gender', bad_fields.data['fields'])
        self.assertIn('skills', bad_fields.data['fields'])
