from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.accounts.models import Skill, User, UserSkill
from apps.accounts.services import register_user
from apps.chat.services import create_chat_message
from apps.competitions.models import Competition
from apps.notifications.models import Notification
from apps.notifications.services import create_notification
from apps.reputation.models import Rating
from apps.reputation.services import recalculate_reputation, submit_rating
from apps.tasks.models import Task
from apps.tasks.services import create_task
from apps.teams.models import Team, TeamMember, TeamRequest, TeamRole
from apps.teams.services import apply_to_join_team, create_team, send_team_invite


SKILLS_CATALOG = [
    ('React', 'Frontend'),
    ('TypeScript', 'Frontend'),
    ('Next.js', 'Frontend'),
    ('Tailwind CSS', 'Frontend'),
    ('Python', 'Backend'),
    ('Django', 'Backend'),
    ('FastAPI', 'Backend'),
    ('Node.js', 'Backend'),
    ('PostgreSQL', 'Database'),
    ('MySQL', 'Database'),
    ('PyTorch', 'AI/ML'),
    ('TensorFlow', 'AI/ML'),
    ('Computer Vision', 'AI/ML'),
    ('LangChain', 'AI/ML'),
    ('YOLOv8', 'AI/ML'),
    ('Solidity', 'Blockchain'),
    ('Foundry', 'Blockchain'),
    ('ZK Proofs', 'Blockchain'),
    ('Docker', 'Cloud & DevOps'),
    ('Kubernetes', 'Cloud & DevOps'),
    ('AWS', 'Cloud & DevOps'),
    ('Figma', 'Design'),
    ('UI/UX Systems', 'Design'),
    ('Penetration Testing', 'Security'),
    ('Network Security', 'Security'),
    ('Flutter', 'Mobile'),
    ('Rust', 'Systems'),
    ('C++', 'Systems'),
    ('Robotics', 'Hardware'),
    ('Reinforcement Learning', 'AI/ML'),
]

