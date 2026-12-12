"""Root URL configuration for CrewX API and OpenAPI docs."""
from django.contrib import admin
from django.urls import path, include
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/v1/', include([
        path('', include('apps.core.urls')),
        path('', include('apps.accounts.urls')),
        path('', include('apps.competitions.urls')),
        path('', include('apps.teams.urls')),
        path('', include('apps.matching.urls')),
        path('', include('apps.chat.urls')),
        path('', include('apps.tasks.urls')),
        path('', include('apps.notifications.urls')),
        path('', include('apps.reputation.urls')),
    ])),
]
