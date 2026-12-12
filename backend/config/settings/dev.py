"""Development settings."""
import os
from .base import *  # noqa: F401, F403

DEBUG = os.getenv('DEBUG', 'True').lower() in ('1', 'true', 'yes')

DB_ENGINE = os.getenv('DB_ENGINE', 'mysql').lower()

if DB_ENGINE == 'sqlite':
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    }
else:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.mysql',
            'NAME': os.getenv('DB_NAME', 'crewx_db'),
            'USER': os.getenv('DB_USER', 'crewx_user'),
            'PASSWORD': os.getenv('DB_PASSWORD', 'crewx_password'),
            'HOST': os.getenv('DB_HOST', '127.0.0.1'),
            'PORT': os.getenv('DB_PORT', '3306'),
            'OPTIONS': {
                'charset': 'utf8mb4',
                'init_command': "SET sql_mode='STRICT_TRANS_TABLES'",
            },
        }
    }