DEMO_USERS = [
    {
        'email': 'tejal@crewx.app',
        'full_name': 'Tejal Sharma',
        'role_title': 'Lead Full-Stack Engineer',
        'preferred_role': 'Team Lead & Full Stack',
        'university': 'IIIT Delhi',
        'university_id': 'IIITD-2023142',
        'location': 'New Delhi',
        'github_username': 'tejalsharma-dev',
        'gender': 'female',
        'experience_level': 'advanced',
        'experience_years': 4,
        'is_available': True,
        'bio': 'Full-stack product architect building reliable real-time platforms and AI developer tools.',
        'skills': [('React', 5), ('TypeScript', 5), ('Python', 4), ('Django', 4), ('Docker', 4)],
        'accent': '#f59e0b',
    },
    {
        'email': 'aarav.mehta@iitb.ac.in',
        'full_name': 'Aarav Mehta',
        'role_title': 'ML & Computer Vision Engineer',
        'preferred_role': 'AI / Computer Vision Specialist',
        'university': 'IIT Bombay',
        'university_id': 'IITB-220194',
        'location': 'Mumbai',
        'github_username': 'aarav-cv',
        'gender': 'male',
        'experience_level': 'advanced',
        'experience_years': 3,
        'is_available': True,
        'bio': 'PyTorch and edge-vision specialist focused on disaster-response UAV telemetry.',
        'skills': [('Python', 5), ('PyTorch', 5), ('Computer Vision', 5), ('YOLOv8', 4), ('Docker', 3)],
        'accent': '#2563eb',
    },
    {
        'email': 'ananya.iyer@nitt.edu',
        'full_name': 'Ananya Iyer',
        'role_title': 'Product & UI/UX Designer',
        'preferred_role': 'Design Lead',
        'university': 'NIT Trichy',
        'university_id': 'NITT-106122',
        'location': 'Bengaluru',
        'github_username': 'ananyaiyer-ux',
        'gender': 'female',
        'experience_level': 'intermediate',
        'experience_years': 3,
        'is_available': True,
        'bio': 'Crafting crisp operational interfaces, design tokens, and interactive prototypes.',
        'skills': [('Figma', 5), ('UI/UX Systems', 5), ('React', 4), ('Tailwind CSS', 4), ('TypeScript', 3)],
        'accent': '#ec4899',
    },
    {
        'email': 'rohan.kulkarni@bits.ac.in',
        'full_name': 'Rohan Kulkarni',
        'role_title': 'Backend & Distributed Systems',
        'preferred_role': 'Backend Architect',
        'university': 'BITS Pilani',
        'university_id': 'BITS-2022A7PS019P',
        'location': 'Hyderabad',
        'github_username': 'rohan-systems',
        'gender': 'male',
        'experience_level': 'advanced',
        'experience_years': 4,
        'is_available': True,
        'bio': 'High-throughput APIs, message brokers, and production cloud automation.',
        'skills': [('Python', 5), ('FastAPI', 5), ('PostgreSQL', 4), ('Docker', 4), ('Kubernetes', 4)],
        'accent': '#059669',
    },
    {
        'email': 'kavya.nair@vit.ac.in',
        'full_name': 'Kavya Nair',
        'role_title': 'Cybersecurity Researcher',
        'preferred_role': 'Security Engineer',
        'university': 'VIT Vellore',
        'university_id': 'VIT-22BCE0841',
        'location': 'Chennai',
        'github_username': 'kavya-sec',
        'gender': 'female',
        'experience_level': 'intermediate',
        'experience_years': 2,
        'is_available': True,
        'bio': 'CTF competitor specializing in API hardening, threat modeling, and zero-trust gateways.',
        'skills': [('Penetration Testing', 5), ('Network Security', 5), ('Python', 4), ('Docker', 3), ('Rust', 3)],
        'accent': '#7c3aed',
    },
    {
        'email': 'vivaan.kapoor@dtu.ac.in',
        'full_name': 'Vivaan Kapoor',
        'role_title': 'Smart Contract & Web3 Engineer',
        'preferred_role': 'Protocol Engineer',
        'university': 'DTU Delhi',
        'university_id': 'DTU-2K22-CO-412',
        'location': 'New Delhi',
        'github_username': 'vivaan-zk',
        'gender': 'male',
        'experience_level': 'advanced',
        'experience_years': 3,
        'is_available': True,
        'bio': 'Writing gas-optimized Solidity contracts and ZK verification circuits.',
        'skills': [('Solidity', 5), ('Foundry', 5), ('ZK Proofs', 4), ('TypeScript', 4), ('Rust', 3)],
        'accent': '#0891b2',
    },
    {
        'email': 'isha.deshmukh@coep.ac.in',
        'full_name': 'Isha Deshmukh',
        'role_title': 'Frontend & Accessibility Engineer',
        'preferred_role': 'Frontend Lead',
        'university': 'COEP Pune',
        'university_id': 'COEP-112203091',
        'location': 'Pune',
        'github_username': 'isha-ui',
        'gender': 'female',
        'experience_level': 'intermediate',
        'experience_years': 2,
        'is_available': True,
        'bio': 'Focused on WCAG-compliant web applications, Framer Motion, and state charts.',
        'skills': [('React', 5), ('Next.js', 4), ('TypeScript', 4), ('Tailwind CSS', 5), ('Figma', 3)],
        'accent': '#db2777',
    },
    {
        'email': 'devansh.patel@daiict.ac.in',
        'full_name': 'Devansh Patel',
        'role_title': 'Cloud & DevOps Specialist',
        'preferred_role': 'Infrastructure Engineer',
        'university': 'DA-IICT Gandhinagar',
        'university_id': 'DAIICT-202201189',
        'location': 'Ahmedabad',
        'github_username': 'devansh-infra',
        'gender': 'male',
        'experience_level': 'advanced',
        'experience_years': 3,
        'is_available': True,
        'bio': 'Terraform, Kubernetes clusters, and CI/CD pipelines for multi-service hackathons.',
        'skills': [('Kubernetes', 5), ('AWS', 5), ('Docker', 5), ('Python', 4), ('PostgreSQL', 3)],
        'accent': '#ea580c',
    },
    {
        'email': 'meera.krishnan@iiith.ac.in',
        'full_name': 'Meera Krishnan',
        'role_title': 'LLM & RAG Systems Engineer',
        'preferred_role': 'GenAI Engineer',
        'university': 'IIIT Hyderabad',
        'university_id': 'IIITH-2022101044',
        'location': 'Hyderabad',
        'github_username': 'meera-rag',
        'gender': 'female',
        'experience_level': 'advanced',
        'experience_years': 3,
        'is_available': True,
        'bio': 'Evaluating multi-agent retrieval pipelines and low-latency inference endpoints.',
        'skills': [('Python', 5), ('LangChain', 5), ('PyTorch', 4), ('FastAPI', 4), ('PostgreSQL', 3)],
        'accent': '#6366f1',
    },
    {
        'email': 'arjun.reddy@nitw.ac.in',
        'full_name': 'Arjun Reddy',
        'role_title': 'Mobile & Cross-Platform Developer',
        'preferred_role': 'Mobile Lead',
        'university': 'NIT Warangal',
        'university_id': 'NITW-22CSB0A12',
        'location': 'Hyderabad',
        'github_username': 'arjun-flutter',
        'gender': 'male',
        'experience_level': 'intermediate',
        'experience_years': 2,
        'is_available': True,
        'bio': 'Offline-first mobile apps and real-time geolocation sync for field responders.',
        'skills': [('Flutter', 5), ('Node.js', 4), ('TypeScript', 4), ('Docker', 3), ('AWS', 3)],
        'accent': '#0d9488',
    },
    {
        'email': 'sana.qureshi@jadavpur.edu',
        'full_name': 'Sana Qureshi',
        'role_title': 'Robotics & Reinforcement Learning',
        'preferred_role': 'RL Track Engineer',
        'university': 'Jadavpur University',
        'university_id': 'JU-22ECE041',
        'location': 'Kolkata',
        'github_username': 'sana-rl',
        'gender': 'female',
        'experience_level': 'intermediate',
        'experience_years': 2,
        'is_available': True,
        'bio': 'Reward shaping in AWS DeepRacer and autonomous drone obstacle avoidance.',
        'skills': [('Reinforcement Learning', 5), ('Robotics', 4), ('Python', 5), ('TensorFlow', 4), ('C++', 4)],
        'accent': '#9333ea',
    },
    {
        'email': 'kabir.malhotra@nsut.ac.in',
        'full_name': 'Kabir Malhotra',
        'role_title': 'Data & Backend Engineer',
        'preferred_role': 'Backend Engineer',
        'university': 'NSUT Delhi',
        'university_id': 'NSUT-2022UCS1502',
        'location': 'New Delhi',
        'github_username': 'kabir-data',
        'gender': 'male',
        'experience_level': 'intermediate',
        'experience_years': 2,
        'is_available': True,
        'bio': 'Building clean Django and MySQL data pipelines with crisp observability.',
        'skills': [('Python', 4), ('Django', 5), ('MySQL', 4), ('Docker', 3), ('React', 3)],
        'accent': '#2563eb',
    },
    {
        'email': 'riya.chatterjee@iitkgp.ac.in',
        'full_name': 'Riya Chatterjee',
        'role_title': 'Computer Vision & Edge AI',
        'preferred_role': 'AI / Computer Vision Specialist',
        'university': 'IIT Kharagpur',
        'university_id': 'IITKGP-22EE10054',
        'location': 'Kharagpur',
        'github_username': 'riya-cv',
        'gender': 'female',
        'experience_level': 'advanced',
        'experience_years': 3,
        'is_available': True,
        'bio': 'Optimizing YOLOv8 models on Jetson Orin for flood rescue aerial imagery.',
        'skills': [('Computer Vision', 5), ('YOLOv8', 5), ('PyTorch', 5), ('Python', 5), ('C++', 3)],
        'accent': '#e11d48',
    },
    {
        'email': 'aditya.joshi@nitk.edu.in',
        'full_name': 'Aditya Joshi',
        'role_title': 'Systems & Rust Engineer',
        'preferred_role': 'Systems Engineer',
        'university': 'NIT Surathkal',
        'university_id': 'NITK-221CS104',
        'location': 'Mangaluru',
        'github_username': 'aditya-rust',
        'gender': 'male',
        'experience_level': 'advanced',
        'experience_years': 4,
        'is_available': False,
        'bio': 'Low-latency networking, WASM runtimes, and memory-safe services.',
        'skills': [('Rust', 5), ('C++', 5), ('Network Security', 4), ('Docker', 4), ('PostgreSQL', 3)],
        'accent': '#4f46e5',
    },
    {
        'email': 'nisha.verma@manipal.edu',
        'full_name': 'Nisha Verma',
        'role_title': 'Product Designer & Frontend Dev',
        'preferred_role': 'UI Engineer',
        'university': 'MIT Manipal',
        'university_id': 'MIT-220905211',
        'location': 'Bengaluru',
        'github_username': 'nisha-design',
        'gender': 'female',
        'experience_level': 'beginner',
        'experience_years': 1,
        'is_available': True,
        'bio': 'Enthusiastic about rapid MVP prototyping and accessible hackathon dashboards.',
        'skills': [('Figma', 4), ('React', 4), ('Tailwind CSS', 4), ('UI/UX Systems', 4), ('TypeScript', 3)],
        'accent': '#f43f5e',
    },
    {
        'email': 'siddharth.rao@rvce.edu.in',
        'full_name': 'Siddharth Rao',
        'role_title': 'Full Stack JavaScript Engineer',
        'preferred_role': 'Full Stack Engineer',
        'university': 'RVCE Bengaluru',
        'university_id': 'RVCE-22IS088',
        'location': 'Bengaluru',
        'github_username': 'sid-js',
        'gender': 'male',
        'experience_level': 'intermediate',
        'experience_years': 2,
        'is_available': True,
        'bio': 'Shipping real-time collaboration tools with React, Node.js, and WebSockets.',
        'skills': [('Node.js', 5), ('React', 4), ('TypeScript', 4), ('PostgreSQL', 4), ('Docker', 3)],
        'accent': '#0284c7',
    },
    {
        'email': 'tanya.singh@srmist.edu.in',
        'full_name': 'Tanya Singh',
        'role_title': 'Applied AI & Sustainability Tech',
        'preferred_role': 'ML Engineer',
        'university': 'SRM Chennai',
        'university_id': 'SRM-RA2211003',
        'location': 'Chennai',
        'github_username': 'tanya-sdg',
        'gender': 'female',
        'experience_level': 'intermediate',
        'experience_years': 2,
        'is_available': True,
        'bio': 'Climate modeling and smart grid analytics for UN SDG challenges.',
        'skills': [('Python', 4), ('TensorFlow', 4), ('FastAPI', 3), ('PostgreSQL', 4), ('React', 3)],
        'accent': '#16a34a',
    },
    {
        'email': 'pranav.nambiar@cet.ac.in',
        'full_name': 'Pranav Nambiar',
        'role_title': 'Embedded Robotics Developer',
        'preferred_role': 'Hardware & Firmware',
        'university': 'CET Trivandrum',
        'university_id': 'CET-22EC071',
        'location': 'Kochi',
        'github_username': 'pranav-bot',
        'gender': 'male',
        'experience_level': 'intermediate',
        'experience_years': 2,
        'is_available': True,
        'bio': 'ROS2 telemetry, microcontroller sensor fusion, and telemetry dashboards.',
        'skills': [('Robotics', 5), ('C++', 4), ('Python', 4), ('Docker', 3), ('AWS', 3)],
        'accent': '#d97706',
    },
    {
        'email': 'diya.bansal@thapar.edu',
        'full_name': 'Diya Bansal',
        'role_title': 'Security & Cloud Compliance',
        'preferred_role': 'AppSec Analyst',
        'university': 'TIET Patiala',
        'university_id': 'TIET-102203614',
        'location': 'Chandigarh',
        'github_username': 'diya-appsec',
        'gender': 'female',
        'experience_level': 'beginner',
        'experience_years': 1,
        'is_available': True,
        'bio': 'Automated SAST scanning, JWT security testing, and AWS IAM policies.',
        'skills': [('Penetration Testing', 4), ('AWS', 4), ('Python', 3), ('Network Security', 4), ('Docker', 3)],
        'accent': '#8b5cf6',
    },
    {
        'email': 'farhan.z@jmi.ac.in',
        'full_name': 'Farhan Zaidi',
        'role_title': 'Backend & Search Engineer',
        'preferred_role': 'Search & API Engineer',
        'university': 'Jamia Millia Islamia',
        'university_id': 'JMI-22BCS049',
        'location': 'New Delhi',
        'github_username': 'farhan-search',
        'gender': 'male',
        'experience_level': 'intermediate',
        'experience_years': 2,
        'is_available': True,
        'bio': 'Full-text retrieval, MySQL indexing, and scalable REST microservices.',
        'skills': [('Django', 4), ('Python', 4), ('MySQL', 5), ('LangChain', 3), ('Docker', 4)],
        'accent': '#0ea5e9',
    },
    {
        'email': 'harshita.goyal@pec.edu.in',
        'full_name': 'Harshita Goyal',
        'role_title': 'Full Stack & GenAI Builder',
        'preferred_role': 'AI Product Engineer',
        'university': 'PEC Chandigarh',
        'university_id': 'PEC-22103091',
        'location': 'Chandigarh',
        'github_username': 'harshita-genai',
        'gender': 'female',
        'experience_level': 'intermediate',
        'experience_years': 2,
        'is_available': True,
        'bio': 'Shipping voice and document copilots with Next.js and FastAPI.',
        'skills': [('Next.js', 4), ('LangChain', 4), ('Python', 4), ('TypeScript', 4), ('Figma', 3)],
        'accent': '#14b8a6',
    },
    {
        'email': 'nikhil.bhatt@iitd.ac.in',
        'full_name': 'Nikhil Bhatt',
        'role_title': 'Quant & Algorithm Specialist',
        'preferred_role': 'Algorithms Lead',
        'university': 'IIT Delhi',
        'university_id': 'IITD-2022CS1081',
        'location': 'New Delhi',
        'github_username': 'nikhil-algo',
        'gender': 'male',
        'experience_level': 'advanced',
        'experience_years': 4,
        'is_available': True,
        'bio': 'ICPC regionalist turning NP-hard routing problems into fast C++ heuristics.',
        'skills': [('C++', 5), ('Python', 5), ('Rust', 4), ('PostgreSQL', 3), ('Docker', 3)],
        'accent': '#1d4ed8',
    },
    {
        'email': 'shreya.menon@nitc.ac.in',
        'full_name': 'Shreya Menon',
        'role_title': 'Mobile & Design Systems Lead',
        'preferred_role': 'Flutter Engineer',
        'university': 'NIT Calicut',
        'university_id': 'NITC-B220411CS',
        'location': 'Kochi',
        'github_username': 'shreya-mobile',
        'gender': 'female',
        'experience_level': 'intermediate',
        'experience_years': 2,
        'is_available': True,
        'bio': 'Building responsive mobile clients paired with Django REST backends.',
        'skills': [('Flutter', 5), ('Figma', 4), ('React', 3), ('Python', 3), ('Firebase', 3)],
        'accent': '#be185d',
    },
    {
        'email': 'yash.agrawal@vnit.ac.in',
        'full_name': 'Yash Agrawal',
        'role_title': 'Cloud Security & Kubernetes Dev',
        'preferred_role': 'DevSecOps Engineer',
        'university': 'VNIT Nagpur',
        'university_id': 'VNIT-22CSE093',
        'location': 'Nagpur',
        'github_username': 'yash-k8s',
        'gender': 'male',
        'experience_level': 'intermediate',
        'experience_years': 3,
        'is_available': False,
        'bio': 'Hardening Kubernetes workloads and automating blue/green deployments.',
        'skills': [('Kubernetes', 5), ('Docker', 5), ('Network Security', 4), ('AWS', 4), ('Python', 3)],
        'accent': '#65a30d',
    },
    {
        'email': 'zoya.ali@amu.ac.in',
        'full_name': 'Zoya Ali',
        'role_title': 'Data Science & NLP Researcher',
        'preferred_role': 'Data Scientist',
        'university': 'AMU Aligarh',
        'university_id': 'AMU-22COB119',
        'location': 'Aligarh',
        'github_username': 'zoya-nlp',
        'gender': 'female',
        'experience_level': 'beginner',
        'experience_years': 1,
        'is_available': True,
        'bio': 'Multilingual NLP classification pipelines and social-impact datasets.',
        'skills': [('Python', 4), ('PyTorch', 4), ('TensorFlow', 3), ('MySQL', 3), ('FastAPI', 3)],
        'accent': '#0284c7',
    },
]


class Command(BaseCommand):
    help = 'Seed CrewX database with realistic demo competitions, users, teams, tasks, chat, ratings, and notifications.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--reset',
            action='store_true',
            help='Clear existing seeded data before recreating demo records.',
        )

    @transaction.atomic
    def handle(self, *args, **options):
        if options['reset']:
            Notification.objects.all().delete()
            Rating.objects.all().delete()
            Task.objects.all().delete()
            TeamRequest.objects.all().delete()
            TeamRole.objects.all().delete()
            TeamMember.objects.all().delete()
            Team.objects.all().delete()
            Competition.objects.all().delete()
            UserSkill.objects.all().delete()
            User.objects.filter(is_superuser=False).delete()
            self.stdout.write(self.style.WARNING('Cleared existing non-superuser data.'))

        if User.objects.filter(email='tejal@crewx.app').exists():
            self.stdout.write(
                self.style.SUCCESS('Demo data already present (tejal@crewx.app exists). Skipping seed.')
            )
            return

        # 1. Skills
        skill_map = {}
        for s_name, s_cat in SKILLS_CATALOG:
            skill_obj, _ = Skill.objects.get_or_create(
                name=s_name, defaults={'category': s_cat}
            )
            skill_map[s_name] = skill_obj

        # 2. Users (25 total)
        users_by_email = {}
        for idx, u_data in enumerate(DEMO_USERS):
            payload = {
                'email': u_data['email'],
                'password': 'hackathon2026',
                'full_name': u_data['full_name'],
                'role_title': u_data['role_title'],
                'preferred_role': u_data['preferred_role'],
                'university': u_data['university'],
                'university_id': u_data['university_id'],
                'location': u_data['location'],
                'github_username': u_data['github_username'],
                'gender': u_data['gender'],
                'experience_level': u_data['experience_level'],
                'experience_years': u_data['experience_years'],
                'is_available': u_data['is_available'],
                'bio': u_data['bio'],
                'avatar_style': {
                    'seed': u_data['full_name'],
                    'accent': u_data['accent'],
                    'variant': (idx % 6) + 1,
                },
                'skills': [
                    {'name': s_name, 'proficiency': prof}
                    for s_name, prof in u_data['skills']
                    if s_name in skill_map
                ][:5],
            }
            user, _ = register_user(payload)
            users_by_email[u_data['email']] = user

        tejal = users_by_email['tejal@crewx.app']
        aarav = users_by_email['aarav.mehta@iitb.ac.in']
        ananya = users_by_email['ananya.iyer@nitt.edu']
        rohan = users_by_email['rohan.kulkarni@bits.ac.in']
        kavya = users_by_email['kavya.nair@vit.ac.in']
        vivaan = users_by_email['vivaan.kapoor@dtu.ac.in']
        isha = users_by_email['isha.deshmukh@coep.ac.in']
        devansh = users_by_email['devansh.patel@daiict.ac.in']
        meera = users_by_email['meera.krishnan@iiith.ac.in']
        arjun = users_by_email['arjun.reddy@nitw.ac.in']
        sana = users_by_email['sana.qureshi@jadavpur.edu']
        kabir = users_by_email['kabir.malhotra@nsut.ac.in']
        riya = users_by_email['riya.chatterjee@iitkgp.ac.in']

        today = timezone.localdate()

        # 3. Competitions (10 total covering Open, Closing Soon, Closed)
        competitions_spec = [
            {
                'slug': 'sih-2026',
                'title': 'Smart India Hackathon 2026',
                'organizer': 'Ministry of Education Innovation Cell',
                'category': 'National Innovation',
                'description': 'India\'s flagship nationwide hackathon solving civic, disaster-response, and infrastructure problem statements.',
                'mode': 'offline',
                'location': 'Nodal Centers Nationwide',
                'team_size_min': 6,
                'team_size_max': 6,
                'registration_deadline': today + timedelta(days=5),  # Closing Soon
                'start_date': today + timedelta(days=20),
                'end_date': today + timedelta(days=22),
                'prize': '₹1,00,000 per problem statement',
                'website_url': 'https://sih.gov.in',
                'tags': ['AI/ML', 'IoT', 'CivicTech', 'Quota Mandatory'],
                'accent': '#f59e0b',
                'featured': True,
                'quota_rules': {
                    'team_size': 6,
                    'min_female': 1,
                    'label': '6 Members • Minimum 1 Female Member Mandatory',
                },
            },
            {
                'slug': 'eth-india-2026',
                'title': 'ETHIndia 2026',
                'organizer': 'Devfolio & Ethereum Foundation',
                'category': 'Web3 & Cryptography',
                'description': 'Asia\'s largest Ethereum builder gathering focusing on ZK identity, public goods, and L2 scalability.',
                'mode': 'offline',
                'location': 'KTPO Bengaluru',
                'team_size_min': 2,
                'team_size_max': 4,
                'registration_deadline': today + timedelta(days=24),
                'start_date': today + timedelta(days=34),
                'end_date': today + timedelta(days=36),
                'prize': '$50,000+ Bounty Pool',
                'website_url': 'https://ethindia.co',
                'tags': ['Solidity', 'ZK Proofs', 'DeFi'],
                'accent': '#6366f1',
                'featured': True,
                'quota_rules': {},
            },
            {
                'slug': 'flipkart-grid-6',
                'title': 'Flipkart GRiD 6.0',
                'organizer': 'Flipkart Engineering',
                'category': 'E-Commerce & AI',
                'description': 'Software development, robotics, and information security tracks addressing high-scale commerce challenges.',
                'mode': 'hybrid',
                'location': 'Online + Bengaluru Finals',
                'team_size_min': 2,
                'team_size_max': 4,
                'registration_deadline': today + timedelta(days=14),
                'start_date': today + timedelta(days=25),
                'end_date': today + timedelta(days=27),
                'prize': '₹3,00,000 + PPIs',
                'website_url': 'https://unstop.com',
                'tags': ['Distributed Systems', 'Security', 'Computer Vision'],
                'accent': '#2563eb',
                'featured': True,
                'quota_rules': {},
            },
            {
                'slug': 'google-solution-challenge-2026',
                'title': 'Google Solution Challenge 2026',
                'organizer': 'Google Developer Groups on Campus',
                'category': 'Social Impact & Cloud',
                'description': 'Build impactful software solutions using Google technologies addressing one or more UN Sustainable Development Goals.',
                'mode': 'online',
                'location': 'Global Online',
                'team_size_min': 2,
                'team_size_max': 4,
                'registration_deadline': today + timedelta(days=32),
                'start_date': today + timedelta(days=40),
                'end_date': today + timedelta(days=45),
                'prize': '$12,000 + Google Mentorship',
                'website_url': 'https://developers.google.com',
                'tags': ['UN SDG', 'Flutter', 'GenAI'],
                'accent': '#10b981',
                'featured': True,
                'quota_rules': {},
            },
            {
                'slug': 'hackmit-2026',
                'title': 'HackMIT 2026 International Track',
                'organizer': 'MIT TechX',
                'category': 'Developer Tools & AI',
                'description': 'Weekend engineering sprint uniting student builders across healthcare, devtools, and interactive AI.',
                'mode': 'hybrid',
                'location': 'Cambridge / Remote',
                'team_size_min': 2,
                'team_size_max': 4,
                'registration_deadline': today + timedelta(days=4),  # Closing Soon
                'start_date': today + timedelta(days=18),
                'end_date': today + timedelta(days=20),
                'prize': '$15,000 Hardware & Cloud Grants',
                'website_url': 'https://hackmit.org',
                'tags': ['LLM Agents', 'Systems', 'Healthcare'],
                'accent': '#ec4899',
                'featured': False,
                'quota_rules': {},
            },
            {
                'slug': 'aws-deepracer-league',
                'title': 'AWS DeepRacer Student League',
                'organizer': 'Amazon Web Services',
                'category': 'Autonomous Systems & RL',
                'description': 'Train reinforcement learning models in simulated 3D racing circuits and compete for lowest lap times.',
                'mode': 'online',
                'location': 'Virtual Track Console',
                'team_size_min': 1,
                'team_size_max': 3,
                'registration_deadline': today + timedelta(days=28),
                'start_date': today + timedelta(days=35),
                'end_date': today + timedelta(days=38),
                'prize': 'AWS Credits + Championship Invite',
                'website_url': 'https://aws.amazon.com/deepracer',
                'tags': ['Reinforcement Learning', 'Python', 'Robotics'],
                'accent': '#f97316',
                'featured': False,
                'quota_rules': {},
            },
            {
                'slug': 'adobe-gensolve-2026',
                'title': 'Adobe GenSolve Creative AI Cup',
                'organizer': 'Adobe India Research',
                'category': 'Generative AI & Design',
                'description': 'Design vector-aware generative tools and multimodal creative workflows.',
                'mode': 'online',
                'location': 'Online Nationwide',
                'team_size_min': 2,
                'team_size_max': 3,
                'registration_deadline': today + timedelta(days=19),
                'start_date': today + timedelta(days=28),
                'end_date': today + timedelta(days=30),
                'prize': '₹5,00,000 + Research Internships',
                'website_url': 'https://adobe.com',
                'tags': ['GenAI', 'UI/UX', 'Computer Vision'],
                'accent': '#e11d48',
                'featured': False,
                'quota_rules': {},
            },
            {
                'slug': 'nasa-space-apps-2026',
                'title': 'NASA Space Apps Challenge',
                'organizer': 'NASA & Partner Space Agencies',
                'category': 'Aerospace & Earth Data',
                'description': 'Open-source hackathon analyzing Earth observation telemetry and exoplanet datasets.',
                'mode': 'hybrid',
                'location': 'Global Local Hubs',
                'team_size_min': 2,
                'team_size_max': 5,
                'registration_deadline': today + timedelta(days=41),
                'start_date': today + timedelta(days=48),
                'end_date': today + timedelta(days=50),
                'prize': 'NASA Kennedy Space Center Showcase',
                'website_url': 'https://spaceappschallenge.org',
                'tags': ['Telemetry', 'Python', 'Data Science'],
                'accent': '#0284c7',
                'featured': False,
                'quota_rules': {},
            },
            {
                'slug': 'fintech-fusion-2026',
                'title': 'UPI FinTech Fusion Sprint',
                'organizer': 'NPCI Innovation Sandbox',
                'category': 'FinTech & Security',
                'description': 'Build resilient fraud detection and micro-credit rails for next-generation digital payments.',
                'mode': 'online',
                'location': 'Mumbai / Remote',
                'team_size_min': 2,
                'team_size_max': 4,
                'registration_deadline': today - timedelta(days=12),  # Closed past competition for history
                'start_date': today - timedelta(days=10),
                'end_date': today - timedelta(days=8),
                'prize': '₹2,50,000 Winner Grant',
                'website_url': 'https://npci.org.in',
                'tags': ['FinTech', 'Security', 'Backend'],
                'accent': '#0d9488',
                'featured': False,
                'quota_rules': {},
            },
            {
                'slug': 'icpc-campus-prep-2026',
                'title': 'CrewX Systems & Algorithms Cup',
                'organizer': 'CrewX Engineering Guild',
                'category': 'Systems & Algorithms',
                'description': 'Competitive systems optimization and concurrency engineering challenge.',
                'mode': 'online',
                'location': 'Online Judge',
                'team_size_min': 2,
                'team_size_max': 3,
                'registration_deadline': today - timedelta(days=25),  # Closed
                'start_date': today - timedelta(days=22),
                'end_date': today - timedelta(days=21),
                'prize': '₹1,50,000 + Hardware Kits',
                'website_url': 'https://crewx.app',
                'tags': ['C++', 'Rust', 'Algorithms'],
                'accent': '#4f46e5',
                'featured': False,
                'quota_rules': {},
            },
        ]

        comps = {}
        for spec in competitions_spec:
            comps[spec['slug']] = Competition.objects.create(**spec)

        # 4. Teams & Rosters
        # Team 1: ByteForce Alpha (SIH 2026, 5/6 members, 1 vacant role: AI / Computer Vision Specialist)
        team_byteforce = create_team(
            leader=tejal,
            data={
                'competition': comps['sih-2026'].id,
                'name': 'ByteForce Alpha',
                'description': 'Drone-assisted flood rescue & real-time telemetry command center for SIH 2026.',
                'join_policy': 'request',
                'leader_role': 'Team Lead & Full Stack',
                'accent': '#f59e0b',
                'tags': ['Drone Vision', 'FastAPI', 'React'],
                'roles': [
                    {
                        'title': 'AI / Computer Vision Specialist',
                        'required_skills': ['Python', 'PyTorch', 'Computer Vision', 'YOLOv8'],
                    }
                ],
            },
        )
        for member_u, m_role in [
            (ananya, 'Design Lead'),
            (rohan, 'Backend Architect'),
            (devansh, 'Cloud & DevOps'),
            (kabir, 'Telemetry API Engineer'),
        ]:
            TeamMember.objects.create(team=team_byteforce, user=member_u, role=m_role)

        # Team 2: CyberNomads (Flipkart GRiD 6.0)
        team_cyber = create_team(
            leader=kavya,
            data={
                'competition': comps['flipkart-grid-6'].id,
                'name': 'CyberNomads',
                'description': 'Zero-trust API firewall and live anomaly inspection for high-throughput commerce.',
                'join_policy': 'open',
                'leader_role': 'Security Lead',
                'accent': '#7c3aed',
                'tags': ['AppSec', 'Rust', 'Observability'],
                'roles': [
                    {'title': 'Backend & Cloud Engineer', 'required_skills': ['Python', 'Docker', 'AWS']},
                ],
            },
        )
        TeamMember.objects.create(team=team_cyber, user=isha, role='Frontend Engineer')
        TeamMember.objects.create(team=team_cyber, user=tejal, role='Systems Advisor')

        # Team 3: NeuralNexus (HackMIT 2026)
        team_neural = create_team(
            leader=meera,
            data={
                'competition': comps['hackmit-2026'].id,
                'name': 'NeuralNexus',
                'description': 'Multi-agent clinical triage copilot with cited medical RAG traces.',
                'join_policy': 'request',
                'leader_role': 'GenAI Lead',
                'accent': '#ec4899',
                'tags': ['RAG', 'LangChain', 'FastAPI'],
                'roles': [
                    {'title': 'UI/UX & Frontend Builder', 'required_skills': ['React', 'TypeScript', 'Figma']},
                ],
            },
        )
        TeamMember.objects.create(team=team_neural, user=aarav, role='Vision Pipeline Lead')

        # Team 4: EcoHacks SDG (Google Solution Challenge)
        team_eco = create_team(
            leader=arjun,
            data={
                'competition': comps['google-solution-challenge-2026'].id,
                'name': 'EcoHacks SDG',
                'description': 'Hyperlocal water quality alert app connecting municipal sensors and citizens.',
                'join_policy': 'open',
                'leader_role': 'Mobile Lead',
                'accent': '#10b981',
                'tags': ['Flutter', 'UN SDG 6', 'Cloud'],
                'roles': [
                    {'title': 'Backend Data Engineer', 'required_skills': ['Python', 'PostgreSQL', 'FastAPI']},
                ],
            },
        )
        TeamMember.objects.create(team=team_eco, user=users_by_email['tanya.singh@srmist.edu.in'], role='ML Modeler')

        # Team 5: DevDynasty (ETHIndia 2026)
        team_eth = create_team(
            leader=vivaan,
            data={
                'competition': comps['eth-india-2026'].id,
                'name': 'DevDynasty',
                'description': 'ZK-attested university credential verification and hackathon bounty escrow.',
                'join_policy': 'request',
                'leader_role': 'Solidity & ZK Lead',
                'accent': '#6366f1',
                'tags': ['ZK Proofs', 'Solidity', 'Foundry'],
                'roles': [
                    {'title': 'Frontend dApp Engineer', 'required_skills': ['React', 'TypeScript', 'Tailwind CSS']},
                ],
            },
        )
        TeamMember.objects.create(team=team_eth, user=users_by_email['siddharth.rao@rvce.edu.in'], role='Full Stack dApp Dev')

        # Team 6: Velocity DeepRacer (AWS DeepRacer League)
        team_velocity = create_team(
            leader=sana,
            data={
                'competition': comps['aws-deepracer-league'].id,
                'name': 'Velocity DeepRacer',
                'description': 'Curriculum-learning reward function tuning for zero-overfit racing lines.',
                'join_policy': 'request',
                'leader_role': 'RL Track Lead',
                'accent': '#f97316',
                'tags': ['Reinforcement Learning', 'Robotics', 'AWS'],
                'roles': [
                    {'title': 'Telemetry & Cloud Ops', 'required_skills': ['AWS', 'Python', 'Docker']},
                ],
            },
        )
        TeamMember.objects.create(team=team_velocity, user=users_by_email['pranav.nambiar@cet.ac.in'], role='Sim Engineer')

        # Past Submitted Team (FinTech Fusion Sprint) so History & Ratings have rich data
        team_past = create_team(
            leader=rohan,
            data={
                'competition': comps['fintech-fusion-2026'].id,
                'name': 'FinGuard Collective',
                'description': 'Real-time UPI mule-account graph scorer submitted to FinTech Fusion Sprint.',
                'join_policy': 'invite_only',
                'leader_role': 'Backend Lead',
                'accent': '#0d9488',
            },
        )
        team_past.status = Team.Status.SUBMITTED
        team_past.save(update_fields=['status'])
        TeamMember.objects.create(team=team_past, user=tejal, role='Full Stack & Dashboard')
        TeamMember.objects.create(team=team_past, user=kavya, role='Security Engineer')

        # 5. Invites & Join Requests
        open_cv_role = team_byteforce.roles.filter(filled_by__isnull=True).first()
        send_team_invite(
            team=team_byteforce,
            leader=tejal,
            to_user=aarav,
            role=open_cv_role,
            message='Hey Aarav! Your PyTorch + YOLOv8 work fits our SIH drone rescue pipeline perfectly.',
        )
        apply_to_join_team(
            team=team_byteforce,
            applicant=riya,
            role=open_cv_role,
            message='Built Jetson edge inference models for aerial rescue detection. Ready for SIH sprint!',
        )
        send_team_invite(
            team=team_neural,
            leader=meera,
            to_user=tejal,
            role=team_neural.roles.filter(filled_by__isnull=True).first(),
            message='Would love your frontend architecture skills for our HackMIT clinical triage sprint.',
        )

        # 6. Kanban Tasks on ByteForce Alpha & CyberNomads
        byteforce_tasks = [
            {
                'title': 'Configure YOLOv8 Aerial Rescue Dataset',
                'description': 'Prepare annotated thermal + RGB drone frames for survivor detection.',
                'status': Task.Status.DONE,
                'priority': Task.Priority.HIGH,
                'assignee': tejal,
                'deadline': today - timedelta(days=1),
                'tags': ['AI', 'Dataset'],
            },
            {
                'title': 'Design Command Center Glass UI Wireframes',
                'description': 'Map telemetry cards, live stream slot, and dispatch action modal.',
                'status': Task.Status.DONE,
                'priority': Task.Priority.MEDIUM,
                'assignee': ananya,
                'deadline': today,
                'tags': ['Design', 'Figma'],
            },
            {
                'title': 'WebSocket Telemetry Ingestion Endpoint',
                'description': 'Stream live GPS and battery telemetry packets via Django Channels.',
                'status': Task.Status.IN_PROGRESS,
                'priority': Task.Priority.HIGH,
                'assignee': rohan,
                'deadline': today + timedelta(days=1),
                'tags': ['Backend', 'Channels'],
            },
            {
                'title': 'Docker Compose Edge + Cloud Stack',
                'description': 'Containerize FastAPI inference worker, MySQL, and Redis broker.',
                'status': Task.Status.IN_PROGRESS,
                'priority': Task.Priority.MEDIUM,
                'assignee': devansh,
                'deadline': today + timedelta(days=2),
                'tags': ['DevOps'],
            },
            {
                'title': 'SIH Nodal Jury Pitch Deck Draft',
                'description': 'Summarize architecture, latency benchmarks, and deployment economics.',
                'status': Task.Status.TODO,
                'priority': Task.Priority.MEDIUM,
                'assignee': tejal,
                'deadline': today + timedelta(days=3),
                'tags': ['Pitch'],
            },
            {
                'title': 'Offline Alert Fallback SMS Gateway',
                'description': 'Queue rescue alerts when cellular bandwidth drops below 2G threshold.',
                'status': Task.Status.TODO,
                'priority': Task.Priority.LOW,
                'assignee': kabir,
                'deadline': today + timedelta(days=4),
                'tags': ['Reliability'],
            },
        ]
        for t_spec in byteforce_tasks:
            create_task(team_byteforce, tejal, t_spec)

        create_task(
            team_cyber,
            kavya,
            {
                'title': 'JWT Rate-Limit Policy Verification',
                'description': 'Stress-test brute force throttling on auth and contact routes.',
                'status': Task.Status.DONE,
                'priority': Task.Priority.HIGH,
                'assignee': tejal,
                'deadline': today + timedelta(days=2),
                'tags': ['Security'],
            },
        )
        create_task(
            team_cyber,
            kavya,
            {
                'title': 'WAF Anomaly Rule Engine Prototype',
                'description': 'Flag credential stuffing bursts in Redis sliding windows.',
                'status': Task.Status.IN_PROGRESS,
                'priority': Task.Priority.HIGH,
                'assignee': isha,
                'deadline': today + timedelta(days=5),
                'tags': ['Frontend', 'Monitoring'],
            },
        )

        # 7. Chat Messages
        chat_seed = [
            (tejal, 'Welcome to ByteForce Alpha war room! SIH registration deadline is in 5 days.'),
            (ananya, 'Uploaded the high-contrast command center wireframes to Figma. Ready for review.'),
            (rohan, 'Channels WebSocket server is live locally—next up is wiring live drone coordinates.'),
            (devansh, 'Docker images are slimmed down to 240MB. CI checks are green.'),
            (tejal, 'Reminder: we still have 1 open AI / Computer Vision Specialist slot—sent an invite to Aarav!'),
        ]
        for sender_u, msg_text in chat_seed:
            create_chat_message(team_byteforce, sender_u, msg_text)

        # 8. Peer Ratings & Reputation Recalculation
        submit_rating(
            rater=rohan,
            ratee=tejal,
            team=team_past,
            scores={
                'communication': 5,
                'technical_skill': 5,
                'teamwork': 5,
                'leadership': 5,
                'punctuality': 5,
            },
            comment='Tejal kept our sprint unblocked and shipped the entire dashboard ahead of demo day.',
        )
        submit_rating(
            rater=kavya,
            ratee=tejal,
            team=team_past,
            scores={
                'communication': 5,
                'technical_skill': 4,
                'teamwork': 5,
                'leadership': 5,
                'punctuality': 5,
            },
            comment='Clear architectural judgment and reliable handoffs under tight deadlines.',
        )
        submit_rating(
            rater=tejal,
            ratee=rohan,
            team=team_past,
            scores={
                'communication': 4,
                'technical_skill': 5,
                'teamwork': 5,
                'leadership': 4,
                'punctuality': 5,
            },
            comment='Rock-solid backend schema and zero-downtime deployment.',
        )
        submit_rating(
            rater=tejal,
            ratee=kavya,
            team=team_past,
            scores={
                'communication': 5,
                'technical_skill': 5,
                'teamwork': 5,
                'leadership': 4,
                'punctuality': 5,
            },
            comment='Caught two critical token validation edge cases before final jury review.',
        )

        # Ensure all seeded users have up-to-date ReputationScore rows
        for u in users_by_email.values():
            recalculate_reputation(u)

        # 9. Additional System Notification for Tejal
        create_notification(
            user=tejal,
            notification_type='system',
            title='SIH 2026 Deadline Approaching',
            body='ByteForce Alpha has 5/6 members and already satisfies the female quota rule. Lock your 6th member soon!',
            data={'team_id': team_byteforce.id, 'competition_slug': 'sih-2026'},
        )

        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully seeded CrewX demo data: '
                f'{User.objects.count()} users, {Competition.objects.count()} competitions, '
                f'{Team.objects.count()} teams, {Task.objects.count()} tasks.'
            )
        )
